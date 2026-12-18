"use client";

import { useMemo } from "react";
import type { BuildingSpec, TreeSpec } from "@/components/board/BuildingGenerator";
import { getProceduralTextures } from "@/lib/proceduralTextures";

const ROOF_COLORS = {
  flat: "#8D8AA0",
  red: "#C9434F",
  teal: "#3D8E91",
  blue: "#3565C9",
  brown: "#9C5B42",
} as const;

export function Building({ spec }: { spec: BuildingSpec }) {
  const textures = useMemo(() => getProceduralTextures(), []);

  const facadeTex = useMemo(() => {
    switch (spec.facade) {
      case "grey":
        return textures.facadeGreyOffice;
      case "tan":
        return textures.facadeTanResidential;
      case "blue":
        return textures.facadeBlueCommercial;
      case "warehouse":
        return textures.facadeWarehouse;
      case "cream":
      default:
        return textures.facadeCreamWarm;
    }
  }, [spec.facade, textures]);

  const roofColor = ROOF_COLORS[spec.roofAccent];

  return (
    <group position={[spec.x, 0, spec.z]}>
      {/* Main building volume */}
      <mesh position={[0, spec.h / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[spec.w, spec.h, spec.d]} />
        <meshStandardMaterial
          attach="material-0"
          map={facadeTex}
          roughness={0.9}
          flatShading
        />
        <meshStandardMaterial
          attach="material-1"
          map={facadeTex}
          roughness={0.9}
          flatShading
        />
        <meshStandardMaterial
          attach="material-2"
          map={textures.roofConcrete}
          roughness={0.92}
          flatShading
        />
        <meshStandardMaterial
          attach="material-3"
          color="#3A384C"
          roughness={0.95}
        />
        <meshStandardMaterial
          attach="material-4"
          map={facadeTex}
          roughness={0.9}
          flatShading
        />
        <meshStandardMaterial
          attach="material-5"
          map={facadeTex}
          roughness={0.9}
          flatShading
        />
      </mesh>

      {/* Colored sloped / cap roof for shops & cozy coastal buildings */}
      {spec.roofAccent !== "flat" && (
        <mesh
          position={[0, spec.h + 0.08, 0]}
          rotation={[0, Math.PI / 4, 0]}
          castShadow
        >
          <cylinderGeometry
            args={[
              Math.min(spec.w, spec.d) * 0.42,
              Math.max(spec.w, spec.d) * 0.72,
              0.16,
              4,
            ]}
          />
          <meshStandardMaterial
            color={roofColor}
            roughness={0.85}
            flatShading
          />
        </mesh>
      )}

      {/* Rooftop Water Tower on stilts */}
      {spec.hasWaterTower && (
        <group position={[0.04, spec.h, -0.02]}>
          {/* Stilts */}
          {(
            [
              [-0.1, -0.1],
              [0.1, -0.1],
              [-0.1, 0.1],
              [0.1, 0.1],
            ] as Array<[number, number]>
          ).map(([lx, lz], i) => (
            <mesh key={i} position={[lx, 0.09, lz]} castShadow>
              <boxGeometry args={[0.035, 0.18, 0.035]} />
              <meshStandardMaterial color="#4A4A5E" roughness={0.9} />
            </mesh>
          ))}
          {/* Tank body */}
          <mesh position={[0, 0.28, 0]} castShadow>
            <cylinderGeometry args={[0.16, 0.16, 0.24, 8]} />
            <meshStandardMaterial color="#B9B8CA" roughness={0.85} flatShading />
          </mesh>
          {/* Conical lid */}
          <mesh position={[0, 0.44, 0]} castShadow>
            <coneGeometry args={[0.18, 0.1, 8]} />
            <meshStandardMaterial color="#7C7A94" roughness={0.85} flatShading />
          </mesh>
        </group>
      )}

      {/* Rooftop HVAC / AC units */}
      {spec.hasAcUnits && (
        <group position={[-spec.w * 0.18, spec.h + 0.055, spec.d * 0.12]}>
          <mesh castShadow>
            <boxGeometry args={[0.18, 0.11, 0.14]} />
            <meshStandardMaterial color="#B2B0C4" roughness={0.88} flatShading />
          </mesh>
          <mesh position={[0.22, -0.015, -0.1]} castShadow>
            <boxGeometry args={[0.14, 0.08, 0.14]} />
            <meshStandardMaterial color="#9A98AD" roughness={0.88} flatShading />
          </mesh>
        </group>
      )}

      {/* Radio / TV Rooftop Antenna */}
      {spec.hasAntenna && (
        <group position={[spec.w * 0.22, spec.h, -spec.d * 0.2]}>
          <mesh position={[0, 0.16, 0]}>
            <cylinderGeometry args={[0.015, 0.02, 0.32, 5]} />
            <meshStandardMaterial color="#58566E" roughness={0.8} />
          </mesh>
          <mesh position={[0, 0.28, 0]}>
            <boxGeometry args={[0.18, 0.02, 0.02]} />
            <meshStandardMaterial color="#8A88A1" roughness={0.8} />
          </mesh>
        </group>
      )}

      {/* Striped Shop Awning on front face */}
      {spec.awning !== "none" && (
        <mesh
          position={[0, 0.22, spec.d / 2 + 0.075]}
          rotation={[0.45, 0, 0]}
          castShadow
        >
          <boxGeometry args={[spec.w * 0.88, 0.04, 0.18]} />
          <meshStandardMaterial
            map={
              spec.awning === "blue" ? textures.awningBlue : textures.awningRed
            }
            roughness={0.85}
          />
        </mesh>
      )}

      {/* Vertical Japanese Hotel Sign (ホテル) */}
      {spec.sign === "hotel" && (
        <mesh
          position={[-spec.w / 2 - 0.07, spec.h * 0.56, spec.d * 0.24]}
          castShadow
        >
          <boxGeometry args={[0.14, 0.56, 0.06]} />
          <meshStandardMaterial
            map={textures.signHotel}
            emissive="#8F1024"
            emissiveIntensity={0.35}
            roughness={0.75}
          />
        </mesh>
      )}

      {/* Rooftop Onsen Bathhouse Billboard (♨) */}
      {spec.sign === "onsen" && (
        <group position={[0, spec.h + 0.24, 0.04]}>
          <mesh castShadow>
            <boxGeometry args={[0.48, 0.32, 0.07]} />
            <meshStandardMaterial
              map={textures.signOnsen}
              emissive="#FFF0D0"
              emissiveIntensity={0.25}
              roughness={0.7}
            />
          </mesh>
        </group>
      )}

      {/* Arcade / Shop Fascia Sign */}
      {spec.sign === "shop" && (
        <mesh position={[0, spec.h * 0.66, spec.d / 2 + 0.035]} castShadow>
          <boxGeometry args={[spec.w * 0.82, 0.18, 0.05]} />
          <meshStandardMaterial
            map={textures.signShop}
            emissive="#B81642"
            emissiveIntensity={0.4}
            roughness={0.7}
          />
        </mesh>
      )}
    </group>
  );
}

export function MiniatureTree({ spec }: { spec: TreeSpec }) {
  return (
    <group position={[spec.x, 0, spec.z]} scale={spec.scale}>
      {/* Trunk */}
      <mesh position={[0, 0.08, 0]} castShadow>
        <cylinderGeometry args={[0.04, 0.055, 0.16, 5]} />
        <meshStandardMaterial color="#614232" roughness={0.95} flatShading />
      </mesh>
      {/* Lower lush green foliage */}
      <mesh position={[0, 0.22, 0]} castShadow>
        <dodecahedronGeometry args={[0.17, 0]} />
        <meshStandardMaterial color="#2D8A46" roughness={0.9} flatShading />
      </mesh>
      {/* Sunlit upper crown */}
      <mesh position={[0.02, 0.32, -0.02]} castShadow>
        <dodecahedronGeometry args={[0.12, 0]} />
        <meshStandardMaterial color="#58B852" roughness={0.88} flatShading />
      </mesh>
    </group>
  );
}
