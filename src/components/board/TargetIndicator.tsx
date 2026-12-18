"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD_CONFIG, PALETTE } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

/**
 * Four chunky arcade-yellow L-shaped corner targeting brackets framing
 * the hovered playable city district (matching the bottom-right cell in reference).
 */
export function TargetIndicator() {
  const groupRef = useRef<THREE.Group>(null);
  const half = BOARD_CONFIG.districtSize * 0.5 - 0.04;
  const armLen = 0.56;
  const thick = 0.14;
  const height = 0.09;

  useFrame((state) => {
    if (!groupRef.current) return;
    const store = useGameStore.getState();
    if (store.phase === "PAUSED" || store.isPreviewMode) {
      groupRef.current.position.y = 0.12;
      groupRef.current.scale.setScalar(1);
      return;
    }
    const t = state.clock.elapsedTime;
    groupRef.current.position.y = 0.12 + Math.sin(t * 7.5) * 0.04;
    const pulse = 1 + Math.sin(t * 7.5) * 0.025;
    groupRef.current.scale.set(pulse, 1, pulse);
  });

  const corners: Array<[number, number]> = [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ];

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {corners.map(([sx, sz], idx) => (
        <group key={idx} position={[sx * half, 0, sz * half]}>
          {/* Dark arcade navy backing outline */}
          <mesh position={[-sx * (armLen / 2 - thick / 2), -0.02, 0]}>
            <boxGeometry args={[armLen + 0.09, height * 0.8, thick + 0.09]} />
            <meshBasicMaterial color={PALETTE.hudNavy} />
          </mesh>
          <mesh position={[0, -0.02, -sz * (armLen / 2 - thick / 2)]}>
            <boxGeometry args={[thick + 0.09, height * 0.8, armLen + 0.09]} />
            <meshBasicMaterial color={PALETTE.hudNavy} />
          </mesh>

          {/* Bright yellow glowing L-bracket arms */}
          <mesh position={[-sx * (armLen / 2 - thick / 2), 0.02, 0]}>
            <boxGeometry args={[armLen, height, thick]} />
            <meshStandardMaterial
              color={PALETTE.hudYellow}
              emissive={PALETTE.hudYellow}
              emissiveIntensity={0.85}
              roughness={0.4}
            />
          </mesh>
          <mesh position={[0, 0.02, -sz * (armLen / 2 - thick / 2)]}>
            <boxGeometry args={[thick, height, armLen]} />
            <meshStandardMaterial
              color={PALETTE.hudYellow}
              emissive={PALETTE.hudYellow}
              emissiveIntensity={0.85}
              roughness={0.4}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}
