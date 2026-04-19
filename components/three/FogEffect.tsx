"use client";

import { Cloud } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import type { Group } from "three";
import type { SceneAct } from "@/types";

export function FogEffect({ act }: { act: SceneAct }) {
  const groupRef = useRef<Group>(null);

  useEffect(() => {
    if (!groupRef.current) return;

    const targetScale = act === 1 ? 1.18 : act === 2 ? 1.02 : 0.82;
    const targetY = act === 1 ? -0.35 : act === 2 ? -0.5 : -0.65;

    gsap.to(groupRef.current.scale, {
      x: targetScale,
      y: targetScale,
      z: targetScale,
      duration: 1.2,
      ease: "sine.inOut",
    });

    gsap.to(groupRef.current.position, {
      y: targetY,
      duration: 1.2,
      ease: "sine.inOut",
    });
  }, [act]);

  useFrame((state) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.08) * 0.15;
  });

  const density = act === 1 ? 0.3 : act === 2 ? 0.22 : 0.14;

  return (
    <group ref={groupRef} position={[0, -0.4, -9.5]}>
      <Cloud
        opacity={density}
        speed={0.22}
        bounds={[8.4, 1.5, 2.5]}
        volume={11}
        segments={24}
        color="#89bbff"
        position={[0, 0.1, 0]}
      />
      <Cloud
        opacity={density * 0.72}
        speed={0.16}
        bounds={[6.2, 1.2, 2.1]}
        volume={8}
        segments={20}
        color="#bcd7ff"
        position={[0.8, 1.1, -1.2]}
      />
      <Cloud
        opacity={density * 0.62}
        speed={0.12}
        bounds={[5.4, 1, 1.8]}
        volume={6}
        segments={18}
        color="#7ab7ff"
        position={[-1.4, -0.2, 1.4]}
      />
    </group>
  );
}
