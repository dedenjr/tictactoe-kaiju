"use client";

import { PALETTE } from "@/lib/constants";

export function GameLighting() {
  return (
    <>
      {/* Warm sunset sky / cool ocean hemisphere fill */}
      <hemisphereLight args={[PALETTE.sunsetPink, "#1B468A", 1.05]} />

      {/* Controlled ambient so faceted low-poly surfaces never crush to black */}
      <ambientLight color="#E8D2F0" intensity={0.58} />

      {/* Primary warm sunset sun key light */}
      <directionalLight
        position={[3.5, 14.0, -9.5]}
        intensity={1.55}
        color="#FFB97A"
        castShadow
        shadow-mapSize-width={1024}
        shadow-mapSize-height={1024}
        shadow-camera-near={2}
        shadow-camera-far={36}
        shadow-camera-left={-9.5}
        shadow-camera-right={9.5}
        shadow-camera-top={9.5}
        shadow-camera-bottom={-9.5}
        shadow-bias={-0.0008}
      />

      {/* Crisp elevated front-fill light so buildings, Gorax's purple facets, and Mekatron's armor pop */}
      <directionalLight
        position={[-4.5, 10.5, 13.0]}
        intensity={1.25}
        color="#FFE8D6"
      />

      {/* Character-specific emissive rim highlights */}
      <pointLight
        position={[-7.8, 3.6, 2.2]}
        intensity={14}
        distance={16}
        decay={2}
        color="#E066FF"
      />
      <pointLight
        position={[7.8, 3.6, 2.2]}
        intensity={12}
        distance={16}
        decay={2}
        color={PALETTE.mekatronCyan}
      />
    </>
  );
}
