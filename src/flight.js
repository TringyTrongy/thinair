// Flight of a ball with quadratic drag. SI units throughout.
//
// The drag deceleration is v^2 / L, where L = terminal speed^2 / g is the distance
// over which a ball loses most of its speed. L depends on the ball and the air,
// not on gravity, so another world only needs its own density and gravity.

export const G = 9.81;

// Texier, Cohen, Quere, Clanet, "On the size of sports fields",
// New J. Phys. 16 (2014) 033039, Table 1. vmax: record speed. vt: terminal speed.
// paper: the maximum range printed in the table, kept for the tests.
export const SPORTS = [
  { id: 'badminton', name: 'Badminton', field: 13.4, vmax: 565 / 3.6, vPaper: 137, vt: 6.7, paper: 14, thing: 'court' },
  { id: 'tabletennis', name: 'Table tennis', field: 2.7, vmax: 32, vt: 10, paper: 12, thing: 'table' },
  { id: 'basketball', name: 'Basketball', field: 28, vmax: 16, vt: 31, paper: 20, thing: 'court' },
  { id: 'volleyball', name: 'Volleyball', field: 18, vmax: 37, vt: 20, paper: 36, thing: 'court' },
  { id: 'handball', name: 'Handball', field: 40, vmax: 27, vt: 36, paper: 45, thing: 'court' },
  { id: 'tennis', name: 'Tennis', field: 24, vmax: 73, vt: 22, paper: 67, thing: 'court' },
  { id: 'football', name: 'Football', field: 100, vmax: 51, vt: 30, paper: 75, thing: 'pitch' },
  { id: 'softball', name: 'Softball', field: 76, vmax: 47, vt: 33, paper: 80, thing: 'field' },
  { id: 'lacrosse', name: 'Lacrosse', field: 100, vmax: 50, vt: 48, paper: 110, thing: 'field' },
  { id: 'baseball', name: 'Baseball', field: 110, vmax: 54, vt: 40, paper: 111, thing: 'field' },
  { id: 'squash', name: 'Squash', field: 9.75, vmax: 78, vt: 34, paper: 113, thing: 'court', walls: true },
  { id: 'jaialai', name: 'Jai alai', field: 54, vmax: 83, vt: 41, paper: 152, thing: 'court', walls: true },
  { id: 'golf', name: 'Golf', field: 225, vmax: 91, vt: 48, paper: 214, thing: 'long hole' },
];
/** air: density relative to sea level. g: m/s^2. */
export const WORLDS = [
  { id: 'earth', name: 'Sea level', air: 1, g: 9.81 },
  { id: 'mexico', name: 'Mexico City', air: 0.80, g: 9.78 },
  { id: 'everest', name: 'Everest summit', air: 0.39, g: 9.77 },
  { id: 'mars', name: 'Mars', air: 0.016, g: 3.73 },
  { id: 'moon', name: 'Moon', air: 0, g: 1.62 },
  { id: 'titan', name: 'Titan', air: 4.4, g: 1.35 },
];

/**
 * Fly from the ground at speed v and angle a. Returns [[t, x, y, speed], ...] ending
 * exactly at the ground. Fourth-order Runge-Kutta with a step tied to the shortest
 * time scale in the problem.
 */
export function fly(v, a, vt, { air = 1, g = G } = {}) {
  const k = (air * G) / (vt * vt); // 1 / L
  const f = ([, , vx, vy]) => { const s = Math.hypot(vx, vy); return [vx, vy, -k * s * vx, -g - k * s * vy]; };
  let s = [0, 0, v * Math.cos(a), v * Math.sin(a)], t = 0;
  const out = [[0, 0, 0, v]];
  for (let i = 0; i < 20000; i++) {
    const sp = Math.hypot(s[2], s[3]);
    const h = Math.min(0.02 * (v * Math.sin(a) / g || 0.01) + 1e-4, k > 0 ? 0.04 / (k * sp) : Infinity, 0.25);
    const add = (q, m) => s.map((c, j) => c + q[j] * m);
    const k1 = f(s), k2 = f(add(k1, h / 2)), k3 = f(add(k2, h / 2)), k4 = f(add(k3, h));
    const n = s.map((c, j) => c + (h / 6) * (k1[j] + 2 * k2[j] + 2 * k3[j] + k4[j]));
    if (n[1] <= 0) {
      const u = s[1] / (s[1] - n[1]);
      out.push([t + h * u, s[0] + (n[0] - s[0]) * u, 0, Math.hypot(n[2], n[3])]);
      return out;
    }
    s = n; t += h;
    out.push([t, s[0], s[1], Math.hypot(s[2], s[3])]);
  }
  return out;
}
export const range = (v, a, vt, w) => fly(v, a, vt, w).at(-1)[1];

/** The angle that goes furthest, by golden-section search, and the flight itself. */
export function best(v, vt, w) {
  let lo = 0.1, hi = Math.PI / 4 + 0.02;
  const q = (Math.sqrt(5) - 1) / 2;
  let a = hi - q * (hi - lo), b = lo + q * (hi - lo), fa = range(v, a, vt, w), fb = range(v, b, vt, w);
  while (hi - lo > 0.002) {
    if (fa > fb) { hi = b; b = a; fb = fa; a = hi - q * (hi - lo); fa = range(v, a, vt, w); }
    else { lo = a; a = b; fa = fb; b = lo + q * (hi - lo); fb = range(v, b, vt, w); }
  }
  const angle = (lo + hi) / 2, path = fly(v, angle, vt, w);
  return { angle, path, range: path.at(-1)[1], time: path.at(-1)[0], top: Math.max(...path.map((p) => p[2])) };
}
/** Speed left after a flat flight of s metres (gravity ignored). */
export const speedAfter = (v, s, vt, air = 1) => v * Math.exp((-s * air * G) / (vt * vt));
