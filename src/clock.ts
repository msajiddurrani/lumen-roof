export const SINK = 240;
export const RISE = 820;
export const DEPTH = 0.27;

export const clamp = (x: number, a = 0, b = 1): number => Math.min(b, Math.max(a, x));

export const smooth = (a: number, b: number, x: number): number => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export interface TransitionState {
  night: number;
  target: number;
  from: number;
  start: number;
  queued: number | null;
  swapped: boolean;
  animating: boolean;
  k: number;
}

export interface FrameOutput {
  y: number;
  s: number;
  dip: number;
  k: number;
  k2: number;
  shouldSwap: boolean;
  finished: boolean;
}

export function createInitialState(): TransitionState {
  return {
    night: 1,
    target: 1,
    from: 1,
    start: -1e9,
    queued: null,
    swapped: true,
    animating: false,
    k: 1,
  };
}

export function stepTransition(state: TransitionState, now: number): FrameOutput {
  const d = now - state.start;
  let y = 0;
  let s = 0;
  let dip = 0;
  let k = state.k;
  let k2 = state.k;
  let shouldSwap = false;
  let finished = false;

  if (state.animating) {
    if (d < SINK) {
      const x = d / SINK;
      y = x * x * (3 - 2 * x) * DEPTH;
    } else {
      if (!state.swapped) {
        state.swapped = true;
        state.night = state.target;
        shouldSwap = true;
      }
      const x = clamp((d - SINK) / RISE);
      y = Math.pow(1 - x, 3.4) * DEPTH;
    }
    s = smooth(0, SINK * 0.92, d) * (1 - smooth(SINK + 70, SINK + RISE * 0.92, d));
    dip = smooth(30, 190, d) * (1 - smooth(330, 720, d));
    k = state.from + (state.target - state.from) * smooth(120, 520, d);
    k2 = state.from + (state.target - state.from) * smooth(340, 760, d);
    state.k = k;

    if (d >= SINK + RISE) {
      state.animating = false;
      state.k = state.target;
      k = state.target;
      k2 = state.target;
      y = 0;
      s = 0;
      dip = 0;
      finished = true;
    }
  }

  return { y, s, dip, k, k2, shouldSwap, finished };
}
