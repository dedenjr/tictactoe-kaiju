"use client";

import { CityBoard } from "@/components/board/CityBoard";
import { Gorax } from "@/components/characters/Gorax";
import { Mekatron } from "@/components/characters/Mekatron";
import { Destruction } from "@/components/effects/Destruction";
import { VictoryLine } from "@/components/effects/VictoryLine";
import { Island } from "@/components/environment/Island";
import { Ocean } from "@/components/environment/Ocean";
import { Skyline } from "@/components/environment/Skyline";
import { SunsetSky } from "@/components/environment/SunsetSky";
import { WaterFoam } from "@/components/environment/WaterFoam";
import { GameCamera } from "@/components/game/GameCamera";
import { GameLighting } from "@/components/game/GameLighting";
import { PALETTE } from "@/lib/constants";

export function GameScene() {
  return (
    <>
      <color attach="background" args={[PALETTE.deepOcean]} />
      <GameCamera />
      <GameLighting />

      {/* Backdrop & Ocean */}
      <SunsetSky />
      <Skyline />
      <Ocean />
      <WaterFoam />

      {/* Destructible 3x3 Miniature City Island */}
      <Island />
      <CityBoard />

      {/* Playable Kaiju & Mecha Combatants */}
      <Gorax />
      <Mekatron />

      {/* Attack & Victory VFX */}
      <Destruction />
      <VictoryLine />
    </>
  );
}
