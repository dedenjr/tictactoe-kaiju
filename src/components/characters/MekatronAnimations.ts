import gsap from "gsap";
import * as THREE from "three";
import { getCellWorldPosition } from "@/lib/constants";

export interface MekatronRigRefs {
  root: THREE.Group | null;
  torso: THREE.Group | null;
  head: THREE.Group | null;
  leftShoulder: THREE.Group | null;
  leftForearm: THREE.Group | null;
  rightShoulder: THREE.Group | null;
  rightForearm: THREE.Group | null;
  reactorMaterial: THREE.MeshStandardMaterial | null;
  visorMaterial: THREE.MeshStandardMaterial | null;
}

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
 * Choreographs Mekatron's 1.16s chest-reactor laser charge, fire, and mechanical recoil.
 */
export function createMekatronAttackTimeline(
  rig: MekatronRigRefs,
  cellIndex: number,
  baseRotY: number,
  onFireLaser: () => void,
  onImpact: () => void,
  onComplete: () => void,
): gsap.core.Timeline {
  const tl = gsap.timeline({
    onComplete,
  });

  if (!rig.root || !rig.torso || !rig.head) {
    tl.call(onFireLaser, [], 0.38);
    tl.call(onImpact, [], 0.6);
    tl.to({}, { duration: 1.16 });
    return tl;
  }

  const aimYaw = getAimYawOffset(rig.root, cellIndex, baseRotY);

  // Phase A (0 - 0.38s): Mechanical target lock + draw fists back + chest reactor overcharge
  tl.to(
    rig.torso.rotation,
    {
      y: aimYaw,
      x: 0.14,
      duration: 0.26,
      ease: "power2.out",
    },
    0,
  );
  tl.to(
    rig.head.rotation,
    {
      y: aimYaw * 0.5,
      x: 0.16,
      duration: 0.22,
      ease: "power2.out",
    },
    0,
  );

  if (rig.leftShoulder && rig.leftForearm) {
    tl.to(
      rig.leftShoulder.rotation,
      {
        x: 0.28,
        z: 0.48,
        duration: 0.32,
        ease: "power2.out",
      },
      0.04,
    );
    tl.to(
      rig.leftForearm.rotation,
      {
        x: -1.05,
        duration: 0.32,
        ease: "power2.out",
      },
      0.04,
    );
  }

  if (rig.rightShoulder && rig.rightForearm) {
    tl.to(
      rig.rightShoulder.rotation,
      {
        x: 0.28,
        z: -0.48,
        duration: 0.32,
        ease: "power2.out",
      },
      0.04,
    );
    tl.to(
      rig.rightForearm.rotation,
      {
        x: -1.05,
        duration: 0.32,
        ease: "power2.out",
      },
      0.04,
    );
  }

  if (rig.reactorMaterial) {
    tl.to(
      rig.reactorMaterial,
      {
        emissiveIntensity: 4.0,
        duration: 0.36,
        ease: "power2.in",
      },
      0,
    );
  }
  if (rig.visorMaterial) {
    tl.to(
      rig.visorMaterial,
      {
        emissiveIntensity: 3.4,
        duration: 0.32,
        ease: "power2.in",
      },
      0,
    );
  }

  // Phase B (0.38s): FIRE LASER BEAM! Sharp mechanical recoil backward
  tl.call(onFireLaser, [], 0.38);

  tl.to(
    rig.torso.rotation,
    {
      x: -0.22,
      duration: 0.14,
      ease: "power3.out",
    },
    0.38,
  );

  // Impact hits district at 0.60s
  tl.call(onImpact, [], 0.6);

  // Phase C (0.72 - 1.16s): Cool down reactor & servo reset to battle ready stance
  tl.to(
    rig.torso.rotation,
    {
      x: 0.04,
      y: 0,
      z: 0,
      duration: 0.44,
      ease: "power2.out",
    },
    0.72,
  );
  tl.to(
    rig.head.rotation,
    {
      x: 0,
      y: 0,
      duration: 0.4,
      ease: "power2.out",
    },
    0.72,
  );

  if (rig.leftShoulder && rig.leftForearm) {
    tl.to(
      rig.leftShoulder.rotation,
      {
        x: -0.22,
        z: 0.2,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
    tl.to(
      rig.leftForearm.rotation,
      {
        x: -0.74,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
  }

  if (rig.rightShoulder && rig.rightForearm) {
    tl.to(
      rig.rightShoulder.rotation,
      {
        x: -0.18,
        z: -0.22,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
    tl.to(
      rig.rightForearm.rotation,
      {
        x: -0.68,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
  }

  if (rig.reactorMaterial) {
    tl.to(
      rig.reactorMaterial,
      {
        emissiveIntensity: 1.85,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
  }
  if (rig.visorMaterial) {
    tl.to(
      rig.visorMaterial,
      {
        emissiveIntensity: 1.65,
        duration: 0.44,
        ease: "power2.out",
      },
      0.72,
    );
  }

  return tl;
}
