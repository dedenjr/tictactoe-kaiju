"use client";

import { useMemo } from "react";
import type { RuinStubSpec } from "@/components/board/BuildingGenerator";
import { PlayerSymbol } from "@/components/board/PlayerSymbol";
import { BOARD_CONFIG } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";
import type { Player } from "@/types/game";

interface DestroyedDistrictProps {
  owner: Player;
  ruins: RuinStubSpec[];
  isWinning: boolean;
}

/**
 * Permanently destroyed district displaying charred crater floor, perimeter broken
 * building stubs, subtle ember rocks, and the player's glowing X or O symbol.
 */
export function DestroyedDistrict({
  owner,
  ruins,
  isWinning,
}: DestroyedDistrictProps) {
  const textures = useMemo(() => getProceduralTextures(), []);

  return (
    <group>
      {/* Scorched cracked crater slab */}
      <mesh position={[0, 0.025, 0]} receiveShadow>
        <boxGeometry
          args={[BOARD_CONFIG.districtSize, 0.05, BOARD_CONFIG.districtSize]}
        />
        <meshStandardMaterial
          map={textures.craterGround}
          roughness={0.96}
          metalness={0.05}
        />
      </mesh>

      {/* Perimeter jagged ruined building fragments */}
      {ruins.map((r, idx) => (
        <group
          key={r.id}
          position={[r.x, r.h * 0.42, r.z]}
          rotation={[r.tiltX, r.rotY, r.tiltZ]}
        >
          <mesh castShadow receiveShadow>
            <boxGeometry args={[r.w, r.h, r.d]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#2D293B" : "#443F54"}
              roughness={0.96}
              flatShading
            />
          </mesh>
          {/* Small jagged concrete rubble chunk beside ruin */}
          {idx < 4 && (
            <mesh
              position={[r.x > 0 ? -0.22 : 0.22, -r.h * 0.25, 0.06]}
              rotation={[0.4, idx * 1.1, 0.2]}
              castShadow
            >
              <dodecahedronGeometry args={[0.12, 0]} />
              <meshStandardMaterial
                color="#3A364A"
                roughness={0.95}
                flatShading
              />
            </mesh>
          )}
          {/* Tiny glowing ember fragment near rubble base */}
          {idx % 2 === 0 && (
            <mesh position={[r.x > 0 ? -0.14 : 0.14, -r.h * 0.34, 0]}>
              <boxGeometry args={[0.09, 0.05, 0.09]} />
              <meshBasicMaterial
                color={owner === "X" ? "#FF6B2B" : "#FF963B"}
              />
            </mesh>
          )}
        </group>
      ))}

      {/* Glowing ground-embedded X or O symbol */}
      <PlayerSymbol player={owner} isWinning={isWinning} />
    </group>
  );
}
