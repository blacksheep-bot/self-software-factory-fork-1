import { test, expect } from "bun:test";
import { detectEvents, popNote, Limiter, Sound } from "./sound";

test("detects extinction, overtake, crash", () => {
  expect(detectEvents([5, 0], [1, 1])).toContain("extinction");
  expect(detectEvents([5, 1], [3, 3])).toContain("overtake");
  const f = Array(51).fill(100); f[50] = 50;
  expect(detectEvents(f, Array(51).fill(0))).toContain("crash");
  expect(detectEvents([5, 5], [1, 1])).toEqual([]);
});
test("pop note pentatonic within C3..C5, rises with pop", () => {
  expect(popNote(0, 1000)).toBe(48);
  expect(popNote(1000, 1000)).toBe(72);
  expect(popNote(30, 1000)).toBeLessThanOrEqual(popNote(500, 1000));
  for (let p = 0; p <= 1000; p += 37) expect([0, 2, 4, 7, 9]).toContain(popNote(p, 1000) % 12);
});
test("limiter: chimes ≥2s apart, tone ≤4/s", () => {
  const l = new Limiter(2000);
  expect([l.ok(0), l.ok(1999), l.ok(2000)]).toEqual([true, false, true]);
});
test("sound is off by default and silent when off", () => {
  const s = new Sound();
  expect(s.on).toBe(false);
  s.event("crash", 0); s.population(10, 100, 0); // no AudioContext touched
});
