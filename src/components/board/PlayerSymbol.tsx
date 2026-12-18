"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { PALETTE } from "@/lib/constants";
import type { Player } from "@/types/game";
import { useGameStore } from "@/store/gameStore";

interface PlayerSymbolProps {
  player: Player;
  isWinning: boolean;
}

/**
 * Large glowing 3D X (Gorax Magenta) or O (Mekatron Cyan) embedded flat
 * into the scorched crater floor of a destroyed city district.
 */
export function PlayerSymbol({ player, isWinning }: PlayerSymbolProps) {
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);

  // Build chunky angular ring for O so it feels unmistakably PS1 low-poly
  const oRingGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 14;
    const outerR = 0.78;
    const innerR = 0.45;

    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const jitter = i % 2 === 0 ? 1.02 : 0.98;
      const x = Math.cos(a) * outerR * jitter;
      const y = Math.sin(a) * outerR * jitter;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }

    const hole = new THREE.Path();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    shape.holes.push(hole);

    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.08,
      bevelEnabled: true,
      bevelThickness: 0.025,
      bevelSize: 0.025,
      bevelSegments: 1,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  const oBorderGeo = useMemo(() => {
    const shape = new THREE.Shape();
    const segments = 14;
    const outerR = 0.87;
    const innerR = 0.36;
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const x = Math.cos(a) * outerR;
      const y = Math.sin(a) * outerR;
      if (i === 0) shape.moveTo(x, y);
      else shape.lineTo(x, y);
    }
    const hole = new THREE.Path();
    for (let i = 0; i <= segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      const x = Math.cos(a) * innerR;
      const y = Math.sin(a) * innerR;
      if (i === 0) hole.moveTo(x, y);
      else hole.lineTo(x, y);
    }
    shape.holes.push(hole);
    const geo = new THREE.ExtrudeGeometry(shape, {
      depth: 0.04,
      bevelEnabled: false,
    });
    geo.rotateX(-Math.PI / 2);
    return geo;
  }, []);

  useFrame((state) => {
    if (!matRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;
    const t = state.clock.elapsedTime;
    const baseEmissive = isWinning ? 2.1 : 1.35;
    const pulseAmp = isWinning ? 0.65 : 0.22;
    const freq = isWinning ? 8.5 : 3.2;
    matRef.current.emissiveIntensity = baseEmissive + Math.sin(t * freq) * pulseAmp;

    if (groupRef.current) {
      groupRef.current.position.y = isWinning
        ? 0.05 + Math.sin(t * 6.5) * 0.03
        : 0.035;
    }
  });

  if (player === "X") {
    return (
      <group ref={groupRef} position={[0, 0.035, 0]}>
        {/* Scorched dark perimeter outline beneath X */}
        <mesh position={[0, -0.01, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.95, 0.04, 0.44]} />
          <meshBasicMaterial color="#2A0922" />
        </mesh>
        <mesh position={[0, -0.01, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <boxGeometry args={[1.95, 0.04, 0.44]} />
          <meshBasicMaterial color="#2A0922" />
        </mesh>

        {/* Glowing thick diagonal magenta slashes */}
        <mesh position={[0, 0.03, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.76, 0.085, 0.31]} />
          <meshStandardMaterial
            ref={matRef}
            color="#FF47B3"
            emissive={PALETTE.goraxCrystal}
            emissiveIntensity={1.4}
            roughness={0.3}
            flatShading
          />
        </mesh>
        <mesh position={[0, 0.035, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <boxGeometry args={[1.76, 0.085, 0.31]} />
          <meshStandardMaterial
            color="#FF47B3"
            emissive={PALETTE.goraxCrystal}
            emissiveIntensity={isWinning ? 2.1 : 1.4}
            roughness={0.3}
            flatShading
          />
        </mesh>

        {/* Hot bright inner core strip for arcade pop */}
        <mesh position={[0, 0.08, 0]} rotation={[0, Math.PI / 4, 0]}>
          <boxGeometry args={[1.55, 0.015, 0.13]} />
          <meshBasicMaterial color="#FF9AD6" />
        </mesh>
        <mesh position={[0, 0.082, 0]} rotation={[0, -Math.PI / 4, 0]}>
          <boxGeometry args={[1.55, 0.015, 0.13]} />
          <meshBasicMaterial color="#FF9AD6" />
        </mesh>
      </group>
    );
  }

  return (
    <group ref={groupRef} position={[0, 0.035, 0]}>
      {/* Dark cyan-navy scorched outline rim */}
      <mesh geometry={oBorderGeo} position={[0, -0.01, 0]}>
        <meshBasicMaterial color="#0A2B45" />
      </mesh>
      {/* Glowing electric cyan ring */}
      <mesh geometry={oRingGeo} position={[0, 0.015, 0]}>
        <meshStandardMaterial
          ref={matRef}
          color="#5CF2FF"
          emissive={PALETTE.mekatronCyan}
          emissiveIntensity={1.45}
          roughness={0.3}
          flatShading
        />
      </mesh>
    </group>
  );
}
