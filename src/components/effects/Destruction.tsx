"use client";

import { ClawSlash } from "@/components/effects/ClawSlash";
import { Debris } from "@/components/effects/Debris";
import { LaserBeam } from "@/components/effects/LaserBeam";
import { Shockwave } from "@/components/effects/Shockwave";
import { Smoke } from "@/components/effects/Smoke";

export function Destruction() {
  return (
    <group>
      <ClawSlash />
      <LaserBeam />
      <Shockwave />
      <Debris />
      <Smoke />
    </group>
  );
}
