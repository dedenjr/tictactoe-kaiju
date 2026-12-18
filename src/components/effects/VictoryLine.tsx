"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCellWorldPosition, PALETTE } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

const UP = new THREE.Vector3(0, 1, 0);

/**
 * Blazing energy line linking all three winning districts on Victory.
 */
export function VictoryLine() {
  const phase = useGameStore((s) => s.phase);
  const winner = useGameStore((s) => s.winner);
  const winningLine = useGameStore((s) => s.winningLine);

  const outerRef = useRef<THREE.Mesh>(null);
  const coreRef = useRef<THREE.Mesh>(null);

  const transform = useMemo(() => {
    if (!winningLine) return null;
    const [sx, , sz] = getCellWorldPosition(winningLine[0]);
    const [ex, , ez] = getCellWorldPosition(winningLine[2]);
    const start = new THREE.Vector3(sx, 0.36, sz);
    const end = new THREE.Vector3(ex, 0.36, ez);
    const dir = new THREE.Vector3().subVectors(end, start);
    const len = dir.length() + 1.1;
    const mid = new THREE.Vector3().addVectors(start, end).multiplyScalar(0.5);
    const quat = new THREE.Quaternion().setFromUnitVectors(UP, dir.normalize());
    return { mid, quat, len };
  }, [winningLine]);

  useFrame((state) => {
    if (!outerRef.current || !coreRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;
    const t = state.clock.elapsedTime;
    const pulse = 1 + Math.sin(t * 10) * 0.22;
    outerRef.current.scale.set(pulse, 1, pulse);
    coreRef.current.scale.set(0.85 + Math.sin(t * 14) * 0.15, 1, 0.85 + Math.sin(t * 14) * 0.15);
  });

  if (phase !== "VICTORY" || !winner || !transform) {
    return null;
  }

  const color = winner === "X" ? PALETTE.goraxEnergyPink : PALETTE.mekatronCyan;

  return (
    <group position={transform.mid} quaternion={transform.quat}>
      <mesh ref={outerRef}>
        <cylinderGeometry args={[0.19, 0.19, transform.len, 8]} />
        <meshBasicMaterial color={color} transparent opacity={0.72} />
      </mesh>
      <mesh ref={coreRef}>
        <cylinderGeometry args={[0.08, 0.08, transform.len, 6]} />
        <meshBasicMaterial color="#FFFFFF" />
      </mesh>
    </group>
  );
}
