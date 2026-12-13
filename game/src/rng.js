"use strict";
// Deterministic random source so a seed always deals the same morning.
function makeRng(seed) {
  let state = (seed >>> 0) || 1;
  return function nextRandom() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function seedFromUrl() {
  const params = new URLSearchParams(location.search);
  const raw = Number(params.get("seed"));
  return Number.isFinite(raw) && raw !== 0 ? raw : 20261214;
}
function shotFromUrl() {
  const params = new URLSearchParams(location.search);
  const shot = params.get("shot");
  return ["cast", "fight", "log"].includes(shot) ? shot : null;
}
function clamp(value, low, high) {
  return Math.max(low, Math.min(high, value));
}
function lerp(a, b, t) {
  return a + (b - a) * t;
}
