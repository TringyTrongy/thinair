import { SPORTS, WORLDS, best, speedAfter, G } from './flight.js';

const $ = (id) => document.getElementById(id);
const calm = matchMedia('(prefers-reduced-motion: reduce)');
const HIT = { badminton: 'badminton smash', tabletennis: 'table tennis smash', basketball: 'basketball throw', volleyball: 'volleyball spike', handball: 'handball throw', tennis: 'tennis serve', football: 'football shot', softball: 'softball hit', lacrosse: 'lacrosse shot', baseball: 'baseball hit', squash: 'squash drive', jaialai: 'jai alai throw', golf: 'golf drive' };

// ---- state ---------------------------------------------------------------

let sport = SPORTS[0], world = WORLDS[0], air = 1, g = G;
let shot = best(sport.vmax, sport.vt), view = null, t0 = performance.now(), queued = false, slide = 0;
/** Slider position to air fraction: the interesting part is near nothing. */
const toAir = (p) => (p <= 0 ? 0 : p ** 3);
const toPos = (a) => Math.cbrt(Math.min(1, a));

const metres = (m) => (m < 9.95 ? `${m.toFixed(1)} m` : m < 1000 ? `${Math.round(m)} m` : m < 9950 ? `${(m / 1000).toFixed(1)} km` : `${Math.round(m / 1000)} km`);
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));
const lum = (c) => { const [r, gg, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * gg + 0.0722 * b; };
const css = (c) => `rgb(${c.join(',')})`;

function colours() {
  const p = toPos(air), black = [6, 9, 18];
  const sky = world.id === 'mars' ? [222, 160, 110] : world.id === 'titan' ? [226, 142, 32] : p > 0.5 ? mix([36, 104, 166], [86, 184, 245], (p - 0.5) * 2) : mix(black, [36, 104, 166], p * 2);
  const ground = { mars: [150, 62, 30], titan: [104, 58, 14], moon: [92, 95, 101] }[world.id] || [168, 50, 26];
  return { sky, ground, ink: lum(sky) > 0.179 ? '#000' : '#fff' };
}

// ---- the stage -----------------------------------------------------------

const cv = $('c'), cx = cv.getContext('2d');
let W = 0, H = 0, groundY = 0, clear = 300; // clear: sky left under the headline
const wordsBox = () => { const q = document.createRange(), o = cv.getBoundingClientRect(); q.selectNodeContents(document.querySelector('.say')); let x = 0, y = 0; for (const b of q.getClientRects()) { if (b.width > W * 0.98) continue; x = Math.max(x, b.right - o.left); y = Math.max(y, b.bottom - o.top); } return [x + 12, y + 8]; };
function size() {
  const r = cv.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  W = r.width; H = r.height; cv.width = W * d; cv.height = H * d; cx.setTransform(d, 0, 0, d, 0, 0);
  groundY = H - document.querySelector('.deck').offsetHeight - 58;
  const say = document.querySelector('.say');
  clear = Math.max(90, groundY - say.offsetTop - say.offsetHeight - 6);
}
const left = () => Math.max(46, W * 0.075);
/** Pixels per metre that fits the shot, its field and its height. */
function fit() {
  const far = Math.max(shot.range, Math.min(sport.field, shot.range * 3)) * 1.06;
  return Math.min((W - left() - 84) / far, clear / Math.max(shot.top, 1.9));
}
const LANDMARKS = [ // real heights in metres
  { name: 'Qutub Minar', h: 72.5, draw: (x, w, h) => { cx.moveTo(x - w * .1, 0); cx.lineTo(x - w * .045, -h); cx.lineTo(x + w * .045, -h); cx.lineTo(x + w * .1, 0); }, at: 0.44 },
  { name: 'Eiffel Tower', h: 330, draw: (x, w, h) => { cx.moveTo(x - w * .19, 0); cx.quadraticCurveTo(x - w * .05, -h * .35, x - w * .012, -h * .92); cx.lineTo(x, -h); cx.lineTo(x + w * .012, -h * .92); cx.quadraticCurveTo(x + w * .05, -h * .35, x + w * .19, 0); cx.lineTo(x + w * .1, 0); cx.quadraticCurveTo(x, -h * .2, x - w * .1, 0); }, at: 0.62 },
  { name: 'Burj Khalifa', h: 828, draw: (x, w, h) => { const s = [[.085, 0], [.085, .22], [.062, .24], [.062, .42], [.042, .44], [.042, .6], [.024, .62], [.024, .76], [.008, .78], [.002, 1]]; s.forEach(([a, b], i) => cx[i ? 'lineTo' : 'moveTo'](x - w * a, -h * b)); [...s].reverse().forEach(([a, b]) => cx.lineTo(x + w * a, -h * b)); }, at: 0.84 },
  { name: 'Everest', h: 8849, draw: (x, w, h) => { cx.moveTo(x - w * 1.15, 0); cx.lineTo(x - w * .55, -h * .56); cx.lineTo(x - w * .4, -h * .5); cx.lineTo(x, -h); cx.lineTo(x + w * .3, -h * .58); cx.lineTo(x + w * .42, -h * .63); cx.lineTo(x + w * 1.1, 0); }, at: 0.6 },
];
function player(s, ink) { // drawn 1.75 m tall, racket arm up
  const u = 1.75 * s;
  if (u < 3) return;
  cx.save(); cx.translate(-u * 0.12, 0); cx.strokeStyle = cx.fillStyle = ink; cx.lineCap = cx.lineJoin = 'round';
  const l = (w, ...p) => { cx.lineWidth = u * w; cx.beginPath(); p.forEach(([x, y], i) => cx[i ? 'lineTo' : 'moveTo'](x * u, -y * u)); cx.stroke(); };
  l(0.105, [-0.17, 0.05], [-0.1, 0.27], [0, 0.5]); l(0.105, [0.17, 0.05], [0.12, 0.28], [0, 0.5]);
  l(0.17, [0, 0.53], [0.02, 0.75]); l(0.07, [0.02, 0.79], [-0.16, 0.7], [-0.24, 0.84]); l(0.075, [0.03, 0.79], [0.18, 0.9], [0.15, 1.08]);
  cx.beginPath(); cx.arc(0.035 * u, -0.925 * u, 0.075 * u, 0, 7); cx.fill();
  if (sport.id === 'badminton') { l(0.022, [0.15, 1.08], [0.24, 1.3]); cx.lineWidth = u * 0.025; cx.beginPath(); cx.ellipse(0.29 * u, -1.41 * u, 0.075 * u, 0.115 * u, 0.4, 0, 7); cx.stroke(); }
  cx.restore();
}
function nice(span) { const p = 10 ** Math.floor(Math.log10(span)); return [1, 2, 5, 10].map((m) => m * p).find((s) => span / s <= 6) || 10 * p; }
function draw(now) {
  queued = false;
  const want = fit();
  if (view === null || calm.matches) view = want;
  view = Math.min(view * (want / view) ** 0.14, clear / shot.top);
  if (Math.abs(want / view - 1) < 0.002) view = want;
  const s = view, { sky, ground, ink } = colours(), x0 = left();
  const root = document.documentElement.style;
  root.setProperty('--sky', css(sky)); root.setProperty('--on-sky', ink); root.setProperty('--ground', css(ground));
  cx.clearRect(0, 0, W, H);
  if (ink === '#fff') { // stars appear once the sky is dark
    const [wx, wy] = wordsBox(); // no stars behind the words
    cx.fillStyle = '#fff'; cx.globalAlpha = Math.max(0, 1 - toPos(air) * 2.4);
    for (let i = 0; i < 90; i++) { const a = Math.sin(i * 127.1) * 43758.5, b = Math.sin(i * 311.7) * 24634.6; const x = (a - Math.floor(a)) * W, y = (b - Math.floor(b)) * groundY; if (x > wx || y > wy) cx.fillRect(x, y, 1 + (i % 3), 1 + (i % 3)); }
    cx.globalAlpha = 1;
  }
  cx.save(); cx.translate(x0, groundY);
  // landmarks fade in as they come to a size worth seeing
  const span = (W - x0) / s;
  cx.font = '600 14px Onest'; cx.textAlign = 'center';
  for (const m of LANDMARKS) {
    const px = m.h * s;
    if (world.id === 'mars' || world.id === 'moon' || world.id === 'titan') { if (m.name !== 'Everest' && m.name !== 'Burj Khalifa') continue; }
    const a = Math.min(1, Math.max(0, (px - 14) / 30)) * Math.min(1, Math.max(0, (groundY * 0.95 - px) / 60));
    if (a <= 0) continue;
    const x = m.at * span * s;
    cx.globalAlpha = a * 0.24; cx.fillStyle = ink; cx.beginPath(); m.draw(x, px, px); cx.closePath(); cx.fill();
    cx.globalAlpha = a; if (px > 40) { const q = shot.path.reduce((a, b) => (Math.abs(b[1] * s - x) < Math.abs(a[1] * s - x) ? b : a)), hit = Math.abs(q[2] * s - px - 14) < 26 && Math.abs(q[1] * s - x) < 60; cx.fillText(m.name, x, hit ? -q[2] * s - 34 : -px - 9); }
  }
  cx.globalAlpha = 1;
  // ground
  cx.fillStyle = css(ground); cx.fillRect(-x0, 0, W, H - groundY);
  cx.fillStyle = '#fff'; cx.fillRect(-x0, 0, W, 3);
  const step = nice(span), chalk = '#fff';
  cx.textAlign = 'center'; cx.font = '700 14px Onest';
  for (let d = 0; d * s < W - x0 - 20; d += step) { cx.fillStyle = chalk; cx.fillRect(d * s - 1, 3, 2, 10); cx.fillText(d >= 1000 ? `${d / 1000} km` : `${d} m`, d * s, 30); }
  // the field, as fresh lime
  const f = sport.field * s;
  cx.fillStyle = '#ffd321'; cx.fillRect(0, -1, Math.max(3, f), 6);
  if (f > 90) { cx.font = '700 14px Onest'; cx.textAlign = 'left'; cx.fillText(sport.thing, 0, 48); }
  if (sport.id === 'badminton' && s > 6) { cx.fillStyle = ink; cx.fillRect(f / 2 - 1.5, -1.55 * s, 3, 1.55 * s); }
  // path
  const P = shot.path, T = shot.time, run = Math.min(2.6, 1 + T * 0.35) * 1000;
  const u = calm.matches ? 1 : Math.min(1, (now - t0) / run), tt = T * u;
  cx.strokeStyle = ink; cx.lineWidth = 4; cx.lineJoin = 'round'; cx.beginPath();
  let bx = 0, by = 0;
  for (let i = 0; i < P.length; i++) {
    let [t, x, y] = P[i];
    if (t > tt && i) { const [pt, px, py] = P[i - 1], q = (tt - pt) / (t - pt || 1); x = px + (x - px) * q; y = py + (y - py) * q; t = Infinity; }
    cx[i ? 'lineTo' : 'moveTo'](x * s, -y * s); bx = x; by = y;
    if (t === Infinity) break;
  }
  cx.stroke();
  player(s, ink);
  if (u >= 1) flag(shot.range * s, metres(shot.range), now - t0 - run, ink);
  cx.fillStyle = '#fff'; cx.strokeStyle = '#000'; cx.lineWidth = 3; cx.beginPath(); cx.arc(bx * s, -by * s - (u >= 1 ? 6 : 0), 8, 0, 7); cx.fill(); cx.stroke();
  cx.restore();
  if (u < 1 || view !== want || now - t0 - run < 500) ask();
}
function flag(x, label, age, ink) {
  const k = calm.matches ? 1 : 1 - (1 - Math.min(1, Math.max(0, age / 450))) ** 4;
  cx.save(); cx.translate(x, 0);
  cx.font = '400 17px Dela'; const w = cx.measureText(label).width + 28;
  const over = left() + x + w > W - 6, m = over ? -1 : 1; // near the edge, hang it the other way and above the arc
  const h = (over ? Math.max(74, Math.min(shot.top * view + 44, clear)) : 74) * k; cx.fillStyle = ink; cx.fillRect(-1.5, -h, 3, h);
  cx.beginPath(); cx.moveTo(1.5 * m, -h); cx.lineTo((1.5 + w * k) * m, -h); cx.lineTo((1.5 + (w - 10) * k) * m, -h + 15); cx.lineTo((1.5 + w * k) * m, -h + 30); cx.lineTo(1.5 * m, -h + 30); cx.closePath();
  cx.fillStyle = '#e4002b'; cx.fill();
  if (k > 0.9) { cx.fillStyle = '#fff'; cx.textAlign = 'left'; cx.fillText(label, over ? -w + 16 : 10, -h + 21); }
  cx.restore();
}
function ask() { if (!queued) { queued = true; requestAnimationFrame(draw); } }

// ---- words and controls --------------------------------------------------

function airWords() {
  if (air === 0) return 'none at all';
  if (air > 1.001) return `${air.toFixed(1)} times ours`;
  if (air > 0.995) return 'all of it';
  const p = air * 100; return `${p < 0.1 ? 'under 0.1' : p < 1 ? p.toFixed(1) : Math.round(p)}% of ours`;
}
let speak;
const away = () => ['mars', 'moon', 'titan'].includes(world.id);
function tell() {
  $('s1').textContent = `${/^[aeiou]/.test(HIT[sport.id]) ? 'An' : 'A'} ${HIT[sport.id]} lands`;
  $('num').textContent = metres(shot.range);
  const where = world.id === 'earth' ? '' : world.id === 'everest' ? ' on Everest' : ` ${world.id === 'moon' ? 'on the Moon' : world.id === 'mexico' ? 'in Mexico City' : 'on ' + world.name}`;
  $('s2').textContent = `away${where}.`;
  const kmh = Math.round(sport.vmax * 3.6), many = shot.range / sport.field, size = many > 3 ? `That is ${Math.round(many)} ${sport.thing}${/ch$/.test(sport.thing) ? 'es' : 's'} end to end.` : sport.id === 'golf' ? 'A long hole is about 225 m.' : `The ${sport.thing} is ${sport.field} m long.`;
  $('sub').textContent = `Hit at ${kmh} km/h, aimed to go as far as it can. ${size}`;
  clearTimeout(speak); speak = setTimeout(() => { $('heard').textContent = `${$('s1').textContent} ${metres(shot.range)} ${$('s2').textContent} Air: ${airWords()}.`; }, 700);
  $('airOut').textContent = airWords();
  $('drain').textContent = away() ? 'Back to Earth' : air === 0 ? 'Bring the air back' : 'Take the air away';
  $('air').value = Math.round(toPos(air) * 1000); $('air').setAttribute('aria-valuetext', airWords());
  for (const b of $('worlds').children) b.setAttribute('aria-pressed', b.dataset.id === world.id && (world.id !== 'earth' || air === 1));
  for (const b of $('sports').children) b.setAttribute('aria-pressed', b.dataset.id === sport.id);
  cv.setAttribute('aria-label', `Flight of the ball, to scale: ${metres(shot.range)} far, ${metres(shot.top)} high, ${shot.time.toFixed(1)} seconds in the air.`);
}
function update(replay, now) {
  shot = best(sport.vmax, sport.vt, { air, g });
  if (replay) t0 = performance.now(); else t0 = -1e6;
  tell(); if (seen) lanes(); else stale = true; now ? draw(now) : ask();
}
const env = () => ({ air, g });
function setAir(a) { if (world.id !== 'earth') { world = WORLDS[0]; g = world.g; } air = a; }
$('air').addEventListener('input', (e) => { slide++; setAir(e.target.value >= 999 ? 1 : toAir(e.target.value / 1000)); update(false); });
$('drain').addEventListener('click', () => {
  const me = ++slide;
  if (away()) { setAir(1); return update(true); }
  const from = toPos(air), to = air === 0 ? 1 : 0;
  if (calm.matches) { setAir(to); return update(false); }
  const s = performance.now(), D = 3200;
  const step = (now) => {
    if (me !== slide) return;
    const t = Math.min(1, (now - s) / D), e = t < 0.5 ? 2 * t * t : 1 - (2 - 2 * t) ** 2 / 2;
    const p = from + (to - from) * e;
    setAir(t >= 1 ? to : toAir(p)); update(t >= 1, now); // same frame as the headline
    if (t < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
});
const chip = (box, item, on) => { const b = document.createElement('button'); b.type = 'button'; b.textContent = item.name; b.dataset.id = item.id; b.onclick = () => { slide++; on(); b.scrollIntoView({ block: 'nearest', inline: 'center' }); update(true); }; box.append(b); };
WORLDS.forEach((w) => chip($('worlds'), w, () => { world = w; air = w.air; g = w.g; }));
SPORTS.forEach((s) => chip($('sports'), s, () => { sport = s; }));

// ---- every sport on one ruler --------------------------------------------

const order = [...SPORTS].sort((a, b) => a.field - b.field), rows = order.map((s, i) => {
  const d = document.createElement('div'); d.className = 'lane';
  d.innerHTML = '<span></span><div class="strip"><div class="field"></div><div class="flag"><i></i></div></div>';
  d.firstChild.textContent = s.name; $('lanes').append(d);
  return { s, field: d.querySelector('.field'), flag: d.querySelector('.flag'), text: d.querySelector('i') };
});
let laneSpan = 300, seen = false, stale = true; // thirteen searches a frame is too much for a phone, so only when on screen
new IntersectionObserver(([e]) => { seen = e.isIntersecting; if (seen && stale) { stale = false; lanes(); } }, { rootMargin: '200px' }).observe($('lanes'));
function lanes() {
  const r = rows.map(({ s }) => best(s.vmax, s.vt, env()).range);
  laneSpan = Math.max(240, ...r) * 1.04;
  rows.forEach((o, i) => {
    o.field.style.width = `${o.s.field / laneSpan * 100}%`; o.flag.style.left = `${r[i] / laneSpan * 100}%`;
    o.flag.classList.toggle('left', r[i] / laneSpan > 0.8); o.text.textContent = metres(r[i]);
  });
  const far = rows[r.indexOf(Math.max(...r))].s, near = rows[r.indexOf(Math.min(...r))].s;
  $('laneNote').textContent = `${air === 0 ? 'With no air' : air === 1 && world.id === 'earth' ? 'With all our air' : `With ${airWords().replace('% of ours', '% of our air').replace(' times ours', ' times our air')}`}${world.id === 'earth' ? '' : { mexico: ', in Mexico City', everest: ', on Everest', moon: ' and the Moon’s gravity', mars: ' and Mars’s gravity', titan: ' and Titan’s gravity' }[world.id]}, ${near.name.toLowerCase()} lands shortest at ${metres(Math.min(...r))} and ${far.name.toLowerCase()} goes furthest at ${metres(Math.max(...r))}.`;
}

// ---- strobe --------------------------------------------------------------

function strobe() {
  const c = $('strobe'), x = c.getContext('2d'), r = c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
  c.width = r.width * d; c.height = r.height * d; x.setTransform(d, 0, 0, d, 0, 0);
  const b = SPORTS[0], L = b.vt ** 2 / G, F = b.field, w = r.width, h = r.height, s = (w - 24) / F, dt = 0.02;
  const cross = (L / b.vmax) * (Math.exp(F / L) - 1), bare = F / b.vmax;
  const row = (y, pos, label, speeds) => {
    x.fillStyle = x.strokeStyle = '#fff'; x.lineWidth = 3;
    x.strokeRect(12, y - 2, F * s, 0); x.fillRect(12, y - 14, 3, 26); x.fillRect(12 + F * s - 3, y - 14, 3, 26);
    x.fillRect(12 + F * s / 2 - 1.5, y - 62, 3, 62);
    x.font = '700 16px Onest'; x.textAlign = 'left'; x.fillText(label, 12, y - 82);
    let last = -99; const small = w < 600, end = F - 1.2;
    for (let i = 0; ; i++) {
      const m = pos(i * dt); if (m > F) break;
      const px = 12 + m * s; if (small && speeds && i % 2 && i > 6) continue;
      x.save(); x.translate(px, y - 36); x.fillStyle = '#ffd321'; // a shuttle seen from the side, cork first
      x.beginPath(); x.arc(5, 0, 5, -1.57, 1.57); x.lineTo(-11, 9); x.lineTo(-11, -9); x.closePath(); x.fill(); x.restore();
      if (speeds && px - last > (small ? 46 : 74) && (m < end || pos((i + (small ? 2 : 1)) * dt) > F)) { x.fillStyle = '#fff'; x.font = '650 14px Onest'; x.textAlign = i ? 'center' : 'left'; x.fillText(`${Math.round(speedAfter(b.vmax, m, b.vt) * 3.6)}${i ? '' : ' km/h'}`, px, y + 30); last = px + (i ? 0 : 22); }
    }
  };
  row(h * 0.4, (t) => L * Math.log(1 + b.vmax * t / L), 'With air', true);
  row(h * 0.9, (t) => b.vmax * t, 'Without air', false);
  const end = Math.round(speedAfter(b.vmax, F, b.vt) * 3.6);
  c.setAttribute('aria-label', `With air the shuttle slows from 565 to ${end} km/h across the court. Without air it does not slow.`);
  $('strobeNote').textContent = `With air, a flat smash takes ${(cross * 1000).toFixed(0)} ms to cross the court and arrives at ${end} km/h. Without air it would take ${(bare * 1000).toFixed(0)} ms, and no time to react. A player 9 m away gets ${((L / b.vmax) * (Math.exp(9 / L) - 1) * 1000).toFixed(0)} ms with air and ${(9 / b.vmax * 1000).toFixed(0)} ms without.`;
}

addEventListener('resize', () => { size(); view = fit(); ask(); strobe(); });
size(); update(true); strobe();
document.fonts.ready.then(() => { size(); view = fit(); ask(); strobe(); });
