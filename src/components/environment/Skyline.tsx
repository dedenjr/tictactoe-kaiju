"use client";

import { useMemo } from "react";
import { BOARD_CONFIG } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";

/**
 * Layered coastal industrial skyline (harbor cranes, smokestacks, distant factories)
 * standing right along the horizon edge flanking the setting sun.
 */
export function Skyline() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const horizonY = -BOARD_CONFIG.islandHeight + 0.12;

  return (
    <group>
      {/* Distant atmospheric silhouette layer */}
      <mesh position={[0, horizonY + 1.85, -13.55]}>
        <planeGeometry args={[38, 3.8]} />
        <meshBasicMaterial
          map={textures.harborSkyline}
          color="#7D5FA8"
          transparent
          opacity={0.55}
          alphaTest={0.08}
          depthWrite={false}
          fog={false}
        />
      </mesh>

      {/* Primary foreground harbor crane & factory silhouette */}
      <mesh position={[0, horizonY + 1.9, -13.15]}>
        <planeGeometry args={[36, 4.1]} />
        <meshBasicMaterial
          map={textures.harborSkyline}
          transparent
          alphaTest={0.08}
          depthWrite={false}
          fog={false}
        />
      </mesh>
    </group>
  );
}
