"use client";

import { useMemo } from "react";
import { BOARD_CONFIG } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";

/**
 * Stylized late-90s pixel-art sunset sky with setting sun & layered clouds
 * seated right on the ocean horizon (Z = -13.7) so it frames the top ~10-22% of the viewport.
 */
export function SunsetSky() {
  const textures = useMemo(() => getProceduralTextures(), []);
  const horizonY = -BOARD_CONFIG.islandHeight + 0.1;

  return (
    <group position={[0, horizonY + 2.85, -13.8]}>
      <mesh>
        <planeGeometry args={[48, 6.2]} />
        <meshBasicMaterial
          map={textures.sunsetSky}
          depthWrite={false}
          fog={false}
        />
      </mesh>
    </group>
  );
}
