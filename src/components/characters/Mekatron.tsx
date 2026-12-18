"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import {
  createMekatronAttackTimeline,
  type MekatronRigRefs,
} from "@/components/characters/MekatronAnimations";
import { audioManager } from "@/lib/audioManager";
import { CHARACTER_ANCHORS, PALETTE } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";
import { useGameStore } from "@/store/gameStore";

const BASE_ROT_Y = -0.72;

/**
 * Articulated low-poly PS1-style 3D model of MEKATRON (Player 2 / CPU — O).
 * Heavy retro combat mecha with white beveled armor plating, dark navy servo joints,
 * crimson vents, glowing cyan horizontal visor, and luminous circular chest reactor.
 */
export function Mekatron() {
  const { size } = useThree();
  const textures = useMemo(() => getProceduralTextures(), []);

  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftShoulderRef = useRef<THREE.Group>(null);
  const leftForearmRef = useRef<THREE.Group>(null);
  const rightShoulderRef = useRef<THREE.Group>(null);
  const rightForearmRef = useRef<THREE.Group>(null);
  const reactorMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const visorMatRef = useRef<THREE.MeshStandardMaterial>(null);

  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const lastAttackTokenRef = useRef<number>(-1);

  const activeAttack = useGameStore((s) => s.activeAttack);
  const phase = useGameStore((s) => s.phase);
  const matchId = useGameStore((s) => s.matchId);
  const triggerAttackImpact = useGameStore((s) => s.triggerAttackImpact);
  const completeAttack = useGameStore((s) => s.completeAttack);

  const isPortrait = size.width / Math.max(1, size.height) < 0.78;
  const anchor = isPortrait
    ? CHARACTER_ANCHORS.mekatronMobile
    : CHARACTER_ANCHORS.mekatronDesktop;
  const charScale = isPortrait ? 0.8 : 1.08;

  // Trigger Mekatron GSAP attack sequence cleanly once per moveToken
  useEffect(() => {
    if (
      !activeAttack ||
      activeAttack.attacker !== "O" ||
      activeAttack.moveToken === lastAttackTokenRef.current
    ) {
      return;
    }
    lastAttackTokenRef.current = activeAttack.moveToken;

    activeTimelineRef.current?.kill();
    audioManager.playMekatronServo();
    audioManager.playEnergyCharge();

    const rig: MekatronRigRefs = {
      root: rootRef.current,
      torso: torsoRef.current,
      head: headRef.current,
      leftShoulder: leftShoulderRef.current,
      leftForearm: leftForearmRef.current,
      rightShoulder: rightShoulderRef.current,
      rightForearm: rightForearmRef.current,
      reactorMaterial: reactorMatRef.current,
      visorMaterial: visorMatRef.current,
    };

    const capturedToken = activeAttack.moveToken;
    const tl = createMekatronAttackTimeline(
      rig,
      activeAttack.cellIndex,
      BASE_ROT_Y,
      () => {
        audioManager.playLaserFire();
      },
      () => {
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

  // Pause / resume active timeline
  useEffect(() => {
    if (!activeTimelineRef.current) return;
    if (phase === "PAUSED") {
      activeTimelineRef.current.pause();
    } else if (phase === "ATTACK_ANIMATION" || phase === "DESTRUCTION") {
      activeTimelineRef.current.resume();
    }
  }, [phase]);

  // Clean up pending attack animation on match reset
  useEffect(() => {
    activeTimelineRef.current?.kill();
    activeTimelineRef.current = null;
  }, [matchId]);

  // Mechanical idle servos, reactor hum, victory salute, and defeat power-down
  useFrame((state, rawDelta) => {
    const store = useGameStore.getState();
    if (store.phase === "PAUSED") return;

    const delta = Math.min(rawDelta, 0.05);
    const t = state.clock.elapsedTime;
    const isAttacking =
      store.activeAttack?.attacker === "O" &&
      (store.phase === "ATTACK_ANIMATION" || store.phase === "DESTRUCTION");

    if (rootRef.current) {
      const bob = store.isPreviewMode ? 0 : Math.sin(t * 1.7 + 1.2) * 0.06;
      rootRef.current.position.y = anchor[1] + bob;
    }

    if (isAttacking) return;

    const lerp = 1 - Math.exp(-delta * 6);
    const isVictory = store.phase === "VICTORY" && store.winner === "O";
    const isDefeat =
      (store.phase === "VICTORY" && store.winner === "X") ||
      store.phase === "DRAW";
    const isActiveTurn =
      (store.phase === "PLAYER_TURN" || store.phase === "AI_THINKING") &&
      store.currentPlayer === "O";

    if (torsoRef.current) {
      const targetX = isVictory
        ? -0.14
        : isDefeat
          ? 0.34
          : 0.04 + Math.sin(t * 1.6) * 0.02;
      torsoRef.current.rotation.x = THREE.MathUtils.lerp(
        torsoRef.current.rotation.x,
        targetX,
        lerp,
      );
      torsoRef.current.rotation.y = THREE.MathUtils.lerp(
        torsoRef.current.rotation.y,
        isVictory ? Math.sin(t * 3) * 0.1 : 0,
        lerp,
      );
    }

    if (headRef.current) {
      // Crisp stepped servo micro-scan when idle
      const scan = Math.sin(t * 1.1) > 0.6 ? 0.14 : Math.sin(t * 1.1) < -0.6 ? -0.14 : 0;
      headRef.current.rotation.y = THREE.MathUtils.lerp(
        headRef.current.rotation.y,
        isDefeat ? 0 : scan,
        lerp,
      );
      headRef.current.rotation.x = THREE.MathUtils.lerp(
        headRef.current.rotation.x,
        isDefeat ? 0.46 : isVictory ? -0.16 : 0,
        lerp,
      );
    }

    if (leftShoulderRef.current && rightShoulderRef.current) {
      leftShoulderRef.current.rotation.x = THREE.MathUtils.lerp(
        leftShoulderRef.current.rotation.x,
        isVictory ? -1.55 + Math.sin(t * 6) * 0.12 : isDefeat ? 0.25 : -0.22,
        lerp,
      );
      leftShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
        leftShoulderRef.current.rotation.z,
        isVictory ? 0.32 : 0.2,
        lerp,
      );

      rightShoulderRef.current.rotation.x = THREE.MathUtils.lerp(
        rightShoulderRef.current.rotation.x,
        isVictory ? -0.42 : isDefeat ? 0.25 : -0.18,
        lerp,
      );
      rightShoulderRef.current.rotation.z = THREE.MathUtils.lerp(
        rightShoulderRef.current.rotation.z,
        isVictory ? -0.35 : -0.22,
        lerp,
      );
    }

    if (leftForearmRef.current && rightForearmRef.current) {
      leftForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        leftForearmRef.current.rotation.x,
        isVictory ? -0.3 : -0.74,
        lerp,
      );
      rightForearmRef.current.rotation.x = THREE.MathUtils.lerp(
        rightForearmRef.current.rotation.x,
        isVictory ? -0.8 : -0.68,
        lerp,
      );
    }

    if (reactorMatRef.current && visorMatRef.current) {
      const flicker = isDefeat ? (Math.sin(t * 22) > 0.7 ? 0.35 : 0.12) : 1;
      const targetReactor = isVictory
        ? 2.8 + Math.sin(t * 8) * 0.5
        : isDefeat
          ? flicker
          : isActiveTurn
            ? 2.0 + Math.sin(t * 5) * 0.35
            : 1.55 + Math.sin(t * 2.5) * 0.18;

      reactorMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        reactorMatRef.current.emissiveIntensity,
        targetReactor,
        lerp,
      );
      visorMatRef.current.emissiveIntensity = THREE.MathUtils.lerp(
        visorMatRef.current.emissiveIntensity,
        isDefeat ? flicker * 0.8 : targetReactor * 0.88,
        lerp,
      );
    }
  });

  const renderMechaFist = (mirror: 1 | -1) => (
    <group position={[0, -0.72, 0.08]}>
      {/* Dark navy wrist cuff */}
      <mesh position={[0, 0.16, 0]}>
        <cylinderGeometry args={[0.26, 0.26, 0.18, 6]} />
        <meshStandardMaterial
          color={PALETTE.mekatronNavy}
          roughness={0.78}
          metalness={0.25}
          flatShading
        />
      </mesh>
      {/* Heavy armored mechanical fist block */}
      <mesh position={[0, -0.1, 0.04]} castShadow>
        <boxGeometry args={[0.56, 0.52, 0.56]} />
        <meshStandardMaterial
          color={PALETTE.mekatronNavy}
          roughness={0.74}
          metalness={0.28}
          flatShading
        />
      </mesh>
      {/* White knuckle armor plate */}
      <mesh position={[0, -0.08, 0.3]} castShadow>
        <boxGeometry args={[0.5, 0.38, 0.14]} />
        <meshStandardMaterial
          map={textures.mekatronArmor}
          color={PALETTE.mekatronWhite}
          roughness={0.72}
          flatShading
        />
      </mesh>
      {/* Armored mechanical thumb */}
      <mesh position={[-0.3 * mirror, -0.08, 0.18]} rotation={[0.2, 0, 0.3 * mirror]}>
        <boxGeometry args={[0.18, 0.26, 0.24]} />
        <meshStandardMaterial
          color={PALETTE.mekatronGrey}
          roughness={0.75}
          flatShading
        />
      </mesh>
    </group>
  );

  return (
    <group
      ref={rootRef}
      position={[anchor[0], anchor[1], anchor[2]]}
      rotation={[0, BASE_ROT_Y, 0]}
      scale={charScale}
    >
      {/* Submerged Heavy Armored Legs */}
      {[-0.66, 0.66].map((lx, idx) => (
        <group key={idx} position={[lx, 0.42, 0.05]}>
          {/* Upper white thigh armor */}
          <mesh position={[0, 0.18, 0]} castShadow>
            <boxGeometry args={[0.74, 0.92, 0.78]} />
            <meshStandardMaterial
              map={textures.mekatronArmor}
              color={PALETTE.mekatronWhite}
              roughness={0.74}
              flatShading
            />
          </mesh>
          {/* Dark navy knee joint */}
          <mesh position={[0, -0.34, 0.05]}>
            <boxGeometry args={[0.64, 0.32, 0.68]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.78}
              metalness={0.25}
              flatShading
            />
          </mesh>
          {/* Red knee trim accent */}
          <mesh position={[0, -0.32, 0.4]}>
            <boxGeometry args={[0.38, 0.14, 0.08]} />
            <meshStandardMaterial
              color={PALETTE.mekatronRed}
              roughness={0.65}
              flatShading
            />
          </mesh>
        </group>
      ))}

      {/* Armored Pelvic Skirt & Waist Block */}
      <mesh position={[0, 1.02, 0.04]} castShadow>
        <boxGeometry args={[1.68, 0.46, 1.06]} />
        <meshStandardMaterial
          color={PALETTE.mekatronNavy}
          roughness={0.78}
          metalness={0.22}
          flatShading
        />
      </mesh>
      {/* Front white skirt armor plate */}
      <mesh position={[0, 0.98, 0.56]} castShadow>
        <boxGeometry args={[0.72, 0.54, 0.22]} />
        <meshStandardMaterial
          map={textures.mekatronArmor}
          color={PALETTE.mekatronWhite}
          roughness={0.72}
          flatShading
        />
      </mesh>

      {/* Articulated Upper Mecha Torso */}
      <group ref={torsoRef} position={[0, 1.38, 0]}>
        {/* Dark mechanical abdominal spine */}
        <mesh position={[0, 0.22, 0]}>
          <boxGeometry args={[1.24, 0.56, 0.92]} />
          <meshStandardMaterial
            color={PALETTE.mekatronNavy}
            roughness={0.78}
            metalness={0.26}
            flatShading
          />
        </mesh>

        {/* Broad Angular White Chest Chassis */}
        <mesh position={[0, 1.08, 0.04]} castShadow>
          <boxGeometry args={[2.16, 1.38, 1.28]} />
          <meshStandardMaterial
            map={textures.mekatronArmor}
            color={PALETTE.mekatronWhite}
            roughness={0.7}
            flatShading
          />
        </mesh>

        {/* Sloped upper pectoral armor bezel */}
        <mesh position={[0, 1.66, 0.22]} rotation={[0.25, 0, 0]} castShadow>
          <boxGeometry args={[1.92, 0.34, 1.06]} />
          <meshStandardMaterial
            color={PALETTE.mekatronArmorMid}
            roughness={0.72}
            flatShading
          />
        </mesh>

        {/* Side chest dark navy cooling vents + red accent slits */}
        {[-0.86, 0.86].map((vx, i) => (
          <group key={i} position={[vx, 1.15, 0.68]}>
            <mesh>
              <boxGeometry args={[0.32, 0.58, 0.14]} />
              <meshStandardMaterial
                color={PALETTE.mekatronNavy}
                roughness={0.8}
                flatShading
              />
            </mesh>
            <mesh position={[0, 0.16, 0.08]}>
              <boxGeometry args={[0.22, 0.1, 0.04]} />
              <meshStandardMaterial color={PALETTE.mekatronRed} roughness={0.6} />
            </mesh>
          </group>
        ))}

        {/* Iconic Circular Glowing Cyan Chest Reactor */}
        <group position={[0, 1.06, 0.68]}>
          {/* Outer dark navy armored housing ring */}
          <mesh rotation={[Math.PI / 2, 0, 0]} castShadow>
            <cylinderGeometry args={[0.56, 0.6, 0.16, 12]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.74}
              metalness={0.3}
              flatShading
            />
          </mesh>
          {/* Glowing electric cyan energy disc */}
          <mesh position={[0, 0, 0.08]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.42, 0.42, 0.06, 12]} />
            <meshStandardMaterial
              ref={reactorMatRef}
              color="#7DF7FF"
              emissive={PALETTE.mekatronCyan}
              emissiveIntensity={1.9}
              roughness={0.2}
              flatShading
            />
          </mesh>
          {/* Bright hot-white reactor core center */}
          <mesh position={[0, 0, 0.12]} rotation={[Math.PI / 2, 0, 0]}>
            <cylinderGeometry args={[0.2, 0.2, 0.03, 10]} />
            <meshBasicMaterial color="#E6FFFF" />
          </mesh>
        </group>

        {/* Back Twin Thruster Backpack */}
        <mesh position={[0, 1.15, -0.74]} castShadow>
          <boxGeometry args={[1.45, 1.05, 0.46]} />
          <meshStandardMaterial
            color={PALETTE.mekatronNavy}
            roughness={0.78}
            metalness={0.26}
            flatShading
          />
        </mesh>

        {/* Articulated Neck & Angular Retro Mecha Helmet */}
        <group ref={headRef} position={[0, 1.98, 0.08]}>
          {/* Dark navy ribbed neck */}
          <mesh position={[0, -0.1, 0]}>
            <cylinderGeometry args={[0.32, 0.38, 0.32, 8]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.78}
              flatShading
            />
          </mesh>

          {/* Main white angular helmet */}
          <mesh position={[0, 0.34, 0.02]} castShadow>
            <boxGeometry args={[0.98, 0.78, 0.96]} />
            <meshStandardMaterial
              map={textures.mekatronArmor}
              color={PALETTE.mekatronWhite}
              roughness={0.7}
              flatShading
            />
          </mesh>

          {/* Beveled helmet crown */}
          <mesh position={[0, 0.76, -0.02]} castShadow>
            <boxGeometry args={[0.78, 0.16, 0.8]} />
            <meshStandardMaterial
              color={PALETTE.mekatronArmorMid}
              roughness={0.72}
              flatShading
            />
          </mesh>

          {/* Crimson central mecha head-crest fin */}
          <mesh position={[0, 0.92, 0.06]} rotation={[-0.22, 0, 0]} castShadow>
            <boxGeometry args={[0.14, 0.44, 0.62]} />
            <meshStandardMaterial
              color={PALETTE.mekatronRed}
              roughness={0.62}
              flatShading
            />
          </mesh>

          {/* Twin swept-back white ear antennae */}
          {[-0.56, 0.56].map((ex, i) => (
            <group key={i} position={[ex, 0.44, -0.06]}>
              <mesh>
                <cylinderGeometry args={[0.16, 0.16, 0.18, 6]} />
                <meshStandardMaterial
                  color={PALETTE.mekatronNavy}
                  roughness={0.78}
                  flatShading
                />
              </mesh>
              <mesh position={[i === 0 ? -0.06 : 0.06, 0.42, -0.18]} rotation={[-0.45, 0, i === 0 ? 0.16 : -0.16]} castShadow>
                <boxGeometry args={[0.12, 0.82, 0.18]} />
                <meshStandardMaterial
                  color={PALETTE.mekatronWhite}
                  roughness={0.7}
                  flatShading
                />
              </mesh>
            </group>
          ))}

          {/* Dark face visor recess */}
          <mesh position={[0, 0.36, 0.48]}>
            <boxGeometry args={[0.84, 0.3, 0.1]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.8}
              flatShading
            />
          </mesh>

          {/* Glowing Cyan Horizontal Visor */}
          <mesh position={[0, 0.36, 0.54]}>
            <boxGeometry args={[0.74, 0.16, 0.06]} />
            <meshStandardMaterial
              ref={visorMatRef}
              color="#7DF7FF"
              emissive={PALETTE.mekatronCyan}
              emissiveIntensity={1.75}
              roughness={0.2}
            />
          </mesh>

          {/* Lower faceplate chin guard */}
          <mesh position={[0, 0.08, 0.44]} castShadow>
            <boxGeometry args={[0.66, 0.22, 0.24]} />
            <meshStandardMaterial
              color={PALETTE.mekatronArmorMid}
              roughness={0.72}
              flatShading
            />
          </mesh>
        </group>

        {/* Left Arm (city-facing arm) */}
        <group
          ref={leftShoulderRef}
          position={[-1.44, 1.38, 0.04]}
          rotation={[-0.22, 0, 0.2]}
        >
          {/* Heavy beveled white shoulder pauldron */}
          <mesh position={[-0.12, 0.12, 0]} castShadow>
            <boxGeometry args={[0.96, 0.94, 1.04]} />
            <meshStandardMaterial
              map={textures.mekatronArmor}
              color={PALETTE.mekatronWhite}
              roughness={0.7}
              flatShading
            />
          </mesh>
          {/* Red shoulder accent stripe */}
          <mesh position={[-0.12, 0.5, 0.38]}>
            <boxGeometry args={[0.72, 0.14, 0.34]} />
            <meshStandardMaterial color={PALETTE.mekatronRed} roughness={0.62} />
          </mesh>
          {/* Dark navy shoulder ball joint & upper arm */}
          <mesh position={[-0.12, -0.52, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.3, 0.72, 8]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.78}
              metalness={0.26}
              flatShading
            />
          </mesh>
          {/* Articulated Forearm Gauntlet + Mechanical Fist */}
          <group
            ref={leftForearmRef}
            position={[-0.12, -0.92, 0.04]}
            rotation={[-0.74, 0, -0.14]}
          >
            <mesh position={[0, -0.3, 0]} castShadow>
              <boxGeometry args={[0.68, 0.84, 0.72]} />
              <meshStandardMaterial
                map={textures.mekatronArmor}
                color={PALETTE.mekatronWhite}
                roughness={0.7}
                flatShading
              />
            </mesh>
            {renderMechaFist(-1)}
          </group>
        </group>

        {/* Right Arm (outer arm) */}
        <group
          ref={rightShoulderRef}
          position={[1.44, 1.38, 0.04]}
          rotation={[-0.18, 0, -0.22]}
        >
          {/* Heavy beveled white shoulder pauldron */}
          <mesh position={[0.12, 0.12, 0]} castShadow>
            <boxGeometry args={[0.96, 0.94, 1.04]} />
            <meshStandardMaterial
              map={textures.mekatronArmor}
              color={PALETTE.mekatronWhite}
              roughness={0.7}
              flatShading
            />
          </mesh>
          {/* Red shoulder accent stripe */}
          <mesh position={[0.12, 0.5, 0.38]}>
            <boxGeometry args={[0.72, 0.14, 0.34]} />
            <meshStandardMaterial color={PALETTE.mekatronRed} roughness={0.62} />
          </mesh>
          {/* Dark navy upper arm */}
          <mesh position={[0.12, -0.52, 0]} castShadow>
            <cylinderGeometry args={[0.32, 0.3, 0.72, 8]} />
            <meshStandardMaterial
              color={PALETTE.mekatronNavy}
              roughness={0.78}
              metalness={0.26}
              flatShading
            />
          </mesh>
          {/* Articulated Forearm Gauntlet + Mechanical Fist */}
          <group
            ref={rightForearmRef}
            position={[0.12, -0.92, 0.04]}
            rotation={[-0.68, 0, 0.12]}
          >
            <mesh position={[0, -0.3, 0]} castShadow>
              <boxGeometry args={[0.68, 0.84, 0.72]} />
              <meshStandardMaterial
                map={textures.mekatronArmor}
                color={PALETTE.mekatronWhite}
                roughness={0.7}
                flatShading
              />
            </mesh>
            {renderMechaFist(1)}
          </group>
        </group>
      </group>
    </group>
  );
}
