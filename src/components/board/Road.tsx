"use client";

import { useMemo } from "react";
import { BOARD_CONFIG } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";

/**
 * Renders the 2 horizontal and 2 vertical dark asphalt roads with dashed center lines
 * and zebra crosswalks that clearly define the 3x3 Tic-Tac-Toe grid.
 */
export function Road() {
  const textures = useMemo(() => getProceduralTextures(), []);

  const pitch = BOARD_CONFIG.cellPitch;
  const distSize = BOARD_CONFIG.districtSize;
  const roadW = BOARD_CONFIG.roadWidth;
  const roadOffset = pitch / 2; // +/- 1.395
  const y = 0.015;

  // 3 horizontal segments per horizontal road (2 roads = 6 segments)
  const horizontalSegments: Array<[number, number]> = [];
  for (const rz of [-roadOffset, roadOffset]) {
    for (const cx of [-pitch, 0, pitch]) {
      horizontalSegments.push([cx, rz]);
    }
  }

  // 3 vertical segments per vertical road (2 roads = 6 segments)
  const verticalSegments: Array<[number, number]> = [];
  for (const rx of [-roadOffset, roadOffset]) {
    for (const cz of [-pitch, 0, pitch]) {
      verticalSegments.push([rx, cz]);
    }
  }

  // 4 road intersections
  const intersections: Array<[number, number]> = [
    [-roadOffset, -roadOffset],
    [roadOffset, -roadOffset],
    [-roadOffset, roadOffset],
    [roadOffset, roadOffset],
  ];

  return (
    <group>
      {/* Horizontal road segments */}
      {horizontalSegments.map(([x, z], i) => (
        <mesh
          key={`h-${i}`}
          position={[x, y, z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[distSize, roadW]} />
          <meshStandardMaterial
            map={textures.roadSegment}
            roughness={0.94}
            metalness={0.04}
          />
        </mesh>
      ))}

      {/* Vertical road segments */}
      {verticalSegments.map(([x, z], i) => (
        <mesh
          key={`v-${i}`}
          position={[x, y, z]}
          rotation={[-Math.PI / 2, 0, Math.PI / 2]}
          receiveShadow
        >
          <planeGeometry args={[distSize, roadW]} />
          <meshStandardMaterial
            map={textures.roadSegment}
            roughness={0.94}
            metalness={0.04}
          />
        </mesh>
      ))}

      {/* 4 Intersections */}
      {intersections.map(([x, z], i) => (
        <mesh
          key={`int-${i}`}
          position={[x, y + 0.002, z]}
          rotation={[-Math.PI / 2, 0, 0]}
          receiveShadow
        >
          <planeGeometry args={[roadW, roadW]} />
          <meshStandardMaterial
            map={textures.roadIntersection}
            roughness={0.94}
            metalness={0.04}
          />
        </mesh>
      ))}
    </group>
  );
}
