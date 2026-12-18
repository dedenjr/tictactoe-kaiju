"use client";

import { Component, type ReactNode, useState } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";
import { GameScene } from "@/components/game/GameScene";

interface ErrorBoundaryState {
  hasError: boolean;
}

class WebGLErrorBoundary extends Component<
  { children: ReactNode },
  ErrorBoundaryState
> {
  public state: ErrorBoundaryState = { hasError: false };

  public static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  public render() {
    if (this.state.hasError) {
      return <WebGLFallback />;
    }
    return this.props.children;
  }
}

function WebGLFallback() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center bg-[#080D28] p-6 text-center text-[#FFF4D6]">
      <h2 className="font-arcade text-xl text-[#FFD83D]">
        WEBGL RENDERER UNAVAILABLE
      </h2>
      <p className="mt-4 max-w-md font-pixel text-sm text-[#FFF4D6]/80">
        KAIJU CRISIS requires WebGL hardware acceleration to render the 3D
        coastal arena. Please enable WebGL in your browser settings and reload.
      </p>
    </div>
  );
}

function detectWebGLSupport(): boolean {
  if (typeof window === "undefined") return true;
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl")),
    );
  } catch {
    return false;
  }
}

export function GameCanvas() {
  const [webglSupported] = useState<boolean>(() => detectWebGLSupport());

  if (!webglSupported) {
    return <WebGLFallback />;
  }

  return (
    <WebGLErrorBoundary>
      <div className="absolute inset-0 h-full w-full select-none">
        <Canvas
          shadows
          dpr={[1, 1.5]}
          camera={{ position: [0, 9.15, 12.95], fov: 38, near: 0.5, far: 140 }}
          gl={{
            antialias: false, // Crisp PS1-inspired pixel edges & high FPS!
            powerPreference: "high-performance",
            toneMapping: THREE.NoToneMapping,
            outputColorSpace: THREE.SRGBColorSpace,
          }}
        >
          <GameScene />
        </Canvas>
      </div>
    </WebGLErrorBoundary>
  );
}
