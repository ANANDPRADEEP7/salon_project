import { ContactShadows, Float } from '@react-three/drei';
import { Canvas, useFrame } from '@react-three/fiber';
import { useMemo, useRef } from 'react';
import * as THREE from 'three';
import { useInView, usePrefersReducedMotion, useWindowPointer } from '../../hooks/useMotionPreferences';
import StudioLighting from './StudioLighting';
import ThreeCanvasBoundary from './ThreeCanvasBoundary';

function createBladeGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(-0.08, -0.055);
  shape.lineTo(1.85, -0.024);
  shape.quadraticCurveTo(2.15, -0.008, 2.24, 0.03);
  shape.quadraticCurveTo(1.9, 0.065, 1.2, 0.075);
  shape.lineTo(-0.08, 0.065);
  shape.closePath();

  const geom = new THREE.ExtrudeGeometry(shape, {
    depth: 0.032,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 3,
  });
  geom.center();
  geom.translate(1.06, 0, 0);
  return geom;
}

function BarberScissorsModel({ scrollRef, pointerRef, reducedMotion }) {
  const groupRef = useRef();
  const topBladeRef = useRef();
  const bottomBladeRef = useRef();

  const bladeGeom = useMemo(() => createBladeGeometry(), []);

  const materials = useMemo(() => {
    const steel = new THREE.MeshStandardMaterial({
      color: '#e6e8ee',
      roughness: 0.12,
      metalness: 0.98,
    });
    const brushedGold = new THREE.MeshStandardMaterial({
      color: '#D4AF37',
      roughness: 0.2,
      metalness: 0.94,
    });
    const darkAccent = new THREE.MeshStandardMaterial({
      color: '#1b1c20',
      roughness: 0.28,
      metalness: 0.85,
    });
    return { steel, brushedGold, darkAccent };
  }, []);

  useFrame((state, delta) => {
    if (reducedMotion) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const scrollVal = scrollRef?.current ?? 0.35;
    const px = pointerRef.current.x;
    const py = pointerRef.current.y;

    // Smooth scroll + gentle idle blade articulation
    const openAngle = 0.2 + Math.sin(scrollVal * Math.PI) * 0.26 + Math.sin(t * 1.25) * 0.06;

    if (topBladeRef.current && bottomBladeRef.current) {
      topBladeRef.current.rotation.z = THREE.MathUtils.lerp(topBladeRef.current.rotation.z, openAngle, dt * 4);
      bottomBladeRef.current.rotation.z = THREE.MathUtils.lerp(bottomBladeRef.current.rotation.z, -openAngle, dt * 4);
    }

    if (groupRef.current) {
      const targetRotY = -0.3 + px * 0.3 + scrollVal * 0.65 + Math.sin(t * 0.5) * 0.15;
      const targetRotX = 0.15 + py * 0.16;
      const targetRotZ = 0.42 - scrollVal * 0.24;

      groupRef.current.rotation.y = THREE.MathUtils.lerp(groupRef.current.rotation.y, targetRotY, dt * 3);
      groupRef.current.rotation.x = THREE.MathUtils.lerp(groupRef.current.rotation.x, targetRotX, dt * 3);
      groupRef.current.rotation.z = THREE.MathUtils.lerp(groupRef.current.rotation.z, targetRotZ, dt * 3);
    }

    const cam = state.camera;
    cam.position.set(
      THREE.MathUtils.lerp(cam.position.x, px * 0.2, dt * 2.2),
      THREE.MathUtils.lerp(cam.position.y, 0.25 + py * 0.12, dt * 2.2),
      4.7
    );
    cam.lookAt(0, 0, 0);
  });

  return (
    <group ref={groupRef} scale={1.15} position={[0.15, 0.05, 0]}>
      {/* Central Champagne-Gold Tension Pivot Screw */}
      <group position={[0, 0, 0]}>
        <mesh material={materials.brushedGold} rotation={[Math.PI / 2, 0, 0]} castShadow>
          <cylinderGeometry args={[0.095, 0.095, 0.12, 32]} />
        </mesh>
        <mesh material={materials.darkAccent} position={[0, 0, 0.062]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.052, 0.052, 0.015, 24]} />
        </mesh>
      </group>

      {/* Upper Blade & Thumb Shank */}
      <group ref={topBladeRef} position={[0, 0, 0.022]} rotation={[0, 0, 0.26]}>
        <mesh geometry={bladeGeom} material={materials.steel} castShadow />
        <mesh material={materials.steel} position={[-0.66, 0.04, 0]} rotation={[0, 0, Math.PI / 2 - 0.06]} castShadow>
          <cylinderGeometry args={[0.036, 0.044, 1.2, 20]} />
        </mesh>
        <mesh material={materials.brushedGold} position={[-1.42, 0.14, 0]} castShadow>
          <torusGeometry args={[0.25, 0.044, 20, 48]} />
        </mesh>
      </group>

      {/* Lower Blade, Finger Ring & Ergonomic Tang */}
      <group ref={bottomBladeRef} position={[0, 0, -0.022]} rotation={[0, 0, -0.26]}>
        <mesh geometry={bladeGeom} material={materials.steel} rotation={[Math.PI, 0, 0]} castShadow />
        <mesh material={materials.steel} position={[-0.66, -0.04, 0]} rotation={[0, 0, Math.PI / 2 + 0.06]} castShadow>
          <cylinderGeometry args={[0.036, 0.044, 1.2, 20]} />
        </mesh>
        <mesh material={materials.brushedGold} position={[-1.42, -0.14, 0]} castShadow>
          <torusGeometry args={[0.25, 0.044, 20, 48]} />
        </mesh>
        <mesh material={materials.brushedGold} position={[-1.78, -0.22, 0]} rotation={[0, 0, 0.45]} castShadow>
          <capsuleGeometry args={[0.028, 0.34, 8, 16]} />
        </mesh>
      </group>
    </group>
  );
}

export default function CraftScissorsScene({ scrollRef }) {
  const containerRef = useRef(null);
  const inView = useInView(containerRef, '180px');
  const reducedMotion = usePrefersReducedMotion();
  const pointerRef = useWindowPointer(!reducedMotion);

  return (
    <div ref={containerRef} className="h-full w-full">
      <ThreeCanvasBoundary
        className="h-full w-full"
        fallbackTitle="Japanese Steel Shears"
        fallbackSubtitle="THE CRAFT"
        fallbackImage="/images/gallery/gallery-4.jpg"
      >
        <Canvas
          shadows
          dpr={[1, 1.75]}
          frameloop={inView && !reducedMotion ? 'always' : 'demand'}
          camera={{ position: [0, 0.25, 4.7], fov: 36 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        >
          <StudioLighting
            showParticles={!reducedMotion}
            particleCount={28}
            sparkleScale={[5, 4, 4]}
          />

          <Float
            speed={reducedMotion ? 0 : 1.3}
            rotationIntensity={0.08}
            floatIntensity={0.22}
          >
            <BarberScissorsModel
              scrollRef={scrollRef}
              pointerRef={pointerRef}
              reducedMotion={reducedMotion}
            />
          </Float>

          <ContactShadows
            frames={1}
            position={[0, -1.35, 0]}
            opacity={0.5}
            scale={6}
            blur={2.4}
            far={3.5}
            color="#000000"
          />
        </Canvas>
      </ThreeCanvasBoundary>
    </div>
  );
}
