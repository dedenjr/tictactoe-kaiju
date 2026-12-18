import gsap from "gsap";
import * as THREE from "three";
import { getCellWorldPosition } from "@/lib/constants";

export interface GoraxRigRefs {
  root: THREE.Group | null;
  torso: THREE.Group | null;
  head: THREE.Group | null;
  jaw: THREE.Group | null;
  leftShoulder: THREE.Group | null;
  leftForearm: THREE.Group | null;
  rightShoulder: THREE.Group | null;
  rightForearm: THREE.Group | null;
  crystalMaterial: THREE.MeshStandardMaterial | null;
}

/**
 * Computes yaw offset so Gorax turns aggressively toward the selected city district.
 */
function getAimYawOffset(
  rigRoot: THREE.Group,
  cellIndex: number,
  baseRotY: number,
): number {
  const [tx, , tz] = getCellWorldPosition(cellIndex);
  const dx = tx - rigRoot.position.x;
  const dz = tz - rigRoot.position.z;
  const targetAngle = Math.atan2(dx, dz);
  const diff = targetAngle - baseRotY;
  return THREE.MathUtils.clamp(diff * 0.55, -0.45, 0.45);
}

/**
 * Choreographs Gorax's 1.12s claw-slash attack sequence via GSAP timeline.
 */
export function createGoraxAttackTimeline(
  rig: GoraxRigRefs,
  cellIndex: number,
  baseRotY: number,
  onImpact: () => void,
  onComplete: () => void,
): gsap.core.Timeline {
  const tl = gsap.timeline({
    onComplete,
  });

  if (!rig.root || !rig.torso || !rig.head || !rig.jaw) {
    tl.call(onImpact, [], 0.56);
    tl.to({}, { duration: 1.12 });
    return tl;
  }

  const aimYaw = getAimYawOffset(rig.root, cellIndex, baseRotY);

  // Phase A (0 - 0.34s): Anticipation — turn toward target, rear back, raise claws, roar, flare crystals
  tl.to(
    rig.torso.rotation,
    {
      y: aimYaw,
      x: -0.22,
      z: 0.14,
      duration: 0.34,
      ease: "power2.out",
    },
    0,
  );

  tl.to(
    rig.jaw.rotation,
    {
      x: 0.62,
      duration: 0.24,
      ease: "power2.out",
    },
    0.04,
  );

  if (rig.rightShoulder && rig.rightForearm) {
    tl.to(
      rig.rightShoulder.rotation,
      {
        x: -1.45,
        y: -0.35,
        z: -0.55,
        duration: 0.32,
        ease: "back.out(1.4)",
      },
      0,
    );
    tl.to(
      rig.rightForearm.rotation,
      {
        x: -0.95,
        duration: 0.32,
        ease: "power2.out",
      },
      0,
    );
  }

  if (rig.leftShoulder && rig.leftForearm) {
    tl.to(
      rig.leftShoulder.rotation,
      {
        x: -1.15,
        y: 0.25,
        z: 0.45,
        duration: 0.34,
        ease: "back.out(1.2)",
      },
      0.04,
    );
    tl.to(
      rig.leftForearm.rotation,
      {
        x: -0.85,
        duration: 0.32,
        ease: "power2.out",
      },
      0.04,
    );
  }

  if (rig.crystalMaterial) {
    tl.to(
      rig.crystalMaterial,
      {
        emissiveIntensity: 3.1,
        duration: 0.32,
        ease: "power2.in",
      },
      0,
    );
  }

  // Phase B (0.34 - 0.62s): Savage double cross-slash downward toward city
  tl.to(
    rig.torso.rotation,
    {
      y: aimYaw + 0.22,
      x: 0.32,
      z: -0.12,
      duration: 0.24,
      ease: "power4.in",
    },
    0.34,
  );

  if (rig.rightShoulder && rig.rightForearm) {
    tl.to(
      rig.rightShoulder.rotation,
      {
        x: 0.62,
        y: 0.45,
        z: 0.28,
        duration: 0.22,
        ease: "power4.in",
      },
      0.34,
    );
    tl.to(
      rig.rightForearm.rotation,
      {
        x: -0.2,
        duration: 0.22,
        ease: "power3.in",
      },
      0.34,
    );
  }

  if (rig.leftShoulder && rig.leftForearm) {
    tl.to(
      rig.leftShoulder.rotation,
      {
        x: 0.55,
        y: -0.35,
        z: -0.22,
        duration: 0.22,
        ease: "power4.in",
      },
      0.42,
    );
    tl.to(
      rig.leftForearm.rotation,
      {
        x: -0.2,
        duration: 0.22,
        ease: "power3.in",
      },
      0.42,
    );
  }

  // Impact trigger right as the claws strike!
  tl.call(onImpact, [], 0.56);

  // Phase C (0.68 - 1.12s): Settle back to menacing battle stance
  tl.to(
    rig.torso.rotation,
    {
      x: 0.08,
      y: 0,
      z: 0,
      duration: 0.44,
      ease: "power2.out",
    },
    0.68,
  );

  tl.to(
    rig.jaw.rotation,
    {
      x: 0.22,
      duration: 0.36,
      ease: "power2.out",
    },
    0.72,
  );

  if (rig.rightShoulder && rig.rightForearm) {
    tl.to(
      rig.rightShoulder.rotation,
      {
        x: -0.25,
        y: 0.12,
        z: -0.22,
        duration: 0.44,
        ease: "power2.out",
      },
      0.68,
    );
    tl.to(
      rig.rightForearm.rotation,
      {
        x: -0.68,
        duration: 0.44,
        ease: "power2.out",
      },
      0.68,
    );
  }

  if (rig.leftShoulder && rig.leftForearm) {
    tl.to(
      rig.leftShoulder.rotation,
      {
        x: -0.18,
        y: -0.15,
        z: 0.24,
        duration: 0.44,
        ease: "power2.out",
      },
      0.68,
    );
    tl.to(
      rig.leftForearm.rotation,
      {
        x: -0.62,
        duration: 0.44,
        ease: "power2.out",
      },
      0.68,
    );
  }

  if (rig.crystalMaterial) {
    tl.to(
      rig.crystalMaterial,
      {
        emissiveIntensity: 1.35,
        duration: 0.44,
        ease: "power2.out",
      },
      0.68,
    );
  }

  return tl;
}
