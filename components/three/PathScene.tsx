"use client";

import { Float, Sparkles } from "@react-three/drei";
import { useMemo } from "react";

export function PathScene() {
  const stones = useMemo(
    () =>
      Array.from({ length: 18 }, (_, i) => ({
        x: (Math.random() - 0.5) * 11,
        z: -i * 1.6 + (Math.random() - 0.5) * 0.6,
        y: -1.06 + Math.random() * 0.08,
        scale: 0.16 + Math.random() * 0.26,
      })),
    []
  );

  return (
    <group position={[0, 0, -7.8]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.2, 0]} receiveShadow>
        <planeGeometry args={[16, 30]} />
        <meshStandardMaterial color="#0f1f2b" roughness={0.94} metalness={0.06} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, -1.17, 0]}>
        <planeGeometry args={[1.2, 30]} />
        <meshStandardMaterial
          color="#8dc9ff"
          emissive="#5baef7"
          emissiveIntensity={0.25}
          roughness={0.45}
          metalness={0.2}
        />
      </mesh>

      {stones.map((stone) => (
        <mesh
          key={`${stone.x}-${stone.z}`}
          position={[stone.x, stone.y, stone.z]}
          rotation={[Math.random(), Math.random(), Math.random()]}
          castShadow
        >
          <dodecahedronGeometry args={[stone.scale]} />
          <meshStandardMaterial color="#2f4558" roughness={0.96} metalness={0.03} />
        </mesh>
      ))}

      {[-6.4, -10.8, -15.2, -19.4].map((z, index) => (
        <Float key={z} speed={0.8 + index * 0.2} rotationIntensity={0.4} floatIntensity={0.6}>
          <mesh
            position={[index % 2 === 0 ? -2.1 : 2.1, -0.2 + index * 0.06, z]}
            castShadow
          >
            <icosahedronGeometry args={[0.42, 1]} />
            <meshStandardMaterial
              color="#94f8ff"
              emissive="#66dfff"
              emissiveIntensity={0.5}
              roughness={0.24}
              metalness={0.35}
            />
          </mesh>
        </Float>
      ))}

      <Sparkles count={36} scale={[11, 2.2, 24]} size={2.4} speed={0.12} color="#8bc7ff" />
    </group>
  );
}
