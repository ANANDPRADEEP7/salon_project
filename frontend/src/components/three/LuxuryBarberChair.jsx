import { RoundedBox } from '@react-three/drei';
import { useMemo } from 'react';
import * as THREE from 'three';

function createQuiltedLeatherBump() {
  const size = 512;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');

  ctx.fillStyle = '#888888';
  ctx.fillRect(0, 0, size, size);

  const step = 64;
  for (let y = -step; y < size + step; y += step) {
    for (let x = -step; x < size + step; x += step) {
      const cx = x + step * 0.5;
      const cy = y + step * 0.5;
      const grad = ctx.createRadialGradient(cx, cy, 2, cx, cy, step * 0.54);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.65, '#c4c4c4');
      grad.addColorStop(0.92, '#424242');
      grad.addColorStop(1, '#080808');

      ctx.save();
      ctx.beginPath();
      ctx.moveTo(cx, y);
      ctx.lineTo(x + step, cy);
      ctx.lineTo(cx, y + step);
      ctx.lineTo(x, cy);
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      ctx.strokeStyle = '#060606';
      ctx.lineWidth = 4.2;
      ctx.stroke();
      ctx.restore();
    }
  }

  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(2.6, 2.6);
  tex.anisotropy = 8;
  return tex;
}

/**
 * Sleek modern black-leather & champagne-gold 3D barber chair
 * crafted to match the dark luxury studio aesthetic of saloon vdo.mp4.
 */
export default function LuxuryBarberChair({ showHalo = false, ...props }) {
  const materials = useMemo(() => {
    const bumpMap = createQuiltedLeatherBump();

    const quiltedLeather = new THREE.MeshPhysicalMaterial({
      color: '#0d0d10',
      roughness: 0.34,
      metalness: 0.08,
      clearcoat: 0.48,
      clearcoatRoughness: 0.25,
      bumpMap,
      bumpScale: 0.065,
    });

    const smoothLeather = new THREE.MeshPhysicalMaterial({
      color: '#111115',
      roughness: 0.28,
      metalness: 0.1,
      clearcoat: 0.5,
      clearcoatRoughness: 0.22,
    });

    const champagneGold = new THREE.MeshStandardMaterial({
      color: '#8C132A',
      roughness: 0.18,
      metalness: 0.92,
    });

    const brushedGold = new THREE.MeshStandardMaterial({
      color: '#640D1B',
      roughness: 0.28,
      metalness: 0.88,
    });

    const gunmetal = new THREE.MeshStandardMaterial({
      color: '#191a20',
      roughness: 0.24,
      metalness: 0.9,
    });

    return { quiltedLeather, smoothLeather, champagneGold, brushedGold, gunmetal };
  }, []);

  return (
    <group {...props}>
      {/* Optional Glowing Golden Halo Ring behind the chair */}
      {showHalo && (
        <group position={[0, 1.05, -1.25]}>
          <mesh>
            <torusGeometry args={[1.55, 0.032, 24, 96]} />
            <meshStandardMaterial
              color="#FF9EB2"
              emissive="#A31934"
              emissiveIntensity={2.6}
              roughness={0.16}
              metalness={0.85}
            />
          </mesh>
          <mesh>
            <torusGeometry args={[1.64, 0.008, 16, 96]} />
            <meshStandardMaterial
              color="#A31934"
              emissive="#7E1025"
              emissiveIntensity={1.2}
              transparent
              opacity={0.65}
            />
          </mesh>
        </group>
      )}

      {/* Circular Champagne-Gold & Gunmetal Hydraulic Base */}
      <group position={[0, -1.24, 0]}>
        <mesh material={materials.gunmetal} receiveShadow position={[0, 0.02, 0]}>
          <cylinderGeometry args={[0.8, 0.84, 0.038, 64]} />
        </mesh>
        <mesh material={materials.champagneGold} receiveShadow castShadow position={[0, 0.06, 0]}>
          <cylinderGeometry args={[0.68, 0.79, 0.052, 64]} />
        </mesh>
        <mesh material={materials.gunmetal} castShadow position={[0, 0.11, 0]}>
          <cylinderGeometry args={[0.38, 0.64, 0.055, 64]} />
        </mesh>

        {/* Stepped Hydraulic Column */}
        <mesh material={materials.champagneGold} castShadow position={[0, 0.36, 0]}>
          <cylinderGeometry args={[0.155, 0.185, 0.42, 40]} />
        </mesh>
        <mesh material={materials.gunmetal} castShadow position={[0, 0.64, 0]}>
          <cylinderGeometry args={[0.095, 0.095, 0.28, 32]} />
        </mesh>

        {/* Hydraulic Foot-Pump Pedal */}
        <group position={[-0.22, 0.24, -0.28]} rotation={[0.06, -0.4, 0]}>
          <mesh material={materials.champagneGold} castShadow rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.017, 0.017, 0.56, 16]} />
          </mesh>
          <RoundedBox
            args={[0.13, 0.026, 0.085]}
            radius={0.01}
            material={materials.champagneGold}
            position={[0, 0, -0.28]}
            castShadow
          />
        </group>
      </group>

      {/* Main Swivel Seat & Chassis */}
      <group position={[0, -0.44, 0.04]}>
        {/* Lower Gold Mechanical Chassis Skirt */}
        <RoundedBox
          args={[0.98, 0.14, 0.88]}
          radius={0.045}
          smoothness={4}
          position={[0, 0.01, -0.02]}
          material={materials.brushedGold}
          castShadow
        />

        {/* Diamond-Quilted Black Leather Seat Cushion */}
        <RoundedBox
          args={[0.9, 0.24, 0.86]}
          radius={0.085}
          smoothness={5}
          position={[0, 0.16, 0.03]}
          material={materials.quiltedLeather}
          castShadow
          receiveShadow
        />

        {/* Gold Side Recline Lever */}
        <group position={[0.54, 0.01, -0.1]} rotation={[0, 0, -0.18]}>
          <mesh material={materials.champagneGold} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.014, 0.014, 0.22, 12]} />
          </mesh>
          <mesh material={materials.champagneGold} position={[0.12, 0, 0]}>
            <sphereGeometry args={[0.03, 16, 16]} />
          </mesh>
        </group>

        {/* Left & Right Sculpted Armrests */}
        {[-1, 1].map((side) => (
          <group key={side} position={[side * 0.53, 0.28, -0.03]}>
            <RoundedBox
              args={[0.058, 0.42, 0.08]}
              radius={0.024}
              position={[0, -0.06, 0.27]}
              rotation={[0.08, 0, 0]}
              material={materials.champagneGold}
              castShadow
            />
            <RoundedBox
              args={[0.058, 0.4, 0.08]}
              radius={0.024}
              position={[0, -0.05, -0.24]}
              material={materials.champagneGold}
              castShadow
            />
            <RoundedBox
              args={[0.07, 0.05, 0.7]}
              radius={0.02}
              position={[0, 0.14, 0.01]}
              material={materials.brushedGold}
              castShadow
            />
            <RoundedBox
              args={[0.14, 0.095, 0.68]}
              radius={0.042}
              smoothness={4}
              position={[0, 0.2, 0.01]}
              material={materials.smoothLeather}
              castShadow
            />
            <RoundedBox
              args={[0.144, 0.05, 0.04]}
              radius={0.015}
              position={[0, 0.19, 0.34]}
              material={materials.champagneGold}
            />
          </group>
        ))}

        {/* Reclined Diamond-Quilted Backrest */}
        <group position={[0, 0.69, -0.37]} rotation={[-0.17, 0, 0]}>
          <RoundedBox
            args={[0.88, 0.95, 0.09]}
            radius={0.045}
            smoothness={4}
            position={[0, 0, -0.02]}
            material={materials.brushedGold}
            castShadow
          />
          <RoundedBox
            args={[0.78, 0.85, 0.045]}
            radius={0.035}
            smoothness={4}
            position={[0, 0, -0.052]}
            material={materials.smoothLeather}
            castShadow
          />
          <RoundedBox
            args={[0.82, 0.9, 0.16]}
            radius={0.07}
            smoothness={5}
            position={[0, 0, 0.04]}
            material={materials.quiltedLeather}
            castShadow
            receiveShadow
          />

          {/* Cylindrical Luxury Headrest with Gold Side Medallions */}
          <group position={[0, 0.64, 0.02]}>
            <mesh material={materials.champagneGold} position={[-0.14, -0.15, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.24, 16]} />
            </mesh>
            <mesh material={materials.champagneGold} position={[0.14, -0.15, 0]}>
              <cylinderGeometry args={[0.018, 0.018, 0.24, 16]} />
            </mesh>
            <RoundedBox
              args={[0.48, 0.23, 0.19]}
              radius={0.085}
              smoothness={5}
              position={[0, 0.03, 0.02]}
              material={materials.smoothLeather}
              castShadow
            />
            {[-0.245, 0.245].map((xEnd, i) => (
              <mesh
                key={i}
                material={materials.champagneGold}
                position={[xEnd, 0.03, 0.02]}
                rotation={[0, 0, Math.PI / 2]}
              >
                <cylinderGeometry args={[0.078, 0.078, 0.018, 24]} />
              </mesh>
            ))}
          </group>
        </group>

        {/* Diamond-Quilted Calf Rest & Ribbed Metallic Footrest */}
        <group position={[0, -0.02, 0.48]} rotation={[0.4, 0, 0]}>
          <RoundedBox
            args={[0.78, 0.055, 0.5]}
            radius={0.02}
            position={[0, -0.22, 0.14]}
            material={materials.brushedGold}
            castShadow
          />
          <RoundedBox
            args={[0.74, 0.14, 0.48]}
            radius={0.045}
            smoothness={4}
            position={[0, -0.15, 0.14]}
            material={materials.quiltedLeather}
            castShadow
          />

          {[-0.3, 0.3].map((xPos, i) => (
            <RoundedBox
              key={i}
              args={[0.055, 0.055, 0.56]}
              radius={0.015}
              material={materials.champagneGold}
              castShadow
              position={[xPos, -0.28, 0.35]}
            />
          ))}

          <group position={[0, -0.28, 0.64]} rotation={[-0.4, 0, 0]}>
            <RoundedBox
              args={[0.72, 0.042, 0.34]}
              radius={0.018}
              material={materials.gunmetal}
              castShadow
            />
            <RoundedBox
              args={[0.64, 0.016, 0.26]}
              radius={0.008}
              position={[0, 0.022, 0]}
              material={materials.champagneGold}
            />
            <mesh
              material={materials.champagneGold}
              position={[0, 0.02, 0.185]}
              rotation={[0, 0, Math.PI / 2]}
            >
              <cylinderGeometry args={[0.016, 0.016, 0.74, 16]} />
            </mesh>
          </group>
        </group>
      </group>
    </group>
  );
}

