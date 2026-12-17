import { ContactShadows, OrbitControls, Sparkles, useGLTF } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useEffect, useMemo, useRef, useState } from 'react';
import * as THREE from 'three';
import {
  useInView,
  usePrefersReducedMotion,
  useWindowPointer,
} from '../../hooks/useMotionPreferences';
import StudioLighting from './StudioLighting';
import ThreeCanvasBoundary from './ThreeCanvasBoundary';

const BARBER_CHAIR_GLB = '/models/barber-chair.glb';
const FULL_ROTATION_SECONDS = 15;
const ROTATION_RAD_PER_SEC = (Math.PI * 2) / FULL_ROTATION_SECONDS;

function RotatingBarberChairModel({ reducedMotion }) {
  const { scene } = useGLTF(BARBER_CHAIR_GLB);
  const chairGroupRef = useRef();
  const fadeProgress = useRef(0);

  const clonedScene = useMemo(() => {
    const clone = scene.clone(true);
    clone.traverse((child) => {
      if (child.isMesh) {
        child.castShadow = true;
        child.receiveShadow = true;
        if (child.material) {
          child.material = child.material.clone();
          if (child.material.metalness > 0.7) {
            child.material.color.set('#8C132A');
            child.material.metalness = 0.86;
            child.material.roughness = 0.24;
            child.material.envMapIntensity = 1.75;
          } else {
            child.material.color.set('#120E10');
            child.material.metalness = 0.1;
            child.material.roughness = 0.44;
            child.material.envMapIntensity = 1.25;
          }
          child.material.needsUpdate = true;
        }
      }
    });
    return clone;
  }, [scene]);

  useFrame((_, delta) => {
    const group = chairGroupRef.current;
    if (!group) return;
    const dt = Math.min(delta, 0.05);

    if (fadeProgress.current < 1) {
      fadeProgress.current = Math.min(1, fadeProgress.current + dt * 1.4);
      const ease = 1 - Math.pow(1 - fadeProgress.current, 3);
      group.scale.setScalar(0.88 + ease * 0.12);
    }

    if (!reducedMotion) {
      group.rotation.y = (group.rotation.y + dt * ROTATION_RAD_PER_SEC) % (Math.PI * 2);
    }
  });

  return (
    <group ref={chairGroupRef} rotation={[0, -0.52, 0]} scale={0.88}>
      <primitive object={clonedScene} />
    </group>
  );
}

useGLTF.preload(BARBER_CHAIR_GLB);

function HeroChairStage({ pointerRef, reducedMotion, layoutMode }) {
  const stageConfig = useMemo(() => {
    if (layoutMode === 'mobile') {
      return {
        chairPos: [0, -1.04, 0],
        chairScale: 0.94,
        camBase: [0, 0.38, 4.55],
        target: [0, 0.02, 0],
      };
    }
    if (layoutMode === 'tablet') {
      return {
        chairPos: [0, -1.04, 0],
        chairScale: 1.0,
        camBase: [0, 0.42, 4.45],
        target: [0, 0.04, 0],
      };
    }
    if (layoutMode === 'laptop') {
      return {
        chairPos: [0.12, -1.06, 0],
        chairScale: 0.98,
        camBase: [0.05, 0.48, 4.55],
        target: [0.12, 0.05, 0],
      };
    }
    return {
      chairPos: [0.22, -1.06, 0],
      chairScale: 1.06,
      camBase: [0.08, 0.5, 4.45],
      target: [0.22, 0.06, 0],
    };
  }, [layoutMode]);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const cam = state.camera;

    const breatheY = Math.sin(state.clock.elapsedTime * 0.48) * 0.035;
    const targetX = stageConfig.camBase[0] + pointerRef.current.x * 0.22;
    const targetY = stageConfig.camBase[1] + pointerRef.current.y * 0.14 + breatheY;
    const targetZ = stageConfig.camBase[2];

    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, targetX, dt * 2.5),
      THREE.MathUtils.lerp(cam.position.y, targetY, dt * 2.5),
      THREE.MathUtils.lerp(cam.position.z, targetZ, dt * 2.5)
    );
    if (layoutMode === 'mobile' || layoutMode === 'tablet') {
      cam.lookAt(...stageConfig.target);
    }
  });

  const allowOrbit = layoutMode === 'desktop' || layoutMode === 'laptop';

  return (
    <>
      <StudioLighting showParticles={false} />

      <directionalLight
        position={[-2.5, 4.5, 4.0]}
        intensity={2.4}
        color="#FFF8FA"
        castShadow
        shadow-mapSize={[1024, 1024]}
      />
      <pointLight
        position={[stageConfig.chairPos[0] + 1.5, 1.4, -1.6]}
        intensity={12}
        distance={7}
        color="#B81D3B"
      />
      <pointLight
        position={[stageConfig.chairPos[0] - 1.2, 0.2, 1.8]}
        intensity={7}
        distance={6}
        color="#D63353"
      />

      <group position={stageConfig.chairPos} scale={stageConfig.chairScale}>
        <RotatingBarberChairModel reducedMotion={reducedMotion} />

        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <ringGeometry args={[0.96, 1.0, 72]} />
          <meshStandardMaterial
            color="#B81D3B"
            emissive="#7E1025"
            emissiveIntensity={1.35}
            roughness={0.2}
            metalness={0.88}
          />
        </mesh>

        <ContactShadows
          frames={1}
          position={[0, 0.005, 0]}
          opacity={0.72}
          scale={4.5}
          blur={2.1}
          far={3.0}
          color="#1A050A"
        />
      </group>

      {!reducedMotion && (
        <Sparkles
          count={layoutMode === 'mobile' ? 18 : 32}
          scale={[6, 5, 5]}
          size={layoutMode === 'mobile' ? 1.7 : 2.0}
          speed={0.24}
          opacity={0.44}
          color="#C94B63"
        />
      )}

      {/* Only mount OrbitControls on desktop/laptop so mobile touch scrolling is never blocked */}
      {allowOrbit && (
        <OrbitControls
          target={stageConfig.target}
          enableZoom={false}
          enablePan={false}
          minPolarAngle={Math.PI / 3}
          maxPolarAngle={Math.PI / 2.02}
          rotateSpeed={0.48}
        />
      )}
    </>
  );
}

function getLayoutMode() {
  if (typeof window === 'undefined') return 'desktop';
  if (window.innerWidth < 768) return 'mobile';
  if (window.innerWidth < 1024) return 'tablet';
  if (window.innerWidth < 1280) return 'laptop';
  return 'desktop';
}

export default function HeroBarberChairCanvas() {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, '120px');
  const reducedMotion = usePrefersReducedMotion();
  const pointerRef = useWindowPointer(!reducedMotion);
  const [layoutMode, setLayoutMode] = useState(() => getLayoutMode());

  useEffect(() => {
    const onResize = () => setLayoutMode(getLayoutMode());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return (
    <div ref={containerRef} className="h-full w-full touch-pan-y">
      <ThreeCanvasBoundary
        className="h-full w-full"
        fallbackTitle="Signature Barber Chair"
        fallbackSubtitle="MARAAS MEN SALON 3D STUDIO"
        fallbackImage="/images/hero-barbershop.jpg"
      >
        <Canvas
          shadows
          dpr={layoutMode === 'mobile' ? [1, 1.35] : [1, 1.75]}
          frameloop={inView && !reducedMotion ? 'always' : 'demand'}
          camera={{ position: [0.08, 0.5, 4.5], fov: 38, near: 0.1, far: 45 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <HeroChairStage
            pointerRef={pointerRef}
            reducedMotion={reducedMotion}
            layoutMode={layoutMode}
          />
        </Canvas>
      </ThreeCanvasBoundary>
    </div>
  );
}
