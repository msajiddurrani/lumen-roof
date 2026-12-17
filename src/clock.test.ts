import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createInitialState,
  stepTransition,
  SINK,
  RISE,
  DEPTH,
} from './clock.ts';

test('sinks to DEPTH at SINK and swaps house set at deepest point', () => {
  const state = createInitialState();
  state.target = 0;
  state.from = 1;
  state.start = 1000;
  state.swapped = false;
  state.animating = true;

  const midSink = stepTransition(state, 1000 + SINK / 2);
  assert.ok(midSink.y > 0 && midSink.y < DEPTH);
  assert.equal(midSink.shouldSwap, false);
  assert.equal(state.night, 1);

  const atSwap = stepTransition(state, 1000 + SINK);
  assert.equal(atSwap.shouldSwap, true);
  assert.equal(state.night, 0);
  assert.ok(Math.abs(atSwap.y - DEPTH) < 1e-6);
  assert.ok(atSwap.s > 0.9);
});

test('rises back to 0 and settles colors at SINK + RISE', () => {
  const state = createInitialState();
  state.target = 0;
  state.from = 1;
  state.start = 0;
  state.swapped = false;
  state.animating = true;

  stepTransition(state, SINK);
  const rising = stepTransition(state, SINK + RISE * 0.5);
  assert.ok(rising.y > 0 && rising.y < DEPTH);
  assert.ok(rising.k < 0.5);
  assert.ok(rising.k2 > rising.k);

  const end = stepTransition(state, SINK + RISE);
  assert.equal(end.finished, true);
  assert.equal(end.y, 0);
  assert.equal(end.s, 0);
  assert.equal(end.dip, 0);
  assert.equal(end.k, 0);
  assert.equal(end.k2, 0);
});
