"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { BOARD_CONFIG, CHARACTER_ANCHORS, PALETTE } from "@/lib/constants";
import { useGameStore } from "@/store/gameStore";

const VERTEX_SHADER = /* glsl */ `
  uniform float uTime;
  varying vec3 vWorldPos;
  varying vec2 vUv;

  void main() {
    vUv = uv;
    vec3 pos = position;
    vec4 worldPosition = modelMatrix * vec4(pos, 1.0);

    // Subtle vertex ripple (dampened near far horizon edge so shoreline stays flush)
    float horizonDamp = smoothstep(-13.5, -9.0, worldPosition.z);
    float wave1 = sin(worldPosition.x * 0.8 + uTime * 1.65) * 0.055;
    float wave2 = cos(worldPosition.z * 0.95 - uTime * 1.25) * 0.045;
    worldPosition.y += (wave1 + wave2) * horizonDamp;

    vWorldPos = worldPosition.xyz;
    gl_Position = projectionMatrix * viewMatrix * worldPosition;
  }
`;

const FRAGMENT_SHADER = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeepColor;
  uniform vec3 uMidColor;
  uniform vec3 uHighlightColor;
  uniform vec3 uSunColor;
  uniform vec3 uSunsetPink;
  uniform vec3 uFoamColor;
  uniform float uIslandHalf;
  uniform vec2 uGoraxPos;
  uniform vec2 uMekatronPos;

  varying vec3 vWorldPos;
  varying vec2 vUv;

  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453);
  }

  void main() {
    // Crisp retro pixel-art ocean coordinates (anisotropic horizontal wave stretch)
    vec2 wp = vec2(
      floor(vWorldPos.x * 9.0) / 9.0,
      floor(vWorldPos.z * 11.0) / 11.0
    );

    // Layered directional retro pixel wave ripples
    float wA = sin(wp.x * 0.95 + wp.y * 2.55 + uTime * 1.85);
    float wB = sin(wp.x * -1.15 + wp.y * 3.1 - uTime * 1.35);
    float wC = cos(wp.x * 2.4 + wp.y * 4.8 + uTime * 2.1) * 0.45;
    float wave = (wA + wB) * 0.45 + wC * 0.35;

    // Rich ocean depth gradient (deeper foreground, medium royal ocean mid, twilight sunset tint near horizon)
    float nearHorizon = smoothstep(-5.5, -13.2, wp.y);
    vec3 col = mix(uDeepColor, uMidColor, 0.55 + nearHorizon * 0.25);

    // Stepped medium wave bands
    if (wave > 0.12) {
      col = mix(col, uMidColor * 1.28, 0.72);
    }
    // Crisp sky-blue pixel wave crests
    if (wave > 0.54) {
      col = mix(col, uHighlightColor, 0.75);
    }
    // Fine white pixel wave glints
    float glintNoise = hash(floor(vec2(wp.x * 3.2 + floor(uTime * 1.8) * 0.4, wp.y * 6.5)));
    if (wave > 0.68 && glintNoise > 0.72) {
      col = mix(col, uFoamColor, 0.78);
    }

    // Warm sunset tint near the distant harbor horizon
    col = mix(col, mix(uMidColor, uSunsetPink, 0.42), nearHorizon * 0.45);

    // Shimmering golden-orange setting sun reflection path directly behind the island center
    if (wp.y < -4.2) {
      float distFromAxis = abs(wp.x);
      float coneWidth = 0.85 + max(0.0, (-wp.y - 4.2) * 0.14);
      if (distFromAxis < coneWidth) {
        float rowWave = sin(wp.y * 5.8 - uTime * 4.0 + sin(wp.x * 3.5));
        float falloff = (1.0 - distFromAxis / coneWidth) * smoothstep(-4.1, -12.6, wp.y);
        if (rowWave > -0.1) {
          col = mix(col, uSunColor, clamp(falloff * 0.98, 0.0, 0.98));
        } else {
          col = mix(col, vec3(1.0, 0.54, 0.42), clamp(falloff * 0.6, 0.0, 0.6));
        }
      }
    }

    // Organic jagged white surf foam tightly hugging the island seawall & tetrapods
    vec2 q = abs(wp) - vec2(uIslandHalf);
    float islandDist = length(max(q, 0.0)) + min(max(q.x, q.y), 0.0);
    float jitter = sin(wp.x * 4.5 + uTime * 3.0) * 0.16 + cos(wp.y * 4.8 - uTime * 2.5) * 0.16;
    float iFoam = islandDist + jitter;
    if (iFoam > -0.15 && iFoam < 0.68) {
      float foamBand = step(0.15, (0.68 - iFoam) * 1.45 + sin(iFoam * 11.0 - uTime * 3.2) * 0.35);
      col = mix(col, uFoamColor, foamBand * 0.9);
    } else if (iFoam >= 0.68 && iFoam < 1.25) {
      float outerRipple = step(0.55, sin(iFoam * 9.0 - uTime * 2.8));
      col = mix(col, uHighlightColor, outerRipple * 0.6);
    }

    // Organic jagged surf foam around Gorax (left)
    float gDist = length((wp - uGoraxPos) * vec2(0.88, 1.05));
    float gNoise = sin(wp.x * 5.2 + uTime * 3.5) * 0.2 + cos(wp.y * 5.0 - uTime * 3.0) * 0.2;
    float gFoam = gDist + gNoise;
    if (gFoam > 0.75 && gFoam < 2.25) {
      float ring = step(0.32, sin(gFoam * 7.5 - uTime * 3.5) * 0.5 + (2.25 - gFoam) * 0.55);
      col = mix(col, uFoamColor, ring * 0.85);
    }

    // Organic jagged surf foam around Mekatron (right)
    float mDist = length((wp - uMekatronPos) * vec2(0.88, 1.05));
    float mNoise = cos(wp.x * 5.2 - uTime * 3.3) * 0.2 + sin(wp.y * 5.0 + uTime * 2.8) * 0.2;
    float mFoam = mDist + mNoise;
    if (mFoam > 0.75 && mFoam < 2.25) {
      float ring = step(0.32, sin(mFoam * 7.5 - uTime * 3.5) * 0.5 + (2.25 - mFoam) * 0.55);
      col = mix(col, uFoamColor, ring * 0.85);
    }

    gl_FragColor = vec4(col, 1.0);
  }
`;

/**
 * Stylized late-90s arcade ocean ending cleanly at the horizon line (Z = -13.2)
 * right where the sunset sky and distant coastal industrial harbor meet the sea.
 */
export function Ocean() {
  const materialRef = useRef<THREE.ShaderMaterial>(null);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uDeepColor: { value: new THREE.Color(PALETTE.deepOcean) },
      uMidColor: { value: new THREE.Color(PALETTE.oceanBlue) },
      uHighlightColor: { value: new THREE.Color(PALETTE.oceanHighlight) },
      uSunColor: { value: new THREE.Color("#FFE88A") },
      uSunsetPink: { value: new THREE.Color(PALETTE.sunsetPink) },
      uFoamColor: { value: new THREE.Color("#EDF8FF") },
      uIslandHalf: { value: BOARD_CONFIG.islandBaseSize * 0.5 + 0.04 },
      uGoraxPos: {
        value: new THREE.Vector2(
          CHARACTER_ANCHORS.goraxDesktop[0],
          CHARACTER_ANCHORS.goraxDesktop[2],
        ),
      },
      uMekatronPos: {
        value: new THREE.Vector2(
          CHARACTER_ANCHORS.mekatronDesktop[0],
          CHARACTER_ANCHORS.mekatronDesktop[2],
        ),
      },
    }),
    [],
  );

  useEffect(() => {
    const mat = materialRef.current;
    return () => {
      mat?.dispose();
    };
  }, []);

  useFrame((_, rawDelta) => {
    if (!materialRef.current) return;
    if (useGameStore.getState().phase === "PAUSED") return;
    materialRef.current.uniforms.uTime!.value += Math.min(rawDelta, 0.05);
  });

  // Span from Z = +14.8 (foreground) back to Z = -13.2 (true horizon): depth = 28, centerZ = +0.8
  return (
    <mesh
      position={[0, -BOARD_CONFIG.islandHeight + 0.12, 0.8]}
      rotation={[-Math.PI / 2, 0, 0]}
      receiveShadow
    >
      <planeGeometry args={[64, 28, 56, 36]} />
      <shaderMaterial
        ref={materialRef}
        vertexShader={VERTEX_SHADER}
        fragmentShader={FRAGMENT_SHADER}
        uniforms={uniforms}
      />
    </mesh>
  );
}
