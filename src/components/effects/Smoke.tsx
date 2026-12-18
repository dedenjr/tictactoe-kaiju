"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCellWorldPosition } from "@/lib/constants";
import { createSeededRandom } from "@/lib/seededRandom";
import { useGameStore } from "@/store/gameStore";

const SMOKE_COUNT = 16;
const DUMMY = new THREE.Object3D();

interface PuffSpec {
  ox: number;
  oz: number;
  vx: number;
  vy: number;
  vz: number;
  baseScale: number;
}

/**
 * Pooled stylized low-poly dust & smoke puffs rising from demolished city blocks.
 */
export function Smoke() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const matRef = useRef<THREE.MeshStandardMaterial>(null);
  const elapsedRef = useRef(99);
  const originRef = useRef<[number, number, number]>([0, 0, 0]);
  const lastTokenRef = useRef(-1);

  const activeAttack = useGameStore((s) => s.activeAttack);

  const puffs = useMemo<PuffSpec[]>(() => {
    const rng = createSeededRandom(27182);
    return Array.from({ length: SMOKE_COUNT }, () => {
      const a = rng.range(0, Math.PI * 2);
      const r = rng.range(0.1, 0.85);
      return {
        ox: Math.cos(a) * r,
        oz: Math.sin(a) * r,
        vx: Math.cos(a) * rng.range(0.25, 0.9),
        vy: rng.range(1.1, 2.3),
        vz: Math.sin(a) * rng.range(0.25, 0.9),
        baseScale: rng.range(0.24, 0.48),
      };
    });
  }, []);

  useEffect(() => {
    if (
      activeAttack?.impactTriggered &&
      activeAttack.moveToken !== lastTokenRef.current
    ) {
      lastTokenRef.current = activeAttack.moveToken;
      originRef.current = getCellWorldPosition(activeAttack.cellIndex);
      elapsedRef.current = 0;
    }
  }, [activeAttack]);

  useFrame((_, rawDelta) => {
    if (!meshRef.current || !matRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;

    if (elapsedRef.current > 1.05) {
      meshRef.current.visible = false;
      return;
    }

    elapsedRef.current += Math.min(rawDelta, 0.05);
    const t = elapsedRef.current;
    const p = THREE.MathUtils.clamp(t / 1.0, 0, 1);
    const [cx, cy, cz] = originRef.current;

    meshRef.current.visible = true;
    matRef.current.opacity = (1 - p) * 0.75;

    for (let i = 0; i < SMOKE_COUNT; i++) {
      const s = puffs[i]!;
      const scale = s.baseScale * (0.45 + p * 1.35) * (1 - p * 0.55);
      DUMMY.position.set(
        cx + s.ox + s.vx * t,
        cy + 0.25 + s.vy * t,
        cz + s.oz + s.vz * t,
      );
      DUMMY.rotation.set(t * 0.8 + i, t * 0.6, 0);
      DUMMY.scale.setScalar(Math.max(0.01, scale));
      DUMMY.updateMatrix();
      meshRef.current.setMatrixAt(i, DUMMY.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, SMOKE_COUNT]}
      visible={false}
    >
      <dodecahedronGeometry args={[0.7, 0]} />
      <meshStandardMaterial
        ref={matRef}
        color="#B8B0C8"
        transparent
        opacity={0}
        roughness={0.95}
        flatShading
      />
    </instancedMesh>
  );
}
