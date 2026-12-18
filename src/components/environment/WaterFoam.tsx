"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD_CONFIG, CHARACTER_ANCHORS } from "@/lib/constants";
import { createSeededRandom } from "@/lib/seededRandom";
import { useGameStore } from "@/store/gameStore";

interface SplashData {
  x: number;
  z: number;
  phase: number;
  speed: number;
  scale: number;
}

const SPLASH_COUNT = 26;
const DUMMY = new THREE.Object3D();

/**
 * Low-poly pixel-feel white surf crests and occasional splashes around
 * the central island seawall and both kaiju legs.
 */
export function WaterFoam() {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  const splashes = useMemo<SplashData[]>(() => {
    const rng = createSeededRandom(4404);
    const items: SplashData[] = [];
    const half = BOARD_CONFIG.islandBaseSize * 0.5 + 0.35;

    // Island shoreline splashes
    for (let i = 0; i < 14; i++) {
      const side = i % 4;
      const along = rng.range(-half + 0.4, half - 0.4);
      let x = along;
      let z = half;
      if (side === 0) {
        x = along;
        z = half + rng.range(0.05, 0.35);
      } else if (side === 1) {
        x = along;
        z = -half - rng.range(0.05, 0.35);
      } else if (side === 2) {
        x = -half - rng.range(0.05, 0.35);
        z = along;
      } else {
        x = half + rng.range(0.05, 0.35);
        z = along;
      }
      items.push({
        x,
        z,
        phase: rng.range(0, Math.PI * 2),
        speed: rng.range(2.2, 3.6),
        scale: rng.range(0.22, 0.42),
      });
    }

    // Monster surf splashes (6 around Gorax, 6 around Mekatron)
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rng.range(-0.2, 0.2);
      const r = rng.range(1.45, 2.05);
      items.push({
        x: CHARACTER_ANCHORS.goraxDesktop[0] + Math.cos(a) * r,
        z: CHARACTER_ANCHORS.goraxDesktop[2] + Math.sin(a) * r,
        phase: rng.range(0, Math.PI * 2),
        speed: rng.range(2.6, 4.0),
        scale: rng.range(0.28, 0.48),
      });
    }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2 + rng.range(-0.2, 0.2);
      const r = rng.range(1.45, 2.05);
      items.push({
        x: CHARACTER_ANCHORS.mekatronDesktop[0] + Math.cos(a) * r,
        z: CHARACTER_ANCHORS.mekatronDesktop[2] + Math.sin(a) * r,
        phase: rng.range(0, Math.PI * 2),
        speed: rng.range(2.6, 4.0),
        scale: rng.range(0.28, 0.48),
      });
    }

    return items;
  }, []);

  const waterY = -BOARD_CONFIG.islandHeight + 0.18;

  useFrame((state) => {
    if (!meshRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;
    const t = state.clock.elapsedTime;

    for (let i = 0; i < splashes.length; i++) {
      const s = splashes[i]!;
      const wave = Math.max(0, Math.sin(t * s.speed + s.phase));
      const pop = wave * wave;
      DUMMY.position.set(s.x, waterY + pop * 0.28, s.z);
      DUMMY.rotation.set(0, s.phase + t * 0.4, 0);
      DUMMY.scale.set(
        s.scale * (0.7 + pop * 0.65),
        s.scale * (0.25 + pop * 0.95),
        s.scale * (0.7 + pop * 0.65),
      );
      DUMMY.updateMatrix();
      meshRef.current.setMatrixAt(i, DUMMY.matrix);
    }
    meshRef.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={meshRef} args={[undefined, undefined, SPLASH_COUNT]}>
      <dodecahedronGeometry args={[0.5, 0]} />
      <meshBasicMaterial color="#EEF9FF" transparent opacity={0.85} />
    </instancedMesh>
  );
}
