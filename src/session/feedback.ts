// Rest-timer feedback: sound, vibration, and keeping the screen awake.

let ctx: AudioContext | null = null;

/** Must be called from a tap (browsers only allow audio after a user gesture). */
export function unlockAudio() {
  try {
    ctx ??= new AudioContext();
    if (ctx.state === 'suspended') ctx.resume();
  } catch {
    /* no audio available */
  }
}

/** Three short rising beeps. */
export function beep() {
  if (!ctx) return;
  const t0 = ctx.currentTime;
  [880, 880, 1320].forEach((freq, i) => {
    const osc = ctx!.createOscillator();
    const gain = ctx!.createGain();
    osc.type = 'sine';
    osc.frequency.value = freq;
    const start = t0 + i * 0.22;
    gain.gain.setValueAtTime(0.0001, start);
    gain.gain.exponentialRampToValueAtTime(0.5, start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.18);
    osc.connect(gain).connect(ctx!.destination);
    osc.start(start);
    osc.stop(start + 0.2);
  });
}

export function buzz() {
  try {
    navigator.vibrate?.([250, 120, 250, 120, 400]);
  } catch {
    /* not supported (e.g. iPhone) */
  }
}

let lock: WakeLockSentinel | null = null;

/** Keep the screen on during a session. Re-acquired when the app comes back to the foreground. */
export async function keepAwake(on: boolean) {
  try {
    if (on && !lock && 'wakeLock' in navigator) {
      lock = await navigator.wakeLock.request('screen');
      lock.addEventListener('release', () => { lock = null; });
    } else if (!on && lock) {
      await lock.release();
      lock = null;
    }
  } catch {
    /* denied or unsupported */
  }
}

export const fmtClock = (sec: number) => {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
};
