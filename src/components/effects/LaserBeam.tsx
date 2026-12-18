"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  CHARACTER_ANCHORS,
  getCellWorldPosition,
  PALETTE,
} from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

const UP = new THREE.Vector3(0, 1, 0);
const START_V = new THREE.Vector3();
const END_V = new THREE.Vector3();
const MID_V = new THREE.Vector3();
const DIR_V = new THREE.Vector3();
const QUAT = new THREE.Quaternion();
const DUMMY = new THREE.Object3D();

const CHARGE_COUNT = 12;

/**
 * Mekatron's cyan reactor charge particles followed by a thick twin-layered
 * arcade laser beam firing straight into the selected city district.
 */
export function LaserBeam() {
  const { size } = useThree();
  const beamGroupRef = useRef<THREE.Group>(null);
  const outerMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const coreMatRef = useRef<THREE.MeshBasicMaterial>(null);
  const chargeRef = useRef<THREE.InstancedMesh>(null);

  const elapsedRef = useRef(0);
  const activeTokenRef = useRef(-1);
  const targetIndexRef = useRef(0);

  const activeAttack = useGameStore((s) => s.activeAttack);

  const chargeSeeds = useMemo(
    () =>
      Array.from({ length: CHARGE_COUNT }, (_, i) => ({
        angleA: (i / CHARGE_COUNT) * Math.PI * 2,
        angleB: ((i * 1.7) % 1) * Math.PI - Math.PI / 2,
        radius: 1.35 + (i % 3) * 0.4,
      })),
    [],
  );

  useEffect(() => {
    if (
      activeAttack &&
      activeAttack.attacker === "O" &&
      activeAttack.moveToken !== activeTokenRef.current
    ) {
      activeTokenRef.current = activeAttack.moveToken;
      targetIndexRef.current = activeAttack.cellIndex;
      elapsedRef.current = 0;
    }
  }, [activeAttack]);

  useFrame((_, rawDelta) => {
    const store = useGameStore.getState();
    const isMekatronAttack =
      store.activeAttack?.attacker === "O" &&
      (store.phase === "ATTACK_ANIMATION" || store.phase === "DESTRUCTION");

    if (!beamGroupRef.current || !chargeRef.current) return;

    if (!isMekatronAttack) {
      beamGroupRef.current.visible = false;
      chargeRef.current.visible = false;
      return;
    }

    if (store.phase !== "PAUSED") {
      elapsedRef.current += Math.min(rawDelta, 0.05);
    }

    const t = elapsedRef.current;
    const isPortrait = size.width / Math.max(1, size.height) < 0.78;
    const anchor = isPortrait
      ? CHARACTER_ANCHORS.mekatronMobile
      : CHARACTER_ANCHORS.mekatronDesktop;
    const scale = isPortrait ? 0.8 : 1.08;

    // Mekatron chest reactor approximate world origin
    START_V.set(
      anchor[0] - 0.55 * scale,
      anchor[1] + 2.45 * scale,
      anchor[2] + 0.5 * scale,
    );

    const [tx, ty, tz] = getCellWorldPosition(targetIndexRef.current);
    END_V.set(tx, ty + 0.25, tz);

    // Phase 1 (0 - 0.38s): Converging cyan charge orbs spiraling into chest reactor
    if (t < 0.42) {
      chargeRef.current.visible = true;
      const p = THREE.MathUtils.clamp(t / 0.38, 0, 1);
      const rScale = 1 - p * 0.92;
      for (let i = 0; i < CHARGE_COUNT; i++) {
        const s = chargeSeeds[i]!;
        const a = s.angleA + t * 8.0;
        const r = s.radius * rScale;
        DUMMY.position.set(
          START_V.x + Math.cos(a) * r,
          START_V.y + Math.sin(s.angleB + t * 5) * r * 0.75,
          START_V.z + Math.sin(a) * r,
        );
        const orbScale = 0.09 + (1 - p) * 0.09;
        DUMMY.scale.setScalar(orbScale);
        DUMMY.updateMatrix();
        chargeRef.current.setMatrixAt(i, DUMMY.matrix);
      }
      chargeRef.current.instanceMatrix.needsUpdate = true;
    } else {
      chargeRef.current.visible = false;
    }

    // Phase 2 (0.37 - 0.80s): High-energy twin-layered laser beam
    if (t >= 0.37 && t <= 0.82) {
      beamGroupRef.current.visible = true;
      const extend = THREE.MathUtils.clamp((t - 0.37) / 0.16, 0.05, 1);
      const fade = 1 - THREE.MathUtils.clamp((t - 0.62) / 0.18, 0, 1);

      const curEnd = MID_V.copy(START_V).lerp(END_V, extend);
      DIR_V.subVectors(curEnd, START_V);
      const len = Math.max(0.1, DIR_V.length());

      beamGroupRef.current.position.copy(START_V).addScaledVector(DIR_V, 0.5);
      QUAT.setFromUnitVectors(UP, DIR_V.normalize());
      beamGroupRef.current.quaternion.copy(QUAT);

      const widthPulse = (0.85 + Math.sin(t * 75) * 0.15) * fade;
      beamGroupRef.current.scale.set(
        Math.max(0.05, widthPulse),
        len,
        Math.max(0.05, widthPulse),
      );

      if (outerMatRef.current) outerMatRef.current.opacity = fade * 0.78;
      if (coreMatRef.current) coreMatRef.current.opacity = fade;
    } else {
      beamGroupRef.current.visible = false;
    }
  });

  return (
    <>
      <instancedMesh
        ref={chargeRef}
        args={[undefined, undefined, CHARGE_COUNT]}
        visible={false}
      >
        <octahedronGeometry args={[1, 0]} />
        <meshBasicMaterial color={PALETTE.mekatronCyan} />
      </instancedMesh>

      <group ref={beamGroupRef} visible={false}>
        {/* Outer glowing cyan plasma beam */}
        <mesh>
          <cylinderGeometry args={[0.26, 0.34, 1, 8, 1, true]} />
          <meshBasicMaterial
            ref={outerMatRef}
            color={PALETTE.mekatronCyan}
            transparent
            opacity={0.78}
            side={THREE.DoubleSide}
          />
        </mesh>
        {/* Inner hot white-cyan core */}
        <mesh>
          <cylinderGeometry args={[0.11, 0.14, 1, 6, 1, true]} />
          <meshBasicMaterial
            ref={coreMatRef}
            color="#E8FFFF"
            transparent
            opacity={1}
          />
        </mesh>
      </group>
    </>
  );
}
