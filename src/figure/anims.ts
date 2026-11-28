import type { Anim, Pose } from './rig';

// Keyframes per exercise id. Figure faces right; floor at y = 122.

const pushTop: Pose = {
  hip: [92.1, 97.8], torso: -20.2, head: -16,
  armNear: { kind: 'ik', target: [124, 120], bend: 1 },
  armFar: { kind: 'ik', target: [127, 120], bend: 1 },
  legNear: { kind: 'ik', target: [48, 114], bend: -1 },
  legFar: { kind: 'ik', target: [51, 114], bend: -1 },
  footNear: 100, footFar: 100,
};
const pushBottom: Pose = {
  ...pushTop,
  hip: [94.8, 109.3], torso: -5.7, head: -4,
};

const splitTop: Pose = {
  hip: [92, 72], torso: -88, head: -88,
  armNear: { kind: 'fk', a1: 96, a2: 84 },
  armFar: { kind: 'fk', a1: 86, a2: 92 },
  legNear: { kind: 'ik', target: [112, 118], bend: -1 },
  legFar: { kind: 'ik', target: [70, 113], bend: -1 },
  footNear: 0, footFar: 55,
};
const splitBottom: Pose = {
  ...splitTop,
  hip: [90, 94], torso: -84, head: -86,
};

export const ANIMS: Record<string, Anim> = {
  pushup: { a: pushTop, b: pushBottom, tempo: [1.2, 0.3, 1, 0.6], regions: ['chest', 'arms', 'shoulders'] },
  split_squat: { a: splitTop, b: splitBottom, tempo: [1.5, 0.3, 1, 0.6], regions: ['quads', 'glutes'], side: 'near' },
};
