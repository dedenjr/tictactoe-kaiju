"use client";

import { District } from "@/components/board/District";
import { Road } from "@/components/board/Road";

const CELL_INDICES = [0, 1, 2, 3, 4, 5, 6, 7, 8] as const;

export function CityBoard() {
  return (
    <group>
      <Road />
      {CELL_INDICES.map((index) => (
        <District key={index} index={index} />
      ))}
    </group>
  );
}
