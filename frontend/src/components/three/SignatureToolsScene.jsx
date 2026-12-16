import { ContactShadows, Float, RoundedBox } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useInView, usePrefersReducedMotion, useWindowPointer } from '../../hooks/useMotionPreferences';
import StudioLighting from './StudioLighting';
import ThreeCanvasBoundary from './ThreeCanvasBoundary';

function GroomingArsenalModel({ pointerRef, scrollRef, reducedMotion }) {
  const rootRef = useRef();

  const materials = useMemo(() => {
    const matteBlack = new THREE.MeshStandardMaterial({
      color: '#121216',
      roughness: 0.36,
      metalness: 0.32,
    });
    const gold = new THREE.MeshStandardMaterial({
      color: '#D4AF37',
      roughness: 0.16,
      metalness: 0.95,
    });
    const chrome = new THREE.MeshStandardMaterial({
      color: '#e2e6ed',
      roughness: 0.12,
      metalness: 0.98,
    });
    const ebony = new THREE.MeshStandardMaterial({
      color: '#1b1410',
      roughness: 0.32,
      metalness: 0.18,
    });
    return { matteBlack, gold, chrome, ebony };
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;
    const sp = scrollRef?.current ?? 0.4;

    // Smooth scroll-choreographed sweep + continuous 3D rotation
    if (rootRef.current) {
      const targetRotY = px * 0.36 + (sp - 0.5) * 1.15 + Math.sin(t * 0.45) * 0.25;
      const targetRotX = py * 0.16 + (0.5 - sp) * 0.22;
      const targetScale = 0.96 + Math.sin(sp * Math.PI) * 0.12;

      rootRef.current.rotation.y = THREE.MathUtils.lerp(rootRef.current.rotation.y, targetRotY, dt * 3);
      rootRef.current.rotation.x = THREE.MathUtils.lerp(rootRef.current.rotation.x, targetRotX, dt * 3);
      rootRef.current.scale.setScalar(THREE.MathUtils.lerp(rootRef.current.scale.x, targetScale, dt * 3));
    }

    const cam = state.camera;
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, px * 0.24, dt * 2.4),
      THREE.MathUtils.lerp(cam.position.y, 0.12 + py * 0.14, dt * 2.4),
      4.15 - sp * 0.35
    );
    cam.lookAt(0, 0, 0);
  });

  const floatSpeed = reducedMotion ? 0 : 1;

  return (
    <group ref={rootRef}>
      {/* Luxury Matte-Black & Gold Cordless Clipper (Center) */}
      <Float speed={1.45 * floatSpeed} rotationIntensity={0.16} floatIntensity={0.26}>
        <group position={[-0.22, 0.14, 0.22]} rotation={[0.14, 0.34, -0.24]}>
          <RoundedBox args={[0.42, 1.38, 0.34]} radius={0.11} smoothness={4} material={materials.matteBlack} castShadow />
          <RoundedBox args={[0.3, 1.05, 0.36]} radius={0.08} smoothness={4} position={[0, -0.02, 0]} material={materials.gold} castShadow />
          <mesh position={[0, 0.18, 0.19]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.055, 0.055, 0.02, 24]} />
            <meshStandardMaterial color="#FFE29A" emissive="#D4AF37" emissiveIntensity={1.9} />
          </mesh>
          <RoundedBox args={[0.46, 0.2, 0.16]} radius={0.02} position={[0, 0.78, 0.06]} material={materials.chrome} castShadow />
          <mesh material={materials.gold} position={[-0.25, 0.52, 0]} rotation={[0, 0, 0.35]}>
            <cylinderGeometry args={[0.02, 0.02, 0.26, 12]} />
          </mesh>
        </group>
      </Float>

      {/* Straight Razor (Right) */}
      <Float speed={1.75 * floatSpeed} rotationIntensity={0.22} floatIntensity={0.3}>
        <group position={[1.18, 0.28, -0.12]} rotation={[0.22, -0.42, 0.38]}>
          <RoundedBox args={[0.14, 1.25, 0.08]} radius={0.03} material={materials.ebony} castShadow />
          <mesh material={materials.gold} position={[0, -0.54, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.035, 0.035, 0.11, 20]} />
          </mesh>
          <group position={[0, -0.52, 0]} rotation={[0, 0, -0.92]}>
            <RoundedBox args={[0.16, 1.1, 0.02]} radius={0.008} position={[0, 0.56, 0]} material={materials.chrome} castShadow />
          </group>
        </group>
      </Float>

      {/* Luxury Matte-Black Pomade Jar (Lower Right) */}
      <Float speed={1.25 * floatSpeed} rotationIntensity={0.14} floatIntensity={0.22}>
        <group position={[0.72, -0.78, 0.5]} rotation={[0.2, 0.22, 0]}>
          <mesh material={materials.matteBlack} castShadow>
            <cylinderGeometry args={[0.38, 0.36, 0.34, 48]} />
          </mesh>
          <mesh material={materials.gold} position={[0, 0.22, 0]} castShadow>
            <cylinderGeometry args={[0.39, 0.39, 0.11, 48]} />
          </mesh>
        </group>
      </Float>

      {/* Carbon Barber Comb (Left) */}
      <Float speed={1.55 * floatSpeed} rotationIntensity={0.18} floatIntensity={0.24}>
        <group position={[-1.25, -0.28, 0.1]} rotation={[0.12, 0.38, 0.48]}>
          <RoundedBox args={[0.08, 1.55, 0.04]} radius={0.015} material={materials.matteBlack} castShadow />
          {Array.from({ length: 18 }).map((_, idx) => (
            <mesh key={idx} material={materials.gold} position={[0.12, -0.68 + idx * 0.08, 0]}>
              <boxGeometry args={[0.18, 0.022, 0.022]} />
            </mesh>
          ))}
        </group>
      </Float>
    </group>
  );
}

export default function SignatureToolsScene({ scrollRef }) {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, '180px');
  const reducedMotion = usePrefersReducedMotion();
  const pointerRef = useWindowPointer(!reducedMotion);

  return (
    <div ref={containerRef} className="h-full w-full">
      <ThreeCanvasBoundary
        className="h-full w-full"
        fallbackTitle="Master Barber Arsenal"
        fallbackSubtitle="SIGNATURE EXPERIENCE"
        fallbackImage="/images/services/grooming-package.jpg"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={inView && !reducedMotion ? 'always' : 'demand'}
          camera={{ position: [0, 0.12, 4.15], fov: 38 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <StudioLighting
            showParticles={!reducedMotion}
            particleCount={34}
            sparkleScale={[5.5, 4.5, 4.5]}
          />
          <GroomingArsenalModel
            pointerRef={pointerRef}
            scrollRef={scrollRef}
            reducedMotion={reducedMotion}
          />
          <ContactShadows
            frames={1}
            position={[0, -1.3, 0]}
            opacity={0.5}
            scale={6}
            blur={2.4}
            far={3}
            color="#000000"
          />
        </Canvas>
      </ThreeCanvasBoundary>
    </div>
  );
}
