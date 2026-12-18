"use client";

import { useEffect, useMemo, useRef } from "react";
import type { ThreeEvent } from "@react-three/fiber";
import gsap from "gsap";
import * as THREE from "three";
import { Building, MiniatureTree } from "@/components/board/Building";
import { getDistrictLayout } from "@/components/board/BuildingGenerator";
import { DestroyedDistrict } from "@/components/board/DestroyedDistrict";
import { TargetIndicator } from "@/components/board/TargetIndicator";
import { audioManager } from "@/lib/audioManager";
import { BOARD_CONFIG, getCellWorldPosition } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";
import { useGameStore } from "@/store/gameStore";

interface DistrictProps {
  index: number;
}

export function District({ index }: DistrictProps) {
  const cellValue = useGameStore((s) => s.board[index]);
  const isDestroyed = useGameStore((s) => s.destroyedCells[index]);
  const isHovered = useGameStore((s) => s.hoveredCell === index);
  const phase = useGameStore((s) => s.phase);
  const winningLine = useGameStore((s) => s.winningLine);
  const matchId = useGameStore((s) => s.matchId);
  const setHoveredCell = useGameStore((s) => s.setHoveredCell);
  const selectCell = useGameStore((s) => s.selectCell);

  const textures = useMemo(() => getProceduralTextures(), []);
  const layout = useMemo(() => getDistrictLayout(index), [index]);
  const worldPos = useMemo(() => getCellWorldPosition(index), [index]);

  const intactGroupRef = useRef<THREE.Group>(null);
  const isWinningCell = Boolean(winningLine?.includes(index));
  const isSelectable = phase === "PLAYER_TURN" && cellValue === null;

  // Staggered rising reconstruction animation when phase === "REBUILDING"
  useEffect(() => {
    const group = intactGroupRef.current;
    if (!group) return;

    if (phase === "REBUILDING") {
      gsap.killTweensOf(group.scale);
      gsap.killTweensOf(group.position);
      group.scale.set(1, 0.01, 1);
      group.position.y = -0.25;
      const delay = (index % 3) * 0.055 + Math.floor(index / 3) * 0.075;
      gsap.to(group.scale, {
        y: 1,
        duration: 0.56,
        delay,
        ease: "back.out(1.45)",
      });
      gsap.to(group.position, {
        y: 0,
        duration: 0.45,
        delay,
        ease: "power3.out",
      });
    } else if (!isDestroyed) {
      group.scale.set(1, 1, 1);
      group.position.y = 0;
    }
  }, [phase, matchId, index, isDestroyed]);

  const handlePointerOver = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (!isSelectable) return;
    if (useGameStore.getState().hoveredCell !== index) {
      setHoveredCell(index);
      audioManager.playCellHover();
      if (typeof document !== "undefined") {
        document.body.style.cursor = "pointer";
      }
    }
  };

  const handlePointerOut = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (useGameStore.getState().hoveredCell === index) {
      setHoveredCell(null);
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    }
  };

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    audioManager.unlock();
    if (!isSelectable) return;
    const accepted = selectCell(index);
    if (accepted) {
      audioManager.playCellSelect();
      if (typeof document !== "undefined") {
        document.body.style.cursor = "auto";
      }
    }
  };

  return (
    <group position={[worldPos[0], 0, worldPos[2]]}>
      {/* Invisible forgiving raycast interaction target covering entire district */}
      <mesh
        position={[0, 0.45, 0]}
        onPointerOver={handlePointerOver}
        onPointerOut={handlePointerOut}
        onClick={handleClick}
        visible={false}
      >
        <boxGeometry
          args={[
            BOARD_CONFIG.districtSize + 0.08,
            0.95,
            BOARD_CONFIG.districtSize + 0.08,
          ]}
        />
        <meshBasicMaterial transparent opacity={0} />
      </mesh>

      {/* Intact city district OR destroyed crater district */}
      {isDestroyed && cellValue ? (
        <DestroyedDistrict
          owner={cellValue}
          ruins={layout.ruins}
          isWinning={isWinningCell}
        />
      ) : (
        <group>
          {/* Concrete district sidewalk foundation pad */}
          <mesh position={[0, 0.03, 0]} receiveShadow>
            <boxGeometry
              args={[BOARD_CONFIG.districtSize, 0.06, BOARD_CONFIG.districtSize]}
            />
            <meshStandardMaterial
              map={textures.sidewalk}
              emissive={isHovered ? "#FFD83D" : "#000000"}
              emissiveIntensity={isHovered ? 0.22 : 0}
              roughness={0.9}
            />
          </mesh>

          {/* Animated miniature buildings & trees */}
          <group ref={intactGroupRef} position={[0, 0.06, 0]}>
            {layout.buildings.map((b) => (
              <Building key={b.id} spec={b} />
            ))}
            {layout.trees.map((t) => (
              <MiniatureTree key={t.id} spec={t} />
            ))}
          </group>
        </group>
      )}

      {/* Bright yellow retro arcade corner brackets on hover */}
      {isHovered && !isDestroyed && <TargetIndicator />}
    </group>
  );
}
