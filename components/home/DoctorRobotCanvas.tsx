"use client";

import { useEffect, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { ContactShadows, Environment, Float } from "@react-three/drei";
import type { Group } from "three";
import { Bot, MessageSquare } from "lucide-react";

const TEAL = "#1A6278";
const SOFT = "#58A4B8";
const MINT = "#C5E4ED";

function supportsWebGL() {
  if (typeof window === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      canvas.getContext("webgl") || canvas.getContext("experimental-webgl")
    );
  } catch {
    return false;
  }
}

function RobotFallback() {
  return (
    <div className="h-full w-full flex flex-col items-center justify-center bg-gradient-to-b from-[var(--color-pale-mint)]/40 via-white to-[var(--color-cream)] px-6">
      <div className="relative mb-4">
        <div className="w-36 h-36 sm:w-44 sm:h-44 rounded-[2rem] bg-gradient-to-br from-[var(--color-deep-teal)] to-[var(--color-soft-teal)] shadow-[0_20px_50px_rgba(22,56,68,0.25)] flex items-center justify-center animate-[float-chip_4s_ease-in-out_infinite]">
          <Bot className="w-20 h-20 sm:w-24 sm:h-24 text-white" strokeWidth={1.5} />
        </div>
        <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full bg-white border border-[var(--color-pale-mint)] text-[10px] font-bold text-[var(--color-deep-teal)] shadow-md whitespace-nowrap">
          AI Physio Doctor
        </div>
      </div>
      <div className="flex items-center gap-2 text-sm text-[var(--color-shadow-navy)]/70">
        <MessageSquare className="w-4 h-4 text-[var(--color-soft-teal)]" />
        7 specialist chatbots ready
      </div>
    </div>
  );
}

function DoctorRobotModel({ scale = 0.82 }: { scale?: number }) {
  const group = useRef<Group>(null);

  useFrame((state) => {
    if (!group.current) return;
    const t = state.clock.elapsedTime;
    group.current.rotation.y = Math.sin(t * 0.45) * 0.4;
  });

  return (
    <Float speed={1.2} rotationIntensity={0.12} floatIntensity={0.18}>
      <group ref={group} position={[0, -0.38, 0]} scale={scale}>
        <mesh position={[0, 1.38, 0]} castShadow>
          <sphereGeometry args={[0.4, 32, 32]} />
          <meshStandardMaterial color="#eef6f8" metalness={0.65} roughness={0.2} />
        </mesh>

        <mesh position={[0, 1.4, 0.3]} castShadow>
          <boxGeometry args={[0.52, 0.24, 0.1]} />
          <meshStandardMaterial
            color={SOFT}
            emissive={TEAL}
            emissiveIntensity={0.55}
            metalness={0.85}
            roughness={0.15}
          />
        </mesh>

        <mesh position={[-0.12, 1.42, 0.36]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
        </mesh>
        <mesh position={[0.12, 1.42, 0.36]}>
          <sphereGeometry args={[0.045, 16, 16]} />
          <meshStandardMaterial color="#ffffff" emissive="#ffffff" emissiveIntensity={1.2} />
        </mesh>

        <mesh position={[0, 1.05, 0]}>
          <cylinderGeometry args={[0.12, 0.14, 0.18, 16]} />
          <meshStandardMaterial color="#d0dee3" metalness={0.5} roughness={0.35} />
        </mesh>

        <mesh position={[0, 0.55, 0]} castShadow>
          <capsuleGeometry args={[0.36, 0.75, 8, 24]} />
          <meshStandardMaterial color={TEAL} metalness={0.4} roughness={0.4} />
        </mesh>

        <mesh position={[0, 0.55, 0.28]}>
          <boxGeometry args={[0.52, 0.85, 0.06]} />
          <meshStandardMaterial color="#f8fbfc" metalness={0.2} roughness={0.55} />
        </mesh>

        <mesh position={[0, 0.92, 0.34]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.17, 0.022, 12, 32, Math.PI * 1.35]} />
          <meshStandardMaterial color={SOFT} metalness={0.9} roughness={0.1} />
        </mesh>
        <mesh position={[0, 0.72, 0.38]}>
          <sphereGeometry args={[0.055, 16, 16]} />
          <meshStandardMaterial color={MINT} metalness={0.7} roughness={0.2} />
        </mesh>

        <mesh position={[0, 0.72, 0.36]}>
          <circleGeometry args={[0.09, 32]} />
          <meshStandardMaterial color={MINT} emissive={SOFT} emissiveIntensity={0.9} metalness={0.6} />
        </mesh>

        <mesh position={[-0.48, 0.62, 0.05]} rotation={[0, 0, 0.35]} castShadow>
          <capsuleGeometry args={[0.09, 0.42, 8, 16]} />
          <meshStandardMaterial color={TEAL} metalness={0.45} roughness={0.4} />
        </mesh>
        <mesh position={[0.48, 0.62, 0.05]} rotation={[0, 0, -0.35]} castShadow>
          <capsuleGeometry args={[0.09, 0.42, 8, 16]} />
          <meshStandardMaterial color={TEAL} metalness={0.45} roughness={0.4} />
        </mesh>

        <mesh position={[0.62, 0.48, 0.22]} rotation={[0, -0.35, -0.15]}>
          <boxGeometry args={[0.28, 0.38, 0.04]} />
          <meshStandardMaterial color="#163844" emissive={TEAL} emissiveIntensity={0.35} metalness={0.5} />
        </mesh>

        <mesh position={[0, -0.05, 0]} castShadow>
          <cylinderGeometry args={[0.28, 0.34, 0.35, 24]} />
          <meshStandardMaterial color="#163844" metalness={0.55} roughness={0.35} />
        </mesh>
      </group>
    </Float>
  );
}

export default function DoctorRobotCanvas({ variant = "default" }: { variant?: "default" | "hero" }) {
  const [ready, setReady] = useState(false);
  const [canRender3D, setCanRender3D] = useState(true);
  const isHero = variant === "hero";
  const modelScale = isHero ? 1.02 : 0.82;
  const camera = isHero
    ? { position: [0, 0.68, 4.35] as [number, number, number], fov: 30 }
    : { position: [0, 0.62, 5.2] as [number, number, number], fov: 32 };

  useEffect(() => {
    setCanRender3D(supportsWebGL());
    setReady(true);
  }, []);

  if (!ready) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-gradient-to-b from-[var(--color-pale-mint)]/30 to-white">
        <div className="text-sm text-[var(--color-shadow-navy)]/50 animate-pulse">Loading AI doctor…</div>
      </div>
    );
  }

  if (!canRender3D) {
    return <RobotFallback />;
  }

  return (
    <Canvas
      shadows
      dpr={[1, 1.5]}
      camera={camera}
      gl={{ antialias: true, alpha: true }}
      style={{ background: "transparent" }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener("webglcontextlost", () => setCanRender3D(false), { once: true });
      }}
    >
      <ambientLight intensity={0.65} />
      <directionalLight position={[4, 6, 4]} intensity={1.15} castShadow />
      <pointLight position={[-2, 3, 2]} intensity={0.55} color={SOFT} />
      <pointLight position={[2, 1, -1]} intensity={0.35} color={MINT} />
      <DoctorRobotModel scale={modelScale} />
      <ContactShadows
        position={[0, -0.92, 0]}
        opacity={isHero ? 0.4 : 0.35}
        scale={isHero ? 9 : 8}
        blur={2.5}
        far={4}
        color="#163844"
      />
      <Environment preset="city" />
    </Canvas>
  );
}
