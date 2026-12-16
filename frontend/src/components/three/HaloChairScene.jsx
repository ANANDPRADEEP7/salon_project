import { ContactShadows, Sparkles } from '@react-three/drei';
import { Canvas } from '@react-three/fiber';
import { useRef } from 'react';
import * as THREE from 'three';
import { useInView, usePrefersReducedMotion } from '../../hooks/useMotionPreferences';
import LuxuryBarberChair from './LuxuryBarberChair';
import StudioLighting from './StudioLighting';
import ThreeCanvasBoundary from './ThreeCanvasBoundary';

export default function HaloChairScene() {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, '150px');
  const reducedMotion = usePrefersReducedMotion();

  return (
    <div ref={containerRef} className="h-full w-full">
      <ThreeCanvasBoundary
        className="h-full w-full"
        fallbackTitle="Your Next Look Starts Here"
        fallbackSubtitle="MARAAS MEN SALON"
        fallbackImage="/images/gallery/gallery-1.jpg"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={inView && !reducedMotion ? 'always' : 'demand'}
          camera={{ position: [0, 0.35, 4.35], fov: 38 }}
          gl={{
            alpha: true,
            antialias: true,
            powerPreference: 'high-performance',
            toneMapping: THREE.ACESFilmicToneMapping,
            toneMappingExposure: 1.15,
          }}
        >
          <StudioLighting showParticles={false} />
          <pointLight position={[0, 1.1, -1.1]} intensity={16} distance={7} color="#F28FA4" />

          {/* Stationary 3D Chair in Signature 3/4 Angle */}
          <group position={[0, -0.05, 0]} rotation={[0.03, -0.42, 0]} scale={0.94}>
            <LuxuryBarberChair showHalo />
          </group>

          <ContactShadows
            frames={1}
            position={[0, -1.28, 0]}
            opacity={0.75}
            scale={5.2}
            blur={2.2}
            far={3.2}
            color="#000000"
          />
          {!reducedMotion && (
            <Sparkles
              count={28}
              scale={[5, 4, 4]}
              size={1.9}
              speed={0.25}
              opacity={0.45}
              color="#E87A90"
            />
          )}
        </Canvas>
      </ThreeCanvasBoundary>
    </div>
  );
}
