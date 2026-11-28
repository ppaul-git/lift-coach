// ---------------------------------------------------------------------------
// A tiny 2D rig for exercise animations (side view, figure faces right).
// Poses place the pelvis and torso; limbs are either posed by angles or
// planted on a target point and solved with two-bone IK, so hands and feet
// stay put while the body moves (like a real push-up).
// Angles are in degrees, SVG convention: 0 = right, 90 = down, -90 = up.
// ---------------------------------------------------------------------------

export type Vec = [number, number];

export const L = {
  torso: 34, neck: 6, head: 7.2,
  upperArm: 17.5, forearm: 16,
  thigh: 24, shin: 23, foot: 9,
};

export type Limb =
  | { kind: 'ik'; target: Vec; bend: 1 | -1 }
  | { kind: 'fk'; a1: number; a2: number };

export interface Pose {
  hip: Vec;
  torso: number; // direction hip → shoulders
  head: number; // direction neck → head
  armNear: Limb;
  armFar: Limb;
  legNear: Limb;
  legFar: Limb;
  footNear: number;
  footFar: number;
}

export type Region = 'chest' | 'back' | 'shoulders' | 'arms' | 'core' | 'glutes' | 'quads' | 'hamstrings' | 'calves';

export interface Prop {
  kind: 'chair' | 'table' | 'step' | 'door' | 'bar' | 'books';
  x: number;
  y: number;
}

export interface Anim {
  /** Start (top) and end (bottom) positions. */
  a: Pose;
  b: Pose;
  /** Seconds: a→b, hold, b→a, hold. */
  tempo: [number, number, number, number];
  regions: Region[];
  /** Which leg/arm the regions apply to when only one side works. */
  side?: 'near' | 'far' | 'both';
  props?: Prop[];
  /** Optional item held in the hands. */
  hold?: 'dumbbell' | 'twister' | 'towel';
}

// --- math ---
const rad = (d: number) => (d * Math.PI) / 180;
export const add = (p: Vec, a: number, len: number): Vec => [p[0] + Math.cos(rad(a)) * len, p[1] + Math.sin(rad(a)) * len];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerpV = (a: Vec, b: Vec, t: number): Vec => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)];
const lerpAngle = (a: number, b: number, t: number) => {
  let d = ((b - a + 540) % 360) - 180;
  return a + d * t;
};

/** Two-bone IK: returns the middle joint and the (clamped) end point. */
export function ik(root: Vec, target: Vec, l1: number, l2: number, bend: 1 | -1): { mid: Vec; end: Vec } {
  const dx = target[0] - root[0];
  const dy = target[1] - root[1];
  const dist = Math.hypot(dx, dy);
  const d = Math.max(Math.abs(l1 - l2) + 0.01, Math.min(l1 + l2 - 0.01, dist));
  const base = Math.atan2(dy, dx);
  const a = Math.acos((l1 * l1 + d * d - l2 * l2) / (2 * l1 * d));
  const ang = base + bend * a;
  const mid: Vec = [root[0] + Math.cos(ang) * l1, root[1] + Math.sin(ang) * l1];
  const end: Vec = [root[0] + Math.cos(base) * d, root[1] + Math.sin(base) * d];
  return { mid, end };
}

function lerpLimb(a: Limb, b: Limb, t: number): Limb {
  if (a.kind === 'ik' && b.kind === 'ik') return { kind: 'ik', target: lerpV(a.target, b.target, t), bend: a.bend };
  if (a.kind === 'fk' && b.kind === 'fk') return { kind: 'fk', a1: lerpAngle(a.a1, b.a1, t), a2: lerpAngle(a.a2, b.a2, t) };
  return t < 0.5 ? a : b;
}

export function lerpPose(a: Pose, b: Pose, t: number): Pose {
  return {
    hip: lerpV(a.hip, b.hip, t),
    torso: lerpAngle(a.torso, b.torso, t),
    head: lerpAngle(a.head, b.head, t),
    armNear: lerpLimb(a.armNear, b.armNear, t),
    armFar: lerpLimb(a.armFar, b.armFar, t),
    legNear: lerpLimb(a.legNear, b.legNear, t),
    legFar: lerpLimb(a.legFar, b.legFar, t),
    footNear: lerpAngle(a.footNear, b.footNear, t),
    footFar: lerpAngle(a.footFar, b.footFar, t),
  };
}

export interface Skeleton {
  hip: Vec;
  shoulder: Vec;
  neck: Vec;
  headC: Vec;
  torso: number;
  arms: { near: [Vec, Vec, Vec]; far: [Vec, Vec, Vec] };
  legs: { near: [Vec, Vec, Vec, Vec]; far: [Vec, Vec, Vec, Vec] };
}

function solveLimb(root: Vec, limb: Limb, l1: number, l2: number): [Vec, Vec, Vec] {
  if (limb.kind === 'ik') {
    const { mid, end } = ik(root, limb.target, l1, l2, limb.bend);
    return [root, mid, end];
  }
  const mid = add(root, limb.a1, l1);
  return [root, mid, add(mid, limb.a2, l2)];
}

export function solve(p: Pose): Skeleton {
  const shoulder = add(p.hip, p.torso, L.torso);
  const neck = add(shoulder, p.head, L.neck);
  const headC = add(neck, p.head, L.head * 0.9);
  const legN = solveLimb(p.hip, p.legNear, L.thigh, L.shin);
  const legF = solveLimb(p.hip, p.legFar, L.thigh, L.shin);
  return {
    hip: p.hip, shoulder, neck, headC, torso: p.torso,
    arms: { near: solveLimb(shoulder, p.armNear, L.upperArm, L.forearm), far: solveLimb(shoulder, p.armFar, L.upperArm, L.forearm) },
    legs: {
      near: [...legN, add(legN[2], p.footNear, L.foot)] as [Vec, Vec, Vec, Vec],
      far: [...legF, add(legF[2], p.footFar, L.foot)] as [Vec, Vec, Vec, Vec],
    },
  };
}

/** Pose at time t (seconds) in a looping a→hold→b→hold cycle, eased. */
export function poseAt(anim: Anim, t: number): { pose: Pose; phase: 'down' | 'hold-bottom' | 'up' | 'hold-top'; k: number } {
  const [d, h1, u, h2] = anim.tempo;
  const cycle = d + h1 + u + h2;
  let x = t % cycle;
  const ease = (k: number) => (k < 0.5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2);
  if (x < d) return { pose: lerpPose(anim.a, anim.b, ease(x / d)), phase: 'down', k: x / d };
  x -= d;
  if (x < h1) return { pose: anim.b, phase: 'hold-bottom', k: 1 };
  x -= h1;
  if (x < u) return { pose: lerpPose(anim.b, anim.a, ease(x / u)), phase: 'up', k: x / u };
  return { pose: anim.a, phase: 'hold-top', k: 0 };
}
