import { useEffect, useMemo, useRef, useState } from 'react';
import { add, poseAt, solve, type Anim, type Prop, type Region, type Skeleton, type Vec } from './rig';

// ---------------------------------------------------------------------------
// Renders an athletic, stylised male figure from a solved skeleton.
// Limbs are tapered capsules (thicker at the muscle belly), the torso is a
// V-shaped silhouette. Worked muscles glow in the accent colour.
// ---------------------------------------------------------------------------

const FLOOR = 122;

/** One smooth muscular limb outline: rounded ends, fuller belly ~40% down the segment. */
function limb(a: Vec, b: Vec, rA: number, rBelly: number, rB: number): string {
  const dx = b[0] - a[0];
  const dy = b[1] - a[1];
  const len = Math.hypot(dx, dy) || 1;
  const ux = dx / len, uy = dy / len;
  const nx = -uy, ny = ux;
  const at = (t: number, off: number): Vec => [a[0] + dx * t + nx * off, a[1] + dy * t + ny * off];
  const pts: Vec[] = [];
  // side 1, from a to b
  pts.push(at(0, rA), at(0.4, rBelly), at(0.75, (rBelly + rB) / 2), at(1, rB));
  // cap around b
  for (const k of [0.25, 0.5, 0.75]) {
    const ang = Math.PI / 2 - Math.PI * k;
    pts.push([b[0] + (nx * Math.sin(ang) + ux * Math.cos(ang)) * rB, b[1] + (ny * Math.sin(ang) + uy * Math.cos(ang)) * rB]);
  }
  // side 2, from b back to a
  pts.push(at(1, -rB), at(0.75, -(rBelly + rB) / 2), at(0.4, -rBelly), at(0, -rA));
  // cap around a
  for (const k of [0.25, 0.5, 0.75]) {
    const ang = -Math.PI / 2 - Math.PI * k;
    pts.push([a[0] + (nx * Math.sin(ang) + ux * Math.cos(ang)) * rA, a[1] + (ny * Math.sin(ang) + uy * Math.cos(ang)) * rA]);
  }
  return smooth(pts);
}

/** Torso outline in local coords (f = forward, u = up along the spine), smoothed. */
const TORSO_FRONT: Vec[] = [[5.5, -3], [7, 3], [6.6, 10], [7.6, 17], [10, 23.5], [10.2, 28], [8, 33], [4, 36]];
const TORSO_BACK: Vec[] = [[-4, 36], [-8.5, 33], [-10, 27], [-9, 21], [-6.2, 13], [-7.5, 5], [-9.5, 0], [-7, -4.5]];
const CHEST: Vec[] = [[1.5, 21], [7.6, 17], [10, 23.5], [10.2, 28], [8, 33], [2, 33]];
const BACK_UPPER: Vec[] = [[-1.5, 33], [-8.5, 33], [-10, 27], [-9, 21], [-6.2, 13], [-2, 15]];
const ABS: Vec[] = [[1, 3], [7, 3], [6.6, 10], [7.6, 17], [1.5, 19]];
const GLUTES: Vec[] = [[-1, 1], [-6.2, 9], [-7.5, 5], [-9.5, 0], [-7, -4.5], [-1.5, -3]];

function toWorld(s: Skeleton, pts: Vec[]): Vec[] {
  const a = (s.torso * Math.PI) / 180;
  const u: Vec = [Math.cos(a), Math.sin(a)];
  const f: Vec = [-u[1], u[0]];
  return pts.map(([pf, pu]) => [s.hip[0] + f[0] * pf + u[0] * pu, s.hip[1] + f[1] * pf + u[1] * pu]);
}

function smooth(pts: Vec[], closed = true): string {
  const n = pts.length;
  const get = (i: number) => pts[closed ? (i + n) % n : Math.max(0, Math.min(n - 1, i))];
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = get(i - 1), p1 = get(i), p2 = get(i + 1), p3 = get(i + 2);
    const c1: Vec = [p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6];
    const c2: Vec = [p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6];
    d += ` C${c1[0].toFixed(2)} ${c1[1].toFixed(2)} ${c2[0].toFixed(2)} ${c2[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d + (closed ? ' Z' : '');
}

function PropShape({ p }: { p: Prop }) {
  const s = { fill: 'var(--fig-prop)', stroke: 'none' };
  switch (p.kind) {
    case 'chair':
      return <g><rect x={p.x - 13} y={p.y} width={26} height={4} rx={1.5} {...s} /><rect x={p.x - 12} y={p.y + 4} width={3} height={FLOOR - p.y - 4} {...s} /><rect x={p.x + 9} y={p.y + 4} width={3} height={FLOOR - p.y - 4} {...s} /><rect x={p.x + 9} y={p.y - 26} width={3} height={26} {...s} /></g>;
    case 'table':
      return <g><rect x={p.x - 30} y={p.y} width={60} height={4} rx={1.5} {...s} /><rect x={p.x - 28} y={p.y + 4} width={3} height={FLOOR - p.y - 4} {...s} /><rect x={p.x + 25} y={p.y + 4} width={3} height={FLOOR - p.y - 4} {...s} /></g>;
    case 'step':
      return <rect x={p.x - 12} y={p.y} width={24} height={FLOOR - p.y} rx={1.5} {...s} />;
    case 'books':
      return <g><rect x={p.x - 6} y={p.y} width={12} height={FLOOR - p.y} rx={1} {...s} /></g>;
    case 'door':
      return <g><rect x={p.x} y={10} width={4} height={FLOOR - 10} {...s} /><circle cx={p.x - 1} cy={p.y} r={2.2} {...s} /></g>;
    case 'bar':
      return <g><rect x={p.x - 22} y={p.y - 1.5} width={44} height={3} rx={1.5} {...s} /></g>;
  }
}

export function FigureSvg({ s, anim }: { s: Skeleton; anim: Anim }) {
  const hi = new Set<Region>(anim.regions);
  const side = anim.side ?? 'both';
  const tone = (r: Region, which: 'near' | 'far') =>
    hi.has(r) && (side === 'both' || side === which) ? (which === 'near' ? 'var(--fig-hi)' : 'var(--fig-hi-far)') : which === 'near' ? 'url(#fig-g-near)' : 'url(#fig-g-far)';

  const arm = (which: 'near' | 'far') => {
    const [sh, el, wr] = s.arms[which];
    const hand = add(wr, Math.atan2(wr[1] - el[1], wr[0] - el[0]) * 180 / Math.PI, 3);
    const upperTone = hi.has('arms') || hi.has('shoulders') ? tone(hi.has('arms') ? 'arms' : 'shoulders', which) : tone('arms', which);
    return (
      <g>
        <path d={limb(sh, el, 5.2, 4.6, 3.3)} fill={upperTone} />
        <path d={limb(el, wr, 3.4, 3.4, 2.2)} fill={tone('arms', which)} />
        <circle cx={hand[0]} cy={hand[1]} r={2.6} fill={which === 'near' ? 'url(#fig-g-near)' : 'url(#fig-g-far)'} />
      </g>
    );
  };

  const leg = (which: 'near' | 'far') => {
    const [hp, kn, an, toe] = s.legs[which];
    const thighTone = hi.has('quads') ? tone('quads', which) : hi.has('hamstrings') ? tone('hamstrings', which) : tone('quads', which);
    return (
      <g>
        <path d={limb(hp, kn, 7.2, 6.6, 4.2)} fill={thighTone} />
        <path d={limb(kn, an, 4.2, 4.6, 2.6)} fill={tone('calves', which)} />
        <path d={limb(an, toe, 2.7, 2.6, 1.9)} fill={which === 'near' ? 'url(#fig-g-near)' : 'url(#fig-g-far)'} />
      </g>
    );
  };

  const torso = toWorld(s, [...TORSO_FRONT, ...TORSO_BACK]);

  return (
    <g>
      {(anim.props ?? []).filter((p) => p.kind === 'door' || p.kind === 'table' || p.kind === 'bar').map((p, i) => <PropShape key={i} p={p} />)}
      {leg('far')}
      {arm('far')}
      <path d={smooth(torso)} fill="url(#fig-g-near)" />
      {hi.has('glutes') && <path d={smooth(toWorld(s, GLUTES))} fill="url(#fig-g-hi)" />}
      {hi.has('chest') && <path d={smooth(toWorld(s, CHEST))} fill="url(#fig-g-hi)" />}
      {hi.has('back') && <path d={smooth(toWorld(s, BACK_UPPER))} fill="url(#fig-g-hi)" />}
      {hi.has('core') && <path d={smooth(toWorld(s, ABS))} fill="url(#fig-g-hi)" />}
      <path d={limb(s.shoulder, s.neck, 3.6, 3.2, 3)} fill="url(#fig-g-near)" />
      <circle cx={s.headC[0]} cy={s.headC[1]} r={6.3} fill="url(#fig-g-near)" />
      {leg('near')}
      {(anim.props ?? []).filter((p) => p.kind === 'chair' || p.kind === 'step' || p.kind === 'books').map((p, i) => <PropShape key={i} p={p} />)}
      {arm('near')}
    </g>
  );
}

/** Tight viewBox around both keyframes (and props), floor at the bottom, 3:2. */
function frame(anim: Anim): string {
  const pts: Vec[] = [];
  for (const p of [anim.a, anim.b]) {
    const s = solve(p);
    pts.push(s.hip, s.shoulder, s.headC, ...s.arms.near, ...s.arms.far, ...s.legs.near, ...s.legs.far);
  }
  for (const p of anim.props ?? []) pts.push([p.x - 30, p.y], [p.x + 30, p.y]);
  const pad = 12;
  let x0 = Math.min(...pts.map((p) => p[0])) - pad;
  let x1 = Math.max(...pts.map((p) => p[0])) + pad;
  let y0 = Math.min(...pts.map((p) => p[1])) - pad;
  const y1 = FLOOR + 6;
  let w = x1 - x0;
  let h = y1 - y0;
  if (w / h < 1.5) { const nw = h * 1.5; x0 -= (nw - w) / 2; w = nw; } else { const nh = w / 1.5; y0 = y1 - nh; h = nh; }
  return `${x0.toFixed(1)} ${y0.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
}

export function ExerciseFigure({ anim, className, paused }: { anim: Anim; className?: string; paused?: boolean }) {
  const [t, setT] = useState(0);
  const start = useRef<number | null>(null);
  useEffect(() => {
    if (paused) return;
    let raf = 0;
    const tick = (now: number) => {
      start.current ??= now;
      setT((now - start.current) / 1000);
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [paused]);
  const { pose, phase } = poseAt(anim, t);
  const s = solve(pose);
  const vb = useMemo(() => frame(anim), [anim]);
  return (
    <div className={className}>
      <svg viewBox={vb} className="w-full h-auto" role="img" aria-label="Exercise animation">
        <defs>
          <radialGradient id="fig-floor" cx="50%" cy="50%" r="50%"><stop offset="0%" stopColor="var(--fig-shadow)" /><stop offset="100%" stopColor="transparent" /></radialGradient>
          <linearGradient id="fig-g-near" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--fig-near-hi)" /><stop offset="100%" stopColor="var(--fig-near)" /></linearGradient>
          <linearGradient id="fig-g-far" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--fig-far)" /><stop offset="100%" stopColor="var(--fig-far-lo)" /></linearGradient>
          <linearGradient id="fig-g-hi" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="var(--fig-hi-hi)" /><stop offset="100%" stopColor="var(--fig-hi)" /></linearGradient>
        </defs>
        <ellipse cx={(s.hip[0] + s.shoulder[0]) / 2} cy={FLOOR + 1.5} rx={42} ry={3.5} fill="url(#fig-floor)" />
        <line x1={-50} x2={250} y1={FLOOR} y2={FLOOR} stroke="var(--fig-floor)" strokeWidth={1} />
        <g stroke="var(--fig-outline)" strokeWidth={0.9} strokeLinejoin="round">
          <FigureSvg s={s} anim={anim} />
        </g>
      </svg>
      <div className="mt-1 flex justify-center gap-4 text-[11px] text-muted">
        <span className={phase === 'down' ? 'text-accent font-semibold' : ''}>{anim.tempo[0]} s down</span>
        <span className={phase === 'hold-bottom' ? 'text-accent font-semibold' : ''}>pause</span>
        <span className={phase === 'up' ? 'text-accent font-semibold' : ''}>{anim.tempo[2]} s up</span>
      </div>
    </div>
  );
}
