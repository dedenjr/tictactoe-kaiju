"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCellWorldPosition } from "@/lib/constants";
import { createSeededRandom } from "@/lib/seededRandom";
import { useGameStore } from "@/store/gameStore";

const DEBRIS_COUNT = 34;
const DUMMY = new THREE.Object3D();

interface DebrisPiece {
  vx: number;
  vy: number;
  vz: number;
  rx: number;
  ry: number;
  scale: number;
  startX: number;
  startZ: number;
}

/**
 * Pooled instanced concrete rubble & spark fragments exploding outward
 * when a city district collapses. Zero per-frame allocations.
 */
export function Debris() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const elapsedRef = useRef(99);
  const originRef = useRef<[number, number, number]>([0, 0, 0]);
  const lastTokenRef = useRef(-1);

  const activeAttack = useGameStore((s) => s.activeAttack);

  const pieces = useMemo<DebrisPiece[]>(() => {
    const rng = createSeededRandom(31415);
    return Array.from({ length: DEBRIS_COUNT }, () => {
      const angle = rng.range(0, Math.PI * 2);
      const speed = rng.range(1.2, 3.8);
      return {
        vx: Math.cos(angle) * speed,
        vy: rng.range(3.2, 6.2),
        vz: Math.sin(angle) * speed,
        rx: rng.range(-8, 8),
        ry: rng.range(-8, 8),
        scale: rng.range(0.08, 0.22),
        startX: rng.range(-0.65, 0.65),
        startZ: rng.range(-0.65, 0.65),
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
    if (!meshRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;

    if (elapsedRef.current > 0.95) {
      meshRef.current.visible = false;
      return;
    }

    elapsedRef.current += Math.min(rawDelta, 0.05);
    const t = elapsedRef.current;
    const life = 1 - THREE.MathUtils.clamp(t / 0.9, 0, 1);
    const [ox, oy, oz] = originRef.current;
    const gravity = 14.5;

    meshRef.current.visible = true;
    for (let i = 0; i < DEBRIS_COUNT; i++) {
      const p = pieces[i]!;
      const x = ox + p.startX + p.vx * t;
      const y = Math.max(oy + 0.05, oy + 0.35 + p.vy * t - 0.5 * gravity * t * t);
      const z = oz + p.startZ + p.vz * t;
      const sc = p.scale * life;

      DUMMY.position.set(x, y, z);
      DUMMY.rotation.set(p.rx * t, p.ry * t, (p.rx + p.ry) * 0.5 * t);
      DUMMY.scale.setScalar(Math.max(0.001, sc));
      DUMMY.updateMatrix();
      meshRef.current.setMatrixAt(i, DUMMY.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh
      ref={meshRef}
      args={[undefined, undefined, DEBRIS_COUNT]}
      visible={false}
    >
      <dodecahedronGeometry args={[1, 0]} />
      <meshStandardMaterial color="#58546B" roughness={0.95} flatShading />
    </instancedMesh>
  );
}
