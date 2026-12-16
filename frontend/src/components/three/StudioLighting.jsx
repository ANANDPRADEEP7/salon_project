import { Environment, Lightformer, Sparkles } from '@react-three/drei';

export default function StudioLighting({
  showParticles = true,
  particleCount = 45,
  sparkleScale = [7, 5, 6],
}) {
  return (
    <>
      <ambientLight intensity={0.45} color="#ffffff" />

      {/* Crisp white studio key spotlight */}
      <spotLight
        position={[4.5, 6.2, 4.5]}
        angle={0.42}
        penumbra={0.85}
        intensity={52}
        color="#FFF8FA"
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-bias={-0.0004}
      />

      {/* Burgundy rim light behind subject for dramatic silhouette */}
      <spotLight
        position={[-4.2, 4.0, -4.5]}
        angle={0.55}
        penumbra={1}
        intensity={40}
        color="#D63353"
      />

      {/* Cool fill so black leather preserves contour */}
      <directionalLight position={[-5, 2, 3]} intensity={1.05} color="#eef2f9" />
      <pointLight position={[0, -1.5, 2.5]} intensity={2.2} color="#B81D3B" distance={8} />

      {/* Procedural Studio Reflections */}
      <Environment resolution={256}>
        <group rotation={[-Math.PI / 3, 0, 1]}>
          <Lightformer
            form="rect"
            intensity={2.6}
            color="#FFFFFF"
            position={[0, 5, -2]}
            scale={[10, 2.2, 1]}
          />
          <Lightformer
            form="ring"
            intensity={2.2}
            color="#D63353"
            position={[-4, 2, -3]}
            scale={[4, 4, 1]}
          />
          <Lightformer
            form="rect"
            intensity={1.3}
            color="#F5F7FC"
            position={[5, 1, 2]}
            scale={[6, 3, 1]}
          />
          <Lightformer
            form="rect"
            intensity={0.9}
            color="#7E1025"
            position={[0, -4, 0]}
            rotation={[Math.PI / 2, 0, 0]}
            scale={[10, 10, 1]}
          />
        </group>
      </Environment>

      {showParticles && (
        <Sparkles
          count={particleCount}
          scale={sparkleScale}
          size={1.6}
          speed={0.24}
          opacity={0.42}
          color="#E87A90"
        />
      )}
    </>
  );
}

