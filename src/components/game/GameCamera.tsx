"use client";

import { useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { useGameStore } from "@/store/gameStore";

const BASE_TARGET = new THREE.Vector3(0, -0.1, -0.55);
const WORK_POS = new THREE.Vector3();
const WORK_TARGET = new THREE.Vector3();

export function GameCamera() {
  const { size } = useThree();
  const shakeRemaining = useRef(0);
  const shakeIntensity = useRef(0);
  const lastShakeId = useRef(0);
  const lastFov = useRef(38);
  const currentPos = useRef(new THREE.Vector3(0, 9.65, 14.1));
  const currentTarget = useRef(BASE_TARGET.clone());

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const store = useGameStore.getState();
    const isPaused = store.phase === "PAUSED";
    const t = state.clock.elapsedTime;
    const aspect = size.width / Math.max(1, size.height);

    // Sync responsive FOV safely inside render loop only when breakpoint changes
    const targetFov = aspect < 0.78 ? 48 : aspect < 1.25 ? 41 : 37;
    if (targetFov !== lastFov.current) {
      lastFov.current = targetFov;
      const persp = state.camera as THREE.PerspectiveCamera;
      persp.fov = targetFov;
      persp.near = 0.5;
      persp.far = 140;
      persp.updateProjectionMatrix();
    }

    // Detect new camera shake triggers without React re-renders
    if (store.cameraShake.id !== lastShakeId.current) {
      lastShakeId.current = store.cameraShake.id;
      shakeIntensity.current = store.cameraShake.intensity;
      shakeRemaining.current = 0.36;
    }

    // Compute responsive base camera position matching reference 16:9 composition:
    // ~10% HUD, ~12% sunset/harbor horizon, ~66% city island, ~12% ocean + bottom turn pill
    let baseX = 0;
    let baseY = 9.65;
    let baseZ = 14.15;
    let targetY = -0.05;
    let targetZ = -0.62;

    if (aspect < 0.78) {
      // Mobile portrait: pull back & elevate so all 9 cells have comfy touch margins
      baseY = 14.6;
      baseZ = 19.6;
      targetY = -0.45;
      targetZ = -0.35;
    } else if (aspect < 1.25) {
      // Tablet / square
      baseY = 10.9;
      baseZ = 15.0;
      targetY = -0.15;
      targetZ = -0.5;
    } else if (aspect > 2.0) {
      // Ultrawide
      baseY = 9.4;
      baseZ = 13.8;
    }

    // Subtle cinematic shift on Victory / Menu
    if (store.phase === "VICTORY" && store.winner) {
      baseX = store.winner === "X" ? -1.05 : 1.05;
      baseY -= 0.75;
      baseZ -= 1.05;
      targetZ = -0.45;
    } else if (
      store.phase === "MENU" ||
      store.phase === "DIFFICULTY_SELECTION"
    ) {
      baseX = Math.sin(t * 0.35) * 0.45;
      baseY += 0.25;
    }

    // Gentle idle float (frozen during pause and dev reference preview)
    const idleScale = isPaused || store.isPreviewMode ? 0 : 1;
    const idleX = Math.sin(t * 0.55) * 0.07 * idleScale;
    const idleY = Math.cos(t * 0.75) * 0.05 * idleScale;

    WORK_POS.set(baseX + idleX, baseY + idleY, baseZ);
    WORK_TARGET.set(baseX * 0.28, targetY, targetZ);

    const lerpSpeed = store.isPreviewMode ? 1 : 1 - Math.exp(-delta * 4.5);
    currentPos.current.lerp(WORK_POS, lerpSpeed);
    currentTarget.current.lerp(WORK_TARGET, lerpSpeed);

    // Camera impact shake decay
    let shakeX = 0;
    let shakeY = 0;
    if (shakeRemaining.current > 0 && !isPaused) {
      shakeRemaining.current = Math.max(0, shakeRemaining.current - delta);
      const decay = shakeRemaining.current / 0.36;
      const amp = shakeIntensity.current * decay * decay;
      shakeX = Math.sin(t * 78) * amp;
      shakeY = Math.cos(t * 92) * amp * 0.85;
    }

    state.camera.position.set(
      currentPos.current.x + shakeX,
      currentPos.current.y + shakeY,
      currentPos.current.z,
    );
    state.camera.lookAt(currentTarget.current);
  });

  return null;
}
