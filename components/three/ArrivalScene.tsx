"use client";

import { Float, Sparkles } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useRef } from "react";
import type { Group } from "three";

export function ArrivalScene() {
  const ringRef = useRef<Group>(null);
  const shardsRef = useRef<Group>(null);

  useFrame((_state, delta) => {
    if (ringRef.current) {
      ringRef.current.rotation.z += delta * 0.2;
      ringRef.current.rotation.x = Math.sin(Date.now() * 0.00035) * 0.1;
    }

    if (shardsRef.current) {
      shardsRef.current.rotation.y += delta * 0.15;
    }
  });

  return (
    <group position={[0, 0.05, -9.4]}>
      <mesh position={[0, -1.2, 0]} rotation-x={-Math.PI / 2} receiveShadow>
        <circleGeometry args={[9.8, 64]} />
        <meshStandardMaterial
          color="#172c3d"
          emissive="#1f4961"
          emissiveIntensity={0.2}
          roughness={0.9}
        />
      </mesh>

      <Float speed={1.2} rotationIntensity={0.35} floatIntensity={0.45}>
        <mesh position={[0, 0.5, 0]} castShadow>
          <cylinderGeometry args={[0.76, 1.12, 4.8, 8]} />
          <meshStandardMaterial
            color="#caf6ff"
            emissive="#92ecff"
            emissiveIntensity={0.75}
            roughness={0.2}
            metalness={0.65}
          />
        </mesh>
      </Float>

      <group ref={ringRef} position={[0, 0.4, 0]}>
        <mesh rotation-x={Math.PI / 2}>
          <torusGeometry args={[2.35, 0.09, 24, 160]} />
          <meshStandardMaterial
            color="#9ffff7"
            emissive="#8af4ff"
            emissiveIntensity={0.8}
            metalness={0.7}
            roughness={0.12}
          />
        </mesh>
        <mesh rotation={[Math.PI / 2, 0.8, 0]}>
          <torusGeometry args={[2.8, 0.07, 24, 160]} />
          <meshStandardMaterial
            color="#b6ebff"
            emissive="#6ccfff"
            emissiveIntensity={0.55}
            metalness={0.62}
            roughness={0.16}
          />
        </mesh>
      </group>

      <group ref={shardsRef}>
        {Array.from({ length: 8 }, (_, i) => {
          const angle = (i / 8) * Math.PI * 2;
          return (
            <mesh
              key={i}
              position={[Math.cos(angle) * 3.4, 0.25 + Math.sin(angle * 2) * 0.2, Math.sin(angle) * 2.6]}
              rotation={[0.2, angle, 0.4]}
              castShadow
            >
              <tetrahedronGeometry args={[0.26, 0]} />
              <meshStandardMaterial
                color="#89ddff"
                emissive="#5ac7ff"
                emissiveIntensity={0.45}
                roughness={0.24}
                metalness={0.42}
              />
            </mesh>
          );
        })}
      </group>

      <Sparkles count={52} scale={[9, 4, 9]} size={2.6} speed={0.16} color="#d4feff" />
    </group>
  );
}
