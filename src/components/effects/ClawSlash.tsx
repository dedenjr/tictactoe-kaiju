"use client";

import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getCellWorldPosition, PALETTE } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

/**
 * Twin crossed magenta energy slashes forming an X across the target district
 * during Gorax's attack sequence.
 */
export function ClawSlash() {
  const slashARef = useRef<THREE.Mesh>(null);
  const slashBRef = useRef<THREE.Mesh>(null);
  const matARef = useRef<THREE.MeshBasicMaterial>(null);
  const matBRef = useRef<THREE.MeshBasicMaterial>(null);
  const groupRef = useRef<THREE.Group>(null);
  const elapsedRef = useRef(0);
  const activeTokenRef = useRef(-1);

  const activeAttack = useGameStore((s) => s.activeAttack);

  useEffect(() => {
    if (
      activeAttack &&
      activeAttack.attacker === "X" &&
      activeAttack.moveToken !== activeTokenRef.current
    ) {
      activeTokenRef.current = activeAttack.moveToken;
      elapsedRef.current = 0;
      if (groupRef.current) {
        const [x, , z] = getCellWorldPosition(activeAttack.cellIndex);
        groupRef.current.position.set(x, 0.72, z);
      }
    }
  }, [activeAttack]);

  useFrame((_, rawDelta) => {
    const store = useGameStore.getState();
    const isGoraxAttack =
      store.activeAttack?.attacker === "X" &&
      (store.phase === "ATTACK_ANIMATION" || store.phase === "DESTRUCTION");

    if (!groupRef.current) return;
    if (!isGoraxAttack) {
      groupRef.current.visible = false;
      return;
    }

    if (store.phase !== "PAUSED") {
      elapsedRef.current += Math.min(rawDelta, 0.05);
    }

    const t = elapsedRef.current;
    groupRef.current.visible = t >= 0.34 && t <= 0.85;

    // First diagonal slash (0.34s - 0.72s)
    const pA = THREE.MathUtils.clamp((t - 0.34) / 0.22, 0, 1);
    const fadeA = 1 - THREE.MathUtils.clamp((t - 0.54) / 0.24, 0, 1);
    if (slashARef.current && matARef.current) {
      slashARef.current.visible = t >= 0.34 && fadeA > 0.01;
      slashARef.current.scale.set(0.1 + pA * 1.15, 1, 1 + (1 - fadeA) * 0.4);
      matARef.current.opacity = fadeA * 0.95;
    }

    // Second crossing diagonal slash (0.43s - 0.82s)
    const pB = THREE.MathUtils.clamp((t - 0.43) / 0.22, 0, 1);
    const fadeB = 1 - THREE.MathUtils.clamp((t - 0.62) / 0.22, 0, 1);
    if (slashBRef.current && matBRef.current) {
      slashBRef.current.visible = t >= 0.43 && fadeB > 0.01;
      slashBRef.current.scale.set(0.1 + pB * 1.15, 1, 1 + (1 - fadeB) * 0.4);
      matBRef.current.opacity = fadeB * 0.95;
    }
  });

  return (
    <group ref={groupRef} visible={false}>
      <mesh ref={slashARef} rotation={[0, Math.PI / 4, 0]}>
        <boxGeometry args={[2.2, 0.14, 0.24]} />
        <meshBasicMaterial
          ref={matARef}
          color={PALETTE.goraxEnergyPink}
          transparent
          opacity={0}
        />
      </mesh>
      <mesh ref={slashBRef} rotation={[0, -Math.PI / 4, 0]}>
        <boxGeometry args={[2.2, 0.14, 0.24]} />
        <meshBasicMaterial
          ref={matBRef}
          color="#FF7AD1"
          transparent
          opacity={0}
        />
      </mesh>
    </group>
  );
}
