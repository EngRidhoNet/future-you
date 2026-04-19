"use client";

import { Sparkles, Stars } from "@react-three/drei";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import { useEffect, useRef } from "react";
import type { DirectionalLight, Group } from "three";
import { Vector3 } from "three";
import type { SceneAct } from "@/types";
import { ArrivalScene } from "./ArrivalScene";
import { FogEffect } from "./FogEffect";
import { PathScene } from "./PathScene";

function CrossroadsAct() {
  return (
    <group position={[0, 0, -7.6]}>
      <mesh rotation-x={-Math.PI / 2} position={[0, -1.26, 0]} receiveShadow>
        <planeGeometry args={[20, 20]} />
        <meshStandardMaterial color="#0b1521" roughness={0.96} metalness={0.04} />
      </mesh>

      <mesh rotation-x={-Math.PI / 2} position={[0, -1.23, 0]} receiveShadow>
        <planeGeometry args={[16, 2.4]} />
        <meshStandardMaterial color="#20354a" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, Math.PI / 3]} position={[0, -1.22, 0]} receiveShadow>
        <planeGeometry args={[12, 1.8]} />
        <meshStandardMaterial color="#1d3347" roughness={0.9} metalness={0.08} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, -Math.PI / 3]} position={[0, -1.21, 0]} receiveShadow>
        <planeGeometry args={[12, 1.8]} />
        <meshStandardMaterial color="#1d3347" roughness={0.9} metalness={0.08} />
      </mesh>

      {[
        [3.8, -0.46, -0.6],
        [-4.2, -0.42, 0.8],
        [1.8, -0.37, 2.8],
      ].map((pos) => (
        <group key={pos.join("-")} position={pos as [number, number, number]}>
          <mesh position={[0, 0.9, 0]} castShadow>
            <cylinderGeometry args={[0.06, 0.08, 1.8, 10]} />
            <meshStandardMaterial color="#8aa6c8" metalness={0.6} roughness={0.25} />
          </mesh>
          <mesh position={[0, 1.52, 0.08]} castShadow>
            <boxGeometry args={[0.5, 0.28, 0.08]} />
            <meshStandardMaterial
              color="#9be8ff"
              emissive="#6dd7ff"
              emissiveIntensity={0.38}
              roughness={0.22}
              metalness={0.55}
            />
          </mesh>
        </group>
      ))}

      <Sparkles count={30} scale={[10, 2.4, 10]} size={2.4} speed={0.1} color="#8cc2ff" />
    </group>
  );
}

function SceneDirector({ act }: { act: SceneAct }) {
  const camera = useThree((state) => state.camera);
  const crossroadsRef = useRef<Group>(null);
  const pathRef = useRef<Group>(null);
  const arrivalRef = useRef<Group>(null);
  const keyLightRef = useRef<DirectionalLight>(null);
  const cameraTarget = useRef(new Vector3(0, 1.8, 8.4));
  const lookTarget = useRef(new Vector3(0, -0.2, -8));

  useEffect(() => {
    if (!crossroadsRef.current || !pathRef.current || !arrivalRef.current) return;

    const crossActive = act === 1;
    const pathActive = act === 2;
    const arrivalActive = act === 3;

    const timeline = gsap.timeline({
      defaults: { duration: 1.2, ease: "power3.inOut" },
    });

    timeline
      .to(
        crossroadsRef.current.position,
        { x: crossActive ? 0 : -13.5, z: crossActive ? 0 : 1.8 },
        0
      )
      .to(
        crossroadsRef.current.scale,
        {
          x: crossActive ? 1 : 0.82,
          y: crossActive ? 1 : 0.82,
          z: crossActive ? 1 : 0.82,
        },
        0
      )
      .to(
        pathRef.current.position,
        { x: pathActive ? 0 : crossActive ? 12.8 : -11.5, z: pathActive ? 0 : 1.4 },
        0
      )
      .to(
        pathRef.current.scale,
        {
          x: pathActive ? 1 : 0.84,
          y: pathActive ? 1 : 0.84,
          z: pathActive ? 1 : 0.84,
        },
        0
      )
      .to(
        arrivalRef.current.position,
        { x: arrivalActive ? 0 : 14.8, z: arrivalActive ? 0 : 2.2 },
        0
      )
      .to(
        arrivalRef.current.scale,
        {
          x: arrivalActive ? 1 : 0.8,
          y: arrivalActive ? 1 : 0.8,
          z: arrivalActive ? 1 : 0.8,
        },
        0
      );

    gsap.to(cameraTarget.current, {
      x: arrivalActive ? 0.8 : pathActive ? 0.3 : 0,
      y: arrivalActive ? 2.1 : pathActive ? 1.9 : 1.8,
      z: arrivalActive ? 7.1 : pathActive ? 7.8 : 8.4,
      duration: 1.2,
      ease: "power3.inOut",
    });

    gsap.to(lookTarget.current, {
      x: arrivalActive ? 0.2 : 0,
      y: arrivalActive ? 0.2 : pathActive ? -0.05 : -0.2,
      z: arrivalActive ? -9.8 : pathActive ? -8.9 : -8,
      duration: 1.2,
      ease: "power3.inOut",
    });

    if (keyLightRef.current) {
      gsap.to(keyLightRef.current, {
        intensity: arrivalActive ? 1.3 : pathActive ? 1.1 : 0.95,
        duration: 1,
      });
    }

    return () => {
      timeline.kill();
    };
  }, [act]);

  useFrame((_state, delta) => {
    camera.position.lerp(cameraTarget.current, Math.min(1, delta * 2.6));
    camera.lookAt(lookTarget.current);
  });

  return (
    <>
      <ambientLight intensity={0.5} />
      <directionalLight
        ref={keyLightRef}
        position={[4.5, 6.5, 3.5]}
        intensity={1}
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
      />
      <pointLight position={[-5, 2, 3]} intensity={0.35} color="#84b9ff" />

      <Stars radius={70} depth={40} count={1000} factor={3} saturation={0.2} fade speed={0.4} />

      <group ref={crossroadsRef}>
        <CrossroadsAct />
      </group>

      <group ref={pathRef} position={[12.8, 0, 1.4]}>
        <PathScene />
      </group>

      <group ref={arrivalRef} position={[14.8, 0, 2.2]}>
        <ArrivalScene />
      </group>

      <FogEffect act={act} />
    </>
  );
}

export function CrossroadsScene({ act = 1 }: { act?: SceneAct }) {
  return (
    <div
      aria-hidden
      className="absolute inset-0 -z-10 overflow-hidden"
    >
      <Canvas
        shadows="percentage"
        dpr={[1, 1.5]}
        camera={{ position: [0, 1.8, 8.4], fov: 43, near: 0.1, far: 120 }}
      >
        <color attach="background" args={["#020712"]} />
        <fog attach="fog" args={["#031224", 8, 30]} />
        <SceneDirector act={act} />
      </Canvas>

      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_18%_18%,rgba(120,184,255,0.18),transparent_42%),radial-gradient(circle_at_84%_75%,rgba(87,235,204,0.12),transparent_38%)]" />
    </div>
  );
}
