import test from 'node:test';
import assert from 'node:assert/strict';
import { SPORTS, WORLDS, best, fly, range, speedAfter, G } from '../src/flight.js';

// Ranges from an independent solver (SciPy DOP853, tolerance 1e-10), same speeds as the paper.
const SCIPY = { badminton: 16.7, tabletennis: 17.3, basketball: 21.8, volleyball: 46.4, handball: 52.9, tennis: 85.7, football: 96.8, softball: 98.7, lacrosse: 146.7, baseball: 137.2, squash: 159.5, jaialai: 210.2, golf: 272.8 };
test('maximum ranges agree with an independent solver', () => {
  for (const s of SPORTS) { const r = best(s.vPaper || s.vmax, s.vt).range; assert.ok(Math.abs(r - SCIPY[s.id]) < 0.2, `${s.id} ${r}`); }
});
test("the paper's table is its closed-form approximation, which lands shorter than the full solution", () => {
  for (const s of SPORTS) {
    const v = s.vPaper || s.vmax, n = (v / s.vt) ** 2;
    const approx = (a) => 0.5 * (s.vt ** 2 / G) * Math.cos(a) * Math.log(1 + 4 * n * Math.sin(a));
    let m = 0; for (let a = 0.1; a < 0.8; a += 0.005) m = Math.max(m, approx(a));
    assert.ok(Math.abs(m / s.paper - 1) < 0.13, `${s.id}: ${m} vs ${s.paper}`);
    assert.ok(best(v, s.vt).range > m);
  }
});
test('a filmed clear, 58 m/s at 52 degrees, landed near 9 m; the model says 10.2', () => {
  assert.ok(Math.abs(range(58, 52 * Math.PI / 180, 6.7) - 10.17) < 0.05);
});
test('without air the range is v^2/g at 45 degrees', () => {
  for (const s of SPORTS) { const b = best(s.vmax, s.vt, { air: 0, g: G }); assert.ok(Math.abs(b.range / (s.vmax ** 2 / G) - 1) < 1e-3); assert.ok(Math.abs(b.angle - Math.PI / 4) < 0.01); }
});
test('halving the step changes nothing that matters: energy only falls', () => {
  for (const s of SPORTS) { let e = Infinity; for (const [, , y, v] of fly(s.vmax, 0.5, s.vt).slice(0, -1)) { const n = v * v / 2 + G * y; assert.ok(n <= e + 1e-6); e = n; } }
});
test('a steep fall ends at terminal speed', () => { const p = fly(150, 1.5, 6.7); assert.ok(Math.abs(p.at(-1)[3] - 6.7) < 0.05); });
test('flat flight follows the exponential law', () => {
  const p = fly(156.94, 0.02, 6.7, { air: 1, g: 1e-6 }).find((q) => q[1] >= 13.4);
  assert.ok(Math.abs(p[3] - speedAfter(156.94, p[1], 6.7)) < 0.05);
});
test('the page says eight of thirteen land within half a field of the far edge', () => {
  const near = SPORTS.filter((s) => Math.abs(best(s.vmax, s.vt).range / s.field - 1) <= 0.5).map((s) => s.id);
  assert.equal(near.length, 8, near.join());
});
test('numbers quoted on the page', () => {
  assert.equal(Math.round(best(SPORTS[0].vmax, SPORTS[0].vt).range), 17);
  assert.equal(Math.round(speedAfter(SPORTS[0].vmax, 13.4, SPORTS[0].vt) * 3.6), 30);

  const b = SPORTS[0];
  console.log('565 km/h: here', best(b.vmax, b.vt).range.toFixed(2), 'm; no air', best(b.vmax, b.vt, { air: 0, g: G }).range.toFixed(0), 'm; speed after 13.4 m', (speedAfter(b.vmax, 13.4, b.vt) * 3.6).toFixed(1), 'km/h');
  for (const w of WORLDS) console.log(w.name.padEnd(15), SPORTS.map((s) => `${s.id} ${best(s.vmax, s.vt, w).range.toFixed(0)}`).join(', '));
});
