"use client";

import { useMemo } from "react";
import * as THREE from "three";
import { BOARD_CONFIG, PALETTE } from "@/lib/constants";
import { getProceduralTextures } from "@/lib/proceduralTextures";
import { createSeededRandom } from "@/lib/seededRandom";

interface RockPlacement {
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  color: string;
}

/**
 * Raised coastal concrete seawall island foundation with weathered pixel textures
 * and faceted low-poly coastal rocks / tetrapods lining the waterline.
 */
export function Island() {
  const textures = useMemo(() => getProceduralTextures(), []);

  // Build truncated square frustum geometry for sloped concrete seawall
  const seawallGeo = useMemo(() => {
    // 4-sided cylinder rotated 45 deg produces a clean beveled square foundation
    const topRadius = (BOARD_CONFIG.islandTopSize * Math.SQRT2) / 2;
    const bottomRadius = (BOARD_CONFIG.islandBaseSize * Math.SQRT2) / 2;
    const geo = new THREE.CylinderGeometry(
      topRadius,
      bottomRadius,
      BOARD_CONFIG.islandHeight,
      4,
      1,
      true,
    );
    geo.rotateY(Math.PI / 4);
    return geo;
  }, []);

  const rocks = useMemo<RockPlacement[]>(() => {
    const rng = createSeededRandom(7788);
    const list: RockPlacement[] = [];
    const half = BOARD_CONFIG.islandBaseSize * 0.5;
    const yBase = -BOARD_CONFIG.islandHeight + 0.22;
    const colors = [PALETTE.rockDark, PALETTE.rockMid, PALETTE.concreteDark];

    // Dense tetrapod / coastal rock clusters along front, left, right, and back edges
    const addEdgeRocks = (
      count: number,
      getCoord: (t: number) => [number, number],
    ) => {
      for (let i = 0; i < count; i++) {
        const t = i / Math.max(1, count - 1);
        const [x, z] = getCoord(t);
        list.push({
          position: [
            x + rng.range(-0.18, 0.18),
            yBase + rng.range(-0.08, 0.14),
            z + rng.range(-0.18, 0.18),
          ],
          rotation: [
            rng.range(0, Math.PI),
            rng.range(0, Math.PI),
            rng.range(0, Math.PI),
          ],
          scale: [
            rng.range(0.32, 0.56),
            rng.range(0.28, 0.5),
            rng.range(0.32, 0.56),
          ],
          color: rng.pick(colors),
        });
      }
    };

    // Front seawall (most visible in reference!)
    addEdgeRocks(18, (t) => [-half + t * half * 2, half + 0.18]);
    // Left seawall
    addEdgeRocks(13, (t) => [-half - 0.16, -half + t * half * 2]);
    // Right seawall
    addEdgeRocks(13, (t) => [half + 0.16, -half + t * half * 2]);
    // Back seawall
    addEdgeRocks(10, (t) => [-half + t * half * 2, -half - 0.16]);

    return list;
  }, []);

  return (
    <group>
      {/* Sloped concrete seawall sides */}
      <mesh
        geometry={seawallGeo}
        position={[0, -BOARD_CONFIG.islandHeight / 2, 0]}
        receiveShadow
        castShadow
      >
        <meshStandardMaterial
          map={textures.seawall}
          roughness={0.92}
          metalness={0.04}
          flatShading
        />
      </mesh>

      {/* Solid top deck slab */}
      <mesh position={[0, -0.04, 0]} receiveShadow>
        <boxGeometry
          args={[
            BOARD_CONFIG.islandTopSize,
            0.09,
            BOARD_CONFIG.islandTopSize,
          ]}
        />
        <meshStandardMaterial
          map={textures.sidewalk}
          roughness={0.9}
          metalness={0.05}
        />
      </mesh>

      {/* Crisp concrete seawall outer parapet rim */}
      {[
        {
          pos: [0, 0.045, BOARD_CONFIG.islandTopSize / 2 - 0.07] as [
            number,
            number,
            number,
          ],
          args: [BOARD_CONFIG.islandTopSize, 0.11, 0.14] as [
            number,
            number,
            number,
          ],
        },
        {
          pos: [0, 0.045, -BOARD_CONFIG.islandTopSize / 2 + 0.07] as [
            number,
            number,
            number,
          ],
          args: [BOARD_CONFIG.islandTopSize, 0.11, 0.14] as [
            number,
            number,
            number,
          ],
        },
        {
          pos: [-BOARD_CONFIG.islandTopSize / 2 + 0.07, 0.045, 0] as [
            number,
            number,
            number,
          ],
          args: [0.14, 0.11, BOARD_CONFIG.islandTopSize] as [
            number,
            number,
            number,
          ],
        },
        {
          pos: [BOARD_CONFIG.islandTopSize / 2 - 0.07, 0.045, 0] as [
            number,
            number,
            number,
          ],
          args: [0.14, 0.11, BOARD_CONFIG.islandTopSize] as [
            number,
            number,
            number,
          ],
        },
      ].map((rim, i) => (
        <mesh key={i} position={rim.pos} castShadow receiveShadow>
          <boxGeometry args={rim.args} />
          <meshStandardMaterial
            color={PALETTE.concreteLight}
            roughness={0.88}
            flatShading
          />
        </mesh>
      ))}

      {/* Coastal breakwater rocks & tetrapods along waterline */}
      {rocks.map((rock, idx) => (
        <mesh
          key={idx}
          position={rock.position}
          rotation={rock.rotation}
          scale={rock.scale}
          castShadow
          receiveShadow
        >
          <dodecahedronGeometry args={[0.75, 0]} />
          <meshStandardMaterial
            color={rock.color}
            roughness={0.95}
            flatShading
          />
        </mesh>
      ))}
    </group>
  );
}
