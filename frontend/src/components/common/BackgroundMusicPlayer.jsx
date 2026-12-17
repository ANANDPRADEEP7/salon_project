import { Music, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { useCallback, useEffect, useRef, useState } from 'react';

const AUDIO_SRC = '/audio/ambient-lounge.mp4';
const TARGET_VOLUME = 0.22;
const STORAGE_ENABLED_KEY = 'maraas_music_enabled';
const STORAGE_MUTED_KEY = 'maraas_music_muted';

function readStoredBool(key, fallback) {
  if (typeof window === 'undefined') return fallback;
  const raw = window.localStorage.getItem(key);
  if (raw === null) return fallback;
  return raw === 'true';
}

/**
 * Persistent site-wide ambient audio player with iOS Liquid Glass controls,
 * smooth fade-in/out, autoplay-block fallback ("Enable Sound"), and saved preferences.
 */
export default function BackgroundMusicPlayer() {
  const audioRef = useRef(null);
  const fadeRafRef = useRef(null);

  const [enabled, setEnabled] = useState(() => readStoredBool(STORAGE_ENABLED_KEY, true));
  const [muted, setMuted] = useState(() => readStoredBool(STORAGE_MUTED_KEY, false));
  const [isPlaying, setIsPlaying] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);

  const cancelFade = useCallback(() => {
    if (fadeRafRef.current !== null) {
      cancelAnimationFrame(fadeRafRef.current);
      fadeRafRef.current = null;
    }
  }, []);

  const fadeVolumeTo = useCallback(
    (toVolume, durationMs = 600, onComplete) => {
      const audio = audioRef.current;
      if (!audio) return;
      cancelFade();

      const fromVolume = audio.volume;
      const startTime = performance.now();

      const step = (now) => {
        const elapsed = now - startTime;
        const progress = Math.min(1, elapsed / durationMs);
        const eased = 1 - Math.pow(1 - progress, 3);
        audio.volume = Math.max(0, Math.min(1, fromVolume + (toVolume - fromVolume) * eased));

        if (progress < 1) {
          fadeRafRef.current = requestAnimationFrame(step);
        } else {
          fadeRafRef.current = null;
          if (onComplete) onComplete();
        }
      };

      fadeRafRef.current = requestAnimationFrame(step);
    },
    [cancelFade]
  );

  const startPlayback = useCallback(async () => {
    const audio = audioRef.current;
    if (!audio) return false;

    try {
      audio.muted = muted;
      if (audio.paused) {
        audio.volume = 0;
        await audio.play();
      }
      setIsPlaying(true);
      setAutoplayBlocked(false);
      fadeVolumeTo(muted ? 0 : TARGET_VOLUME, 700);
      return true;
    } catch {
      setIsPlaying(false);
      setAutoplayBlocked(true);
      return false;
    }
  }, [fadeVolumeTo, muted]);

  const pausePlayback = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;

    fadeVolumeTo(0, 350, () => {
      audio.pause();
      setIsPlaying(false);
    });
  }, [fadeVolumeTo]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_ENABLED_KEY, String(enabled));
  }, [enabled]);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_MUTED_KEY, String(muted));
    const audio = audioRef.current;
    if (audio) {
      audio.muted = muted;
      if (!audio.paused) {
        fadeVolumeTo(muted ? 0 : TARGET_VOLUME, 300);
      }
    }
  }, [muted, fadeVolumeTo]);

  // Attempt autoplay once on mount if visitor prefers music enabled
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return undefined;

    if (enabled) {
      startPlayback();
    }

    return () => {
      cancelFade();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // If browser blocked initial autoplay, resume smoothly on visitor's first tap/keypress
  useEffect(() => {
    if (!enabled || !autoplayBlocked) return undefined;

    const handleFirstInteraction = async () => {
      const ok = await startPlayback();
      if (ok) {
        window.removeEventListener('pointerdown', handleFirstInteraction);
        window.removeEventListener('keydown', handleFirstInteraction);
      }
    };

    window.addEventListener('pointerdown', handleFirstInteraction, { passive: true });
    window.addEventListener('keydown', handleFirstInteraction, { passive: true });

    return () => {
      window.removeEventListener('pointerdown', handleFirstInteraction);
      window.removeEventListener('keydown', handleFirstInteraction);
    };
  }, [enabled, autoplayBlocked, startPlayback]);

  const handleEnableSound = async () => {
    setEnabled(true);
    setMuted(false);
    await startPlayback();
  };

  const handleTogglePlayPause = async () => {
    if (isPlaying) {
      setEnabled(false);
      pausePlayback();
    } else {
      setEnabled(true);
      await startPlayback();
    }
  };

  const handleToggleMute = async () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (!nextMuted && !isPlaying) {
      setEnabled(true);
      await startPlayback();
    }
  };

  const handleTogglePower = async () => {
    if (enabled && isPlaying) {
      setEnabled(false);
      pausePlayback();
    } else {
      setEnabled(true);
      await startPlayback();
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={AUDIO_SRC}
        loop
        preload="auto"
        playsInline
        aria-hidden="true"
      />

      <div
        className="fixed bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-40 flex items-center gap-2 sm:bottom-6 sm:left-6"
        role="region"
        aria-label="Background music controls"
      >
        {autoplayBlocked && enabled && !isPlaying ? (
          <button
            type="button"
            onClick={handleEnableSound}
            className="btn-glass inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-xs font-bold uppercase tracking-[0.16em] shadow-lg transition-all"
          >
            <Volume2 className="h-4 w-4 text-[#7E1025] animate-pulse" />
            <span>Enable Sound</span>
          </button>
        ) : (
          <div className="glass-surface flex items-center gap-1 rounded-full p-1.5 shadow-[0_12px_34px_-12px_rgba(126,16,37,0.3)] transition-all duration-300">
            {/* Music ON/OFF Indicator Toggle */}
            <button
              type="button"
              onClick={handleTogglePower}
              title={enabled && isPlaying ? 'Turn Music Off' : 'Turn Music On'}
              aria-label={enabled && isPlaying ? 'Turn Music Off' : 'Turn Music On'}
              className={`inline-flex h-9 items-center gap-1.5 rounded-full px-3 text-[11px] font-bold uppercase tracking-[0.14em] transition-all ${
                enabled && isPlaying ? 'btn-gold' : 'btn-glass'
              }`}
            >
              <Music className={`h-3.5 w-3.5 ${enabled && isPlaying ? 'animate-pulse' : ''}`} />
              <span className="hidden sm:inline">{enabled && isPlaying ? 'On' : 'Off'}</span>
            </button>

            {/* Play / Pause */}
            <button
              type="button"
              onClick={handleTogglePlayPause}
              title={isPlaying ? 'Pause Music' : 'Play Music'}
              aria-label={isPlaying ? 'Pause Music' : 'Play Music'}
              className="btn-glass flex h-9 w-9 items-center justify-center rounded-full"
            >
              {isPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />}
            </button>

            {/* Mute / Unmute */}
            <button
              type="button"
              onClick={handleToggleMute}
              title={muted ? 'Unmute Music' : 'Mute Music'}
              aria-label={muted ? 'Unmute Music' : 'Mute Music'}
              className="btn-glass flex h-9 w-9 items-center justify-center rounded-full"
            >
              {muted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
            </button>
          </div>
        )}
      </div>
    </>
  );
}
