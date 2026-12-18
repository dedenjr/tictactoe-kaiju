"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import {
  createGoraxAttackTimeline,
  type GoraxRigRefs,
} from "@/components/characters/GoraxAnimations";
import { audioManager } from "@/lib/audioManager";
import { CHARACTER_ANCHORS, PALETTE } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";
import { useGameStore } from "@/store/gameStore";

const BASE_ROT_Y = 0.72;

/**
 * Articulated low-poly PS1-style 3D model of GORAX (Player 1 — X).
 * Hulking faceted purple kaiju beast with curved ivory horns, glowing magenta dorsal
 * & shoulder crystals, roaring fanged jaw, and massive clawed forearms emerging from the sea.
 */
export function Gorax() {
  const { size } = useThree();
  const textures = useMemo(() => getProceduralTextures(), []);

  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const jawRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const crystalMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastAttackTokenRef = useRef<number>(-1);

  const activeAttack = useGameStore((s) => s.activeAttack);
  const phase = useGameStore((s) => s.phase);
  const matchId = useGameStore((s) => s.matchId);
  const triggerAttackImpact = useGameStore((s) => s.triggerAttackImpact);
  const completeAttack = useGameStore((s) => s.completeAttack);

  const isPortrait = size.width / Math.max(1, size.height) < 0.78;
  const anchor = isPortrait
    ? CHARACTER_ANCHORS.goraxMobile
    : CHARACTER_ANCHORS.goraxDesktop;
  const charScale = isPortrait ? 0.8 : 1.08;

  // Trigger Gorax GSAP attack sequence cleanly once per moveToken
  useEffect(() => {
    if (
      !activeAttack ||
      activeAttack.attacker !== "X" ||
      activeAttack.moveToken === lastAttackTokenRef.current
    ) {
      return;
    }
    lastAttackTokenRef.current = activeAttack.moveToken;

    activeTimelineRef.current?.kill();
    audioManager.playGoraxRoar();

    const rig: GoraxRigRefs = {
      root: rootRef.current,
      torso: torsoRef.current,
      head: headRef.current,
      jaw: jawRef.current,
      leftShoulder: leftShoulderRef.current,
      leftForearm: leftForearmRef.current,
      rightShoulder: rightShoulderRef.current,
      rightForearm: rightForearmRef.current,
      crystalMaterial: crystalMatRef.current,
    };

    const capturedToken = activeAttack.moveToken;
    const tl = createGoraxAttackTimeline(
      rig,
      activeAttack.cellIndex,
      BASE_ROT_Y,
      () => {
        audioManager.playClawSlash();
        audioManager.playDestruction();
        triggerAttackImpact(capturedToken);
      },
      () => {
        activeTimelineRef.current = null;
        completeAttack(capturedToken);
      },
    );
    activeTimelineRef.current = tl;
  }, [activeAttack, triggerAttackImpact, completeAttack]);

  // Pause/resume active GSAP timeline cleanly
  useEffect(() => {
    if (!activeTimelineRef.current) return;
    if (phase === "PAUSED") {
      activeTimelineRef.current.pause();
    } else if (phase === "ATTACK_ANIMATION" || phase === "DESTRUCTION") {
      activeTimelineRef.current.resume();
    }
  }, [phase]);

  // Kill pending animation on match restart or menu return
  useEffect(() => {
    activeTimelineRef.current?.kill();
    activeTimelineRef.current = null;
  }, [matchId]);

  // Procedural breathing, crystal pulse, victory roar, and defeat slump
  useFrame((state, rawDelta) => {
    const store = useGameStore.getState();
    if (store.phase === "PAUSED") return;

    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isAttacking =
      store.activeAttack?.attacker === "X" &&
      (store.phase === "ATTACK_ANIMATION" || store.phase === "DESTRUCTION");

    if (rootRef.current) {
      const bob = store.isPreviewMode ? 0 : Math.sin(t * 1.9) * 0.08;
      rootRef.current.position.y = anchor[1] + bob;
    }

    if (isAttacking) return;

    const lerp = 1 - Math.exp(-delta * 6);
    const isVictory = store.phase === "VICTORY" && store.winner === "X";
    const isDefeat =
      (store.phase === "VICTORY" && store.winner === "O") ||
      store.phase === "DRAW";
    const isActiveTurn =
      store.phase === "PLAYER_TURN" && store.currentPlayer === "X";

    if (torsoRef.current) {
      const targetRotX = isVictory
        ? -0.26 + Math.sin(t * 6) * 0.08
        : isDefeat
          ? 0.36
          : 0.08 + Math.sin(t * 2.1) * 0.035;
      const targetRotY = isVictory ? Math.sin(t * 4) * 0.14 : 0;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetRotX,
        lerp,
      );
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        targetRotY,
        lerp,
      );
      torsoRef.current.rotation.z = THREE.MathUtils.lerp(
        torsoRef.current.rotation.z,
        0,
        lerp,
      );
    }

    if (headRef.current) {
      const targetHeadX = isVictory
        ? -0.35
        : isDefeat
          ? 0.42
          : Math.sin(t * 1.5) * 0.05;
      const targetHeadY = isVictory
        ? Math.sin(t * 5) * 0.18
        : Math.sin(t * 0.9) * 0.08;
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        targetHeadX,
        lerp,
      );
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        targetHeadY,
        lerp,
      );
    }

    if (jawRef.current) {
      const targetJaw = isVictory
        ? 0.62 + Math.sin(t * 12) * 0.08
        : isDefeat
          ? 0.08
          : 0.24 + Math.sin(t * 2.1) * 0.05;
      jawRef.current.rotation.x = THREE.MathUtils.lerp(
        jawRef.current.rotation.x,
        targetJaw,
        lerp,
      );
    }

    if (leftShoulderRef.current && rightShoulderRef.current) {
      const lRotX = isVictory
        ? -1.45 + Math.sin(t * 7) * 0.18
        : isDefeat
          ? 0.22
          : -0.18 + Math.sin(t * 2.1 + 0.4) * 0.06;
      const rRotX = isVictory
        ? -1.45 + Math.cos(t * 7) * 0.18
        : isDefeat
          ? 0.22
          : -0.26 + Math.sin(t * 2.1) * 0.06;

      leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(
        leftShoulderRef.current.rotation.x,
        lRotX,
        lerp,
      );
      leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
        leftShoulderRef.current.rotation.z,
        isVictory ? 0.55 : 0.24,
        lerp,
      );

      rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(
        rightShoulderRef.current.rotation.x,
        rRotX,
        lerp,
      );
      rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
        rightShoulderRef.current.rotation.z,
        isVictory ? -0.55 : -0.22,
        lerp,
      );
    }

    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftForearmRef.current.rotation.x,
        isVictory ? -0.45 : -0.62,
        lerp,
      );
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        isVictory ? -0.45 : -0.68,
        lerp,
      );
    }

    if (crystalMatRef.current) {
      const targetEmissive = isVictory
        ? 2.4 + Math.sin(t * 9) * 0.6
        : isDefeat
          ? 0.35
          : isActiveTurn
            ? 1.55 + Math.sin(t * 4.5) * 0.35
            : 1.05 + Math.sin(t * 2.4) * 0.2;
      crystalMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        crystalMatRef.current.emissiveIntensity,
        targetEmissive,
        lerp,
      );
    }
  });

  // Reusable claw renderer
  const renderClawedHand = (mirror: 1 | -1) => (
    <group position={[0, -0.78, 0.14]}>
      {/* Thick clawed palm */}
      <mesh castShadow>
        <dodecahedronGeometry args={[0.38, 0]} />
        <meshStandardMaterial
          map={textures.goraxSkin}
          color={PALETTE.goraxPurple}
          roughness={0.86}
          flatShading
        />
      </mesh>
      {/* 4 sharp curved ivory claws */}
      {[-0.2, -0.06, 0.08, 0.21].map((offset, idx) => (
        <mesh
          key={idx}
          position={[offset * mirror, -0.24, 0.24 - Math.abs(offset) * 0.3]}
          rotation={[0.95, 0, -offset * 0.45 * mirror]}
          castShadow
        >
          <coneGeometry args={[0.085, 0.42, 5]} />
          <meshStandardMaterial
            color={PALETTE.goraxHorn}
            roughness={0.7}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );

  // Curved multi-segment ivory horn
  const renderHorn = (side: 1 | -1) => (
    <group
      position={[side * 0.42, 0.44, -0.08]}
      rotation={[-0.18, side * 0.22, -side * 0.52]}
    >
      {/* Segment 1 (thick horn base) */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <cylinderGeometry args={[0.13, 0.19, 0.48, 6]} />
        <meshStandardMaterial
          color={PALETTE.goraxHornDark}
          roughness={0.78}
          flatShading
        />
      </mesh>
      {/* Segment 2 (curving up & outward) */}
      <group position={[0, 0.44, 0]} rotation={[0.34, 0, -side * 0.36]}>
        <mesh position={[0, 0.24, 0]} castShadow>
          <cylinderGeometry args={[0.085, 0.13, 0.5, 6]} />
          <meshStandardMaterial
            color={PALETTE.goraxHorn}
            roughness={0.74}
            flatShading
          />
        </mesh>
        {/* Segment 3 (sharp curved horn tip sweeping forward) */}
        <group position={[0, 0.48, 0]} rotation={[0.42, 0, -side * 0.28]}>
          <mesh position={[0, 0.22, 0]} castShadow>
            <coneGeometry args={[0.085, 0.48, 6]} />
            <meshStandardMaterial
              color="#FFF6DF"
              roughness={0.68}
              flatShading
            />
          </mesh>
        </group>
      </group>
    </group>
  );

  return (
    <group
      ref={rootRef}
      position={[anchor[0], anchor[1], anchor[2]]}
      rotation={[0, BASE_ROT_Y, 0]}
      scale={charScale}
    >
      {/* Partially submerged legs extending beneath ocean surface */}
      <mesh position={[-0.68, 0.25, 0.1]} rotation={[0.08, 0, 0.1]} castShadow>
        <cylinderGeometry args={[0.56, 0.66, 1.35, 6]} />
        <meshStandardMaterial
          color={PALETTE.goraxDarkPurple}
          roughness={0.9}
          flatShading
        />
      </mesh>
      <mesh position={[0.68, 0.25, 0.1]} rotation={[0.08, 0, -0.1]} castShadow>
        <cylinderGeometry args={[0.56, 0.66, 1.35, 6]} />
        <meshStandardMaterial
          color={PALETTE.goraxDarkPurple}
          roughness={0.9}
          flatShading
        />
      </mesh>

      {/* Pelvis / waist */}
      <mesh position={[0, 0.9, 0.05]} castShadow>
        <dodecahedronGeometry args={[0.92, 0]} />
        <meshStandardMaterial
          color={PALETTE.goraxDarkPurple}
          roughness={0.9}
          flatShading
        />
      </mesh>

      {/* Articulated Upper Torso */}
      <group ref={torsoRef} position={[0, 1.45, 0]}>
        {/* Main hulking muscular chest mass */}
        <mesh position={[0, 0.85, 0.05]} scale={[1.34, 1.1, 0.96]} castShadow>
          <icosahedronGeometry args={[1.18, 1]} />
          <meshStandardMaterial
            map={textures.goraxSkin}
            color="#7E3AB5"
            roughness={0.82}
            flatShading
          />
        </mesh>

        {/* Sculpted angular muscular pectoral armor slabs */}
        <mesh
          position={[-0.52, 0.94, 0.78]}
          rotation={[0.16, -0.26, 0.06]}
          castShadow
        >
          <boxGeometry args={[0.92, 0.68, 0.44]} />
          <meshStandardMaterial
            color="#A45CD8"
            roughness={0.78}
            flatShading
          />
        </mesh>
        <mesh
          position={[0.52, 0.94, 0.78]}
          rotation={[0.16, 0.26, -0.06]}
          castShadow
        >
          <boxGeometry args={[0.92, 0.68, 0.44]} />
          <meshStandardMaterial
            color="#A45CD8"
            roughness={0.78}
            flatShading
          />
        </mesh>

        {/* Segmented muscular abdominal plates */}
        <mesh position={[0, 0.32, 0.78]} castShadow>
          <boxGeometry args={[1.08, 0.46, 0.36]} />
          <meshStandardMaterial
            color="#5C2588"
            roughness={0.84}
            flatShading
          />
        </mesh>

        {/* Massive hunched upper-back trapezius ridge */}
        <mesh position={[0, 1.52, -0.32]} scale={[1.32, 0.82, 0.95]} castShadow>
          <dodecahedronGeometry args={[1.05, 0]} />
          <meshStandardMaterial
            color="#4C1E74"
            roughness={0.84}
            flatShading
          />
        </mesh>

        {/* Chunky Faceted Glowing Magenta Crystal Clusters sprouting from shoulders & back */}
        <group position={[0, 1.66, -0.35]}>
          {[
            { pos: [-1.02, 0.46, 0.02], rot: [-0.15, 0.25, 0.62], r: 0.38, h: 1.38 },
            { pos: [-0.62, 0.68, -0.18], rot: [-0.24, 0.1, 0.34], r: 0.42, h: 1.56 },
            { pos: [-0.12, 0.62, -0.3], rot: [-0.28, 0, 0.08], r: 0.34, h: 1.28 },
            { pos: [0.46, 0.56, -0.2], rot: [-0.22, -0.1, -0.32], r: 0.36, h: 1.32 },
            { pos: [-1.32, 0.16, 0.24], rot: [-0.08, 0.3, 0.88], r: 0.3, h: 0.98 },
            { pos: [1.05, 0.24, 0.22], rot: [-0.1, -0.22, -0.72], r: 0.3, h: 1.02 },
          ].map((c, idx) => (
            <mesh
              key={idx}
              position={c.pos as [number, number, number]}
              rotation={c.rot as [number, number, number]}
              castShadow
            >
              <coneGeometry args={[c.r, c.h, 5]} />
              <meshStandardMaterial
                ref={idx === 0 ? crystalMatRef : undefined}
                color="#FF55BD"
                emissive={PALETTE.goraxCrystal}
                emissiveIntensity={1.55}
                roughness={0.25}
                metalness={0.14}
                flatShading
              />
            </mesh>
          ))}
        </group>

        {/* Neck & Aggressive Horned Kaiju Head */}
        <group ref={headRef} position={[0, 1.88, 0.58]}>
          {/* Thick neck */}
          <mesh position={[0, -0.14, -0.22]} rotation={[0.4, 0, 0]}>
            <cylinderGeometry args={[0.48, 0.62, 0.56, 6]} />
            <meshStandardMaterial
              color={PALETTE.goraxDarkPurple}
              roughness={0.9}
              flatShading
            />
          </mesh>

          {/* Cranium & heavy angry brow ridge */}
          <mesh position={[0, 0.24, 0.1]} scale={[1.05, 0.92, 1.15]} castShadow>
            <dodecahedronGeometry args={[0.62, 0]} />
            <meshStandardMaterial
              map={textures.goraxSkin}
              color={PALETTE.goraxPurple}
              roughness={0.85}
              flatShading
            />
          </mesh>

          {/* Heavy furrowed brow */}
          <mesh position={[0, 0.42, 0.52]} rotation={[0.15, 0, 0]} castShadow>
            <boxGeometry args={[0.88, 0.22, 0.36]} />
            <meshStandardMaterial
              color={PALETTE.goraxDarkPurple}
              roughness={0.88}
              flatShading
            />
          </mesh>

          {/* Snout / upper maxilla */}
          <mesh position={[0, 0.14, 0.64]} castShadow>
            <boxGeometry args={[0.68, 0.3, 0.52]} />
            <meshStandardMaterial
              color={PALETTE.goraxPurple}
              roughness={0.86}
              flatShading
            />
          </mesh>

          {/* Glowing Fierce Magenta Eyes */}
          <mesh position={[-0.26, 0.31, 0.72]} rotation={[0, -0.18, -0.25]}>
            <boxGeometry args={[0.22, 0.1, 0.1]} />
            <meshBasicMaterial color="#FF45C6" />
          </mesh>
          <mesh position={[0.26, 0.31, 0.72]} rotation={[0, 0.18, 0.25]}>
            <boxGeometry args={[0.22, 0.1, 0.1]} />
            <meshBasicMaterial color="#FF45C6" />
          </mesh>

          {/* Upper sharp white fangs */}
          {[-0.22, -0.08, 0.08, 0.22].map((fx, i) => (
            <mesh key={i} position={[fx, -0.03, 0.84]} rotation={[Math.PI, 0, 0]}>
              <coneGeometry args={[0.055, 0.16, 4]} />
              <meshStandardMaterial color="#FFFFFF" roughness={0.5} flatShading />
            </mesh>
          ))}

          {/* Articulated Lower Jaw with roaring crimson interior & bottom teeth */}
          <group ref={jawRef} position={[0, -0.02, 0.32]} rotation={[0.24, 0, 0]}>
            <mesh position={[0, -0.14, 0.28]} castShadow>
              <boxGeometry args={[0.62, 0.22, 0.58]} />
              <meshStandardMaterial
                color={PALETTE.goraxDarkPurple}
                roughness={0.88}
                flatShading
              />
            </mesh>
            {/* Crimson roaring inner mouth */}
            <mesh position={[0, -0.02, 0.24]}>
              <boxGeometry args={[0.46, 0.1, 0.44]} />
              <meshBasicMaterial color="#A8143B" />
            </mesh>
            {/* Bottom sharp white fangs */}
            {[-0.2, -0.07, 0.07, 0.2].map((fx, i) => (
              <mesh key={i} position={[fx, 0.03, 0.5]}>
                <coneGeometry args={[0.05, 0.14, 4]} />
                <meshStandardMaterial
                  color="#FFFFFF"
                  roughness={0.5}
                  flatShading
                />
              </mesh>
            ))}
          </group>

          {/* Iconic Twin Curved Ivory Horns */}
          {renderHorn(-1)}
          {renderHorn(1)}
        </group>

        {/* Left Arm (outer arm) */}
        <group
          ref={leftShoulderRef}
          position={[-1.48, 1.25, 0.12]}
          rotation={[-0.18, -0.15, 0.24]}
        >
          {/* Armored chunky deltoid */}
          <mesh castShadow>
            <icosahedronGeometry args={[0.66, 0]} />
            <meshStandardMaterial
              map={textures.goraxSkin}
              color={PALETTE.goraxPurple}
              roughness={0.85}
              flatShading
            />
          </mesh>
          {/* Upper arm */}
          <mesh position={[-0.12, -0.58, 0.05]} castShadow>
            <cylinderGeometry args={[0.44, 0.38, 1.05, 6]} />
            <meshStandardMaterial
              color={PALETTE.goraxDarkPurple}
              roughness={0.88}
              flatShading
            />
          </mesh>
          {/* Forearm & massive clawed hand */}
          <group
            ref={leftForearmRef}
            position={[-0.16, -1.05, 0.08]}
            rotation={[-0.62, 0, -0.15]}
          >
            <mesh position={[0, -0.4, 0.08]} castShadow>
              <cylinderGeometry args={[0.46, 0.36, 0.96, 6]} />
              <meshStandardMaterial
                map={textures.goraxSkin}
                color={PALETTE.goraxPurpleHighlight}
                roughness={0.84}
                flatShading
              />
            </mesh>
            {renderClawedHand(-1)}
          </group>
        </group>

        {/* Right Arm (city-facing claw arm) */}
        <group
          ref={rightShoulderRef}
          position={[1.48, 1.25, 0.18]}
          rotation={[-0.26, 0.12, -0.22]}
        >
          {/* Armored chunky deltoid */}
          <mesh castShadow>
            <icosahedronGeometry args={[0.68, 0]} />
            <meshStandardMaterial
              map={textures.goraxSkin}
              color={PALETTE.goraxPurple}
              roughness={0.85}
              flatShading
            />
          </mesh>
          {/* Shoulder magenta crystal spike */}
          <mesh position={[0.25, 0.56, -0.12]} rotation={[-0.2, 0, -0.5]} castShadow>
            <coneGeometry args={[0.24, 0.85, 5]} />
            <meshStandardMaterial
              color="#FF47B3"
              emissive={PALETTE.goraxCrystal}
              emissiveIntensity={1.45}
              roughness={0.3}
              flatShading
            />
          </mesh>
          {/* Upper arm */}
          <mesh position={[0.12, -0.58, 0.06]} castShadow>
            <cylinderGeometry args={[0.45, 0.38, 1.05, 6]} />
            <meshStandardMaterial
              color={PALETTE.goraxDarkPurple}
              roughness={0.88}
              flatShading
            />
          </mesh>
          {/* Forearm & massive clawed hand */}
          <group
            ref={rightForearmRef}
            position={[0.16, -1.05, 0.1]}
            rotation={[-0.68, 0, 0.12]}
          >
            <mesh position={[0, -0.4, 0.08]} castShadow>
              <cylinderGeometry args={[0.48, 0.38, 0.96, 6]} />
              <meshStandardMaterial
                map={textures.goraxSkin}
                color={PALETTE.goraxPurpleHighlight}
                roughness={0.84}
                flatShading
              />
            </mesh>
            {renderClawedHand(1)}
          </group>
        </group>
      </group>
    </group>
  );
}
