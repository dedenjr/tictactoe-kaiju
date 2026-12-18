"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCellWorldPosition, PALETTE } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

/**
 * Expanding low-poly energy shockwave ring upon attack impact.
 */
export function Shockwave() {
  const meshRef = useRef<THREE.Mesh>(null);
  const matRef = useRef<THREE.MeshBasicMaterial>(null);
  const progressRef = useRef(1);
  const lastShakeIdRef = useRef(0);

  const activeAttack = useGameStore((s) => s.activeAttack);

  useEffect(() => {
    if (activeAttack?.impactTriggered && meshRef.current && matRef.current) {
      const [x, , z] = getCellWorldPosition(activeAttack.cellIndex);
      meshRef.current.position.set(x, 0.22, z);
      matRef.current.color.set(
        activeAttack.attacker === "X"
          ? PALETTE.goraxEnergyPink
          : PALETTE.mekatronCyan,
      );
      progressRef.current = 0;
      lastShakeIdRef.current = activeAttack.moveToken;
    }
  }, [activeAttack]);

  useFrame((_, rawDelta) => {
    if (!meshRef.current || !matRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;

    if (progressRef.current >= 1) {
      meshRef.current.visible = false;
      return;
    }

    progressRef.current = Math.min(
      1,
      progressRef.current + Math.min(rawDelta, 0.05) * 2.2,
    );
    const p = progressRef.current;
    const ease = 1 - Math.pow(1 - p, 3);

    meshRef.current.visible = true;
    const s = 0.35 + ease * 1.95;
    meshRef.current.scale.set(s, s, 1);
    matRef.current.opacity = (1 - p) * 0.9;
  });

  return (
    <mesh ref={meshRef} rotation={[-Math.PI / 2, 0, 0]} visible={false}>
      <ringGeometry args={[0.68, 0.96, 14]} />
      <meshBasicMaterial
        ref={matRef}
        color={PALETTE.mekatronCyan}
        transparent
        opacity={0}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}
