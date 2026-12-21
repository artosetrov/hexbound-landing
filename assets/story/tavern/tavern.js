// The living tavern, as it ships in the game (Tavern v2, 2026-11-17).
// One painted hall plus the same cut-out layers the app animates: hanging props in a
// draught, hands, blinks, candlelight in five zones, the crystal ball, a spider.
// Coordinates are background pixels (1536 x 2752), the same numbers as
// TavernSceneLife.swift. Port of the web pilot "Таверна — живой пилот".
(() => {
  const canvas = document.getElementById('tavern-live');
  if (!canvas) return;
  const stage = canvas.parentElement, ctx = canvas.getContext('2d');
  const BASE = '/assets/story/tavern/';
  const SCENE = { w: 1536, h: 2752 };
  const ZONES = {
    chandelier: { x: 71, y: 0, w: 1395, h: 1256 }, wallcandle: { x: 70, y: 0, w: 1068, h: 1579 },
    table: { x: 71, y: 591, w: 1394, h: 2115 }, ball: { x: 864, y: 1020, w: 529, h: 594 }, floor: { x: 71, y: 1680, w: 1394, h: 1072 },
  };
  const BLINKS = {
    trickster: { x: 384, y: 1625, w: 89, h: 59 }, veteran: { x: 810, y: 1618, w: 59, h: 49 },
    miner: { x: 1120, y: 1630, w: 105, h: 57 }, fortuna: { x: 1100, y: 1076, w: 93, h: 53 },
  };
  const WHEEL = { cx: 1232, cy: 935, r: 150 };
  const FORTUNA_FRONT = { x: 1040, y: 880, w: 420, h: 295 };
  const COIN_REST = { x: 540, y: 1686 };
  const PROPS = {
    chand:   { file: 'part-chandelier',  x: 595,  y: 295, w: 380, h: 280, px: 791,  py: 300 },
    hook:    { file: 'part-hook-chain',  x: 484,  y: 247, w: 52,  h: 326, px: 510,  py: 252 },
    mace:    { file: 'part-morning-star', x: 1020, y: 247, w: 165, h: 406, px: 1100, py: 256 },
    pennant: { file: 'part-pennant',     x: 260,  y: 895, w: 97,  h: 206, px: 316,  py: 900 },
    medal:   { file: 'part-medal',       x: 172,  y: 936, w: 74,  h: 146, px: 208,  py: 938 },
  };
  const SWING = {
    medal:   { idle: [0.5, 2.3], gust: [0.00, -6.0, 1.0, 1.3] },
    pennant: { idle: [0.6, 2.7], gust: [0.08, -5.0, 1.3, 1.6] },
    hook:    { idle: [0.4, 3.3], gust: [0.25, -3.5, 1.9, 2.5] },
    chand:   { idle: [0.25, 5.3], gust: [0.35, -1.8, 2.8, 3.2] },
    mace:    { idle: [0.5, 3.9], gust: [0.55, -3.5, 2.3, 2.8] },
  };
  const HANDS = {
    trick:  { file: 'part-hand-trickster',     x: 502,  y: 1676, w: 88,  h: 183, px: 527,  py: 1840 },
    vet:    { file: 'part-hand-veteran',       x: 870,  y: 1704, w: 85,  h: 130, px: 887,  py: 1820 },
    fortL:  { file: 'part-hand-fortuna-left',  x: 993,  y: 1221, w: 100, h: 74,  px: 1077, py: 1275 },
    fortR:  { file: 'part-hand-fortuna-right', x: 1116, y: 1256, w: 138, h: 64,  px: 1240, py: 1280 },
    keeper: { file: 'part-hand-keeper',        x: 492,  y: 921,  w: 109, h: 114, px: 502,  py: 967 },
  };
  const SPIDER = { ax: 391, ay: 336, w: 56, h: 63 };
  const BALL = { x: 1112, y: 1347, r: 27 };
  const FLAMES = [[620, 452], [683, 428], [789, 431], [894, 431], [959, 452], [717, 476], [858, 476], [377, 728]];
  const CHAND_FLAMES = 7;
  const GLINTS = {
    ore: [[1060, 2030], [1120, 2008], [1190, 2042], [1150, 2050]], shield: [[226, 780], [190, 830]], helmet: [[329, 1421]],
    tankard: [[600, 962]], coins: [[495, 1995], [470, 2010]], tokens: [[601, 2037], [696, 2048]],
  };
  const HITS = [
    { id: 'fortuna', cx: 1232, cy: 935, rx: 160, ry: 160 }, { id: 'fortuna', cx: 1180, cy: 1260, rx: 190, ry: 230 },
    { id: 'keeper', cx: 590, cy: 880, rx: 110, ry: 170 },
    { id: 'stash', cx: 220, cy: 860, rx: 160, ry: 240 }, { id: 'stash', cx: 290, cy: 1450, rx: 210, ry: 150 },
    { id: 'trick', cx: 390, cy: 1820, rx: 230, ry: 290 }, { id: 'vet', cx: 790, cy: 1800, rx: 165, ry: 260 },
    { id: 'miner', cx: 1210, cy: 1820, rx: 200, ry: 290 },
  ];
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const files = { base: 'bg', coin: 'coin', wheel: 'wheel', pointer: 'pointer', fortunaFront: 'fortuna-front', spider: 'spider' };
  for (const k of Object.keys(ZONES)) files['z_' + k] = 'light-' + k;
  for (const k of Object.keys(BLINKS)) files['b_' + k] = 'blink-' + k;
  for (const [k, h] of Object.entries(HANDS)) files['h_' + k] = h.file;
  for (const [k, h] of Object.entries(PROPS)) files['p_' + k] = h.file;
  const img = {};
  const load = (k, f) => new Promise((res, rej) => { const i = new Image(); i.decoding = 'async'; i.onload = () => { img[k] = i; res(); }; i.onerror = rej; i.src = BASE + f + '.webp'; });

  let L = { s: 1, ox: 0, oy: 0, dpr: 1 };
  function layout() {
    const r = stage.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2);
    const s = Math.max(r.width / SCENE.w, r.height / SCENE.h);
    L = { s, ox: (r.width - SCENE.w * s) / 2, oy: (r.height - SCENE.h * s) / 2, dpr };
    canvas.width = Math.round(r.width * dpr); canvas.height = Math.round(r.height * dpr);
  }
  const rnd = (a, b) => a + Math.random() * (b - a);
  const clamp01 = v => Math.max(0, Math.min(1, v));
  const easeOut = p => 1 - Math.pow(1 - p, 3);
  const smooth = p => p * p * (3 - 2 * p);
  const deg = d => d * Math.PI / 180;
  const pose = (r = 0, dx = 0, dy = 0) => ({ r: deg(r), dx, dy });
  // scene clock: runs only while the tavern is on screen
  let clock = 0, last = 0, running = false;
  const now = () => clock;

  // light
  const candle = (t, seed, speed) => Math.sin(t * 1.7 * speed + seed) * 0.09 + Math.sin(t * 4.3 * speed + seed * 2.1) * 0.06
    + Math.sin(t * 9.1 * speed + seed * 3.7) * 0.035 + Math.sin(t * 17.3 * speed + seed * 1.3) * 0.015;
  const draughts = { chandelier: { until: 0, depth: 0, next: rnd(3, 8) }, wallcandle: { until: 0, depth: 0, next: rnd(2, 6) } };
  function draught(name, t) {
    const d = draughts[name];
    if (t > d.next) { d.until = t + rnd(0.12, 0.35); d.depth = rnd(0.08, 0.2); d.next = t + rnd(3, 9); }
    if (t < d.until) { const k = 1 - Math.abs((d.until - t) / 0.35 - 0.5) * 2; return d.depth * Math.max(0, k); }
    return 0;
  }
  const ballFlare = { start: -10 };
  const gust = { start: -100, next: rnd(3, 6) };
  function gustTick(t) { if (reduceMotion || t < gust.next) return; gust.start = t; gust.next = t + rnd(12, 22); smokeFrom(t); }
  function gustEnv(t, delay) { const e = t - gust.start - delay; return e < 0 || e > 1.2 ? 0 : Math.sin(e / 1.2 * Math.PI); }
  function propAngle(k, t) {
    if (reduceMotion) return 0;
    const sw = SWING[k], [ia, ip] = sw.idle, [d, a, T, tau] = sw.gust;
    let dg = ia * Math.sin(t * Math.PI * 2 / ip + ip);
    const e = t - gust.start - d;
    if (e > 0 && e < tau * 5) dg += a * Math.exp(-e / tau) * Math.sin(e * Math.PI * 2 / T);
    return deg(dg);
  }
  function drawProp(k, r) {
    const h = PROPS[k];
    ctx.save(); ctx.translate(h.px, h.py); ctx.rotate(r);
    ctx.drawImage(img['p_' + k], h.x - h.px, h.y - h.py, h.w, h.h); ctx.restore();
  }
  const rotAbout = (x, y, px, py, r) => { const c = Math.cos(r), s = Math.sin(r); return [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]; };
  let chandR = 0;
  const smokes = [];
  function smokeFrom(t) {
    [0, 1, 2, 3, 4, 5, 6].sort(() => Math.random() - 0.5).slice(0, 2).forEach((i, j) => smokes.push({ i, start: t + 0.35 + j * 0.25, dur: 2.4 }));
  }
  function drawSmoke(t) {
    for (let n = smokes.length - 1; n >= 0; n--) {
      const sm = smokes[n], p = (t - sm.start) / sm.dur;
      if (p < 0) continue;
      if (p >= 1) { smokes.splice(n, 1); continue; }
      const [fx, fy] = FLAMES[sm.i], [x0, y0] = rotAbout(fx, fy - 10, PROPS.chand.px, PROPS.chand.py, chandR);
      for (let b = 0; b < 4; b++) {
        const q = p - b * 0.07; if (q <= 0) continue;
        const x = x0 + 22 * q + 4 * Math.sin(q * 9 + b), y = y0 - 75 * q, r = 4 + 15 * q, a = 0.28 * (1 - q) * Math.min(1, q * 8);
        const g = ctx.createRadialGradient(x, y, 0, x, y, r);
        g.addColorStop(0, `rgba(200,190,210,${a})`); g.addColorStop(1, 'rgba(200,190,210,0)');
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
      }
    }
  }
  // spider
  const spider = { start: -1, next: rnd(4, 8), depth: 130, hang: 3, up: 2.2, flee: false };
  const DOWN = 1.8;
  function spiderState(t) {
    if (!reduceMotion && spider.start < 0 && t >= spider.next) { spider.start = t; spider.depth = rnd(105, 150); spider.hang = rnd(2.2, 3.6); spider.up = 2.2; spider.flee = false; }
    if (spider.start < 0) return null;
    const e = t - spider.start, end = DOWN + spider.hang + spider.up;
    if (e >= end) { spider.start = -1; spider.next = t + rnd(15, 30); return null; }
    let len, sway = 0;
    if (e < DOWN) len = spider.depth * easeOut(e / DOWN);
    else if (e < DOWN + spider.hang) { len = spider.depth + 2 * Math.sin((e - DOWN) * 5); sway = 2.5 * Math.sin((e - DOWN) * 2.4) * Math.exp(-(e - DOWN) / 3); }
    else { const k = (e - DOWN - spider.hang) / spider.up; len = spider.depth * (1 - k * k); }
    const r = deg(sway);
    return { x: SPIDER.ax + len * Math.sin(r), y: SPIDER.ay + len * Math.cos(r), r: -r, a: Math.min(1, len / 25) };
  }
  function scareSpider(t) {
    if (spider.start < 0 || spider.flee) return false;
    const st = spiderState(t); if (!st) return false;
    spider.flee = true; spider.depth = Math.max(0, st.y - SPIDER.ay); spider.hang = 0; spider.up = 0.55; spider.start = t - DOWN;
    return true;
  }
  function drawSpider(t) {
    const st = spiderState(t); if (!st) return;
    ctx.globalAlpha = st.a; ctx.strokeStyle = 'rgba(225,220,235,0.55)'; ctx.lineWidth = 1.3;
    ctx.beginPath(); ctx.moveTo(SPIDER.ax, SPIDER.ay); ctx.lineTo(st.x, st.y); ctx.stroke();
    ctx.save(); ctx.translate(st.x, st.y); ctx.rotate(st.r); ctx.drawImage(img.spider, -SPIDER.w / 2, -4, SPIDER.w, SPIDER.h); ctx.restore();
    ctx.globalAlpha = 1;
  }
  function levels(t) {
    const flare = Math.max(0, 1 - (t - ballFlare.start) / 1.6);
    if (reduceMotion) return { chandelier: .85, wallcandle: .85, table: .85, ball: Math.max(.8, flare), floor: .85 };
    const ch = .84 + candle(t, 0.7, 1) - draught('chandelier', t) - 0.22 * gustEnv(t, 0.3);
    const chLag = .84 + candle(t - 0.06, 0.7, 1) * 0.8 - draught('chandelier', t - 0.04) * 0.8 - 0.18 * gustEnv(t, 0.34);
    const wc = .82 + candle(t, 4.1, 1.35) * 1.3 - draught('wallcandle', t) - 0.2 * gustEnv(t, 0);
    const ball = .62 + 0.28 * (0.5 + 0.5 * Math.sin(t * 1.25)) + 0.04 * Math.sin(t * 6.1);
    return { chandelier: ch, wallcandle: wc, table: chLag, ball: Math.max(ball, flare), floor: .82 + candle(t - 0.1, 0.7, 1) * 0.7 - draught('chandelier', t - 0.08) * 0.6 };
  }
  // blinks
  const blinks = {};
  for (const k of Object.keys(BLINKS)) blinks[k] = { next: rnd(1, 5), start: -1, hold: 0.13, wink: false };
  function blinkAlpha(k, t) {
    const b = blinks[k];
    if (reduceMotion && !b.wink) return 0;
    if (b.start < 0 && t >= b.next) { b.start = t; b.hold = b.wink ? 0.45 : 0.13; }
    if (b.start < 0) return 0;
    const e = t - b.start, ramp = 0.045, total = ramp * 2 + b.hold;
    if (e > total) { b.start = -1; b.wink = false; b.next = t + (Math.random() < 0.15 ? 0.32 : rnd(3.5, 8)); return 0; }
    if (e < ramp) return e / ramp;
    if (e > ramp + b.hold) return 1 - (e - ramp - b.hold) / ramp;
    return 1;
  }
  const wink = k => { const b = blinks[k]; b.wink = true; b.start = -1; b.next = now(); };
  // the Trickster's coin rides on his fist
  const WIND = 0.2, SNAP = 0.12, CATCH = 0.3;
  const coin = { next: rnd(2.5, 5), start: -1, dur: 0.78, height: 85, turns: 3 };
  function flipCoin(t) { coin.start = t; coin.dur = 0.78; coin.height = 85; coin.turns = 3; }
  function trickPose(t) {
    const m = reduceMotion ? 0 : 1;
    const idle = pose(m * (1.1 * Math.sin(t * 1.85) + 0.4 * Math.sin(t * 4.7)), 0, m * 0.6 * Math.sin(t * 1.85 + 1));
    if (coin.start < 0) return idle;
    const e = t - coin.start, land = WIND + coin.dur;
    let r = 0, dy = 0;
    if (e < WIND) { const k = smooth(e / WIND); r = -5 * k; dy = 4 * k; }
    else if (e < WIND + SNAP) { const k = smooth((e - WIND) / SNAP); r = -5 + 9 * k; dy = 4 - 7 * k; }
    else if (e < land) { const k = Math.min(1, (e - WIND - SNAP) / 0.35); r = 4 * (1 - smooth(k)); dy = -3 * (1 - smooth(k)); }
    else if (e < land + CATCH) { const k = (e - land) / CATCH; r = 3 * Math.sin(k * Math.PI); dy = 3 * Math.sin(k * Math.PI); }
    return pose(idle.r * 180 / Math.PI * 0.3 + r, 0, dy);
  }
  function onHand(hp, x, y) {
    const h = HANDS.trick, c = Math.cos(hp.r), s = Math.sin(hp.r), vx = x - h.px, vy = y - h.py;
    return { x: h.px + vx * c - vy * s + hp.dx, y: h.py + vx * s + vy * c + hp.dy };
  }
  function coinState(t, hp) {
    if (!reduceMotion && coin.start < 0 && t >= coin.next) flipCoin(t);
    const rest = onHand(hp, COIN_REST.x, COIN_REST.y);
    if (coin.start < 0) return { x: rest.x, y: rest.y, sy: 1 };
    const e = t - coin.start, p = (e - WIND) / coin.dur;
    if (e >= WIND + coin.dur + CATCH) { coin.start = -1; coin.next = t + rnd(4, 8); }
    if (p <= 0 || p >= 1) return { x: rest.x, y: rest.y, sy: 1 };
    const spin = Math.cos(p * coin.turns * Math.PI * 2);
    return { x: rest.x + Math.sin(p * Math.PI) * 6, y: rest.y - 4 * p * (1 - p) * coin.height, sy: Math.max(0.08, Math.abs(spin)) * (spin < 0 ? -1 : 1) };
  }
  const vetBeat = { start: -1, n: 3, next: rnd(3, 6) };
  const BEAT = 0.4;
  function vetPose(t) {
    if (!reduceMotion && vetBeat.start < 0 && t >= vetBeat.next) { vetBeat.start = t; vetBeat.n = Math.random() < 0.5 ? 2 : 3; }
    let r = reduceMotion ? 0 : 0.8 * Math.sin(t * 1.5), dy = 0;
    if (vetBeat.start >= 0) {
      const e = t - vetBeat.start;
      if (e >= vetBeat.n * BEAT) { vetBeat.start = -1; vetBeat.next = t + rnd(5, 9); }
      else { const k = Math.sin((e % BEAT) / BEAT * Math.PI); r += -6 * k; dy = 3 * k; }
    }
    return pose(r, 0, dy);
  }
  const fort = { phase: rnd(0, 6), last: 0 };
  function fortunaPoses(t) {
    if (reduceMotion) return { fortL: pose(), fortR: pose() };
    const flare = Math.max(0, 1 - (t - ballFlare.start) / 1.6);
    fort.phase += Math.max(0, Math.min(0.1, t - fort.last)) * (2.25 * (1 + flare * 1.2)); fort.last = t;
    const a = fort.phase, amp = 1 + flare * 1.3, lift = -5 * Math.sin(Math.min(1, flare) * Math.PI / 2);
    return {
      fortL: pose(2.5 * amp * Math.sin(a), 2.2 * amp * Math.sin(a + 1), 1.6 * Math.sin(a * 1.3) + lift),
      fortR: pose(-2.5 * amp * Math.sin(a + 1.9), -2.2 * amp * Math.sin(a + 2.9), 1.6 * Math.sin(a * 1.3 + 2) + lift),
    };
  }
  const wipe = { start: -1, dur: 1.8, next: rnd(1.5, 4) };
  function keeperPose(t) {
    if (!reduceMotion && wipe.start < 0 && t >= wipe.next) wipe.start = t;
    let r = reduceMotion ? 0 : 0.5 * Math.sin(t * 0.9), dy = 0;
    if (wipe.start >= 0) {
      const e = t - wipe.start;
      if (e >= wipe.dur) { wipe.start = -1; wipe.next = t + rnd(3.5, 7); }
      else { const env = Math.sin(e / wipe.dur * Math.PI), w = e * Math.PI * 2 * 2.6; r += 4 * env * Math.sin(w); dy = 2.5 * env * Math.cos(w); }
    }
    return pose(r, 0, dy);
  }
  function drawHand(k, p) {
    const h = HANDS[k];
    ctx.save(); ctx.translate(h.px + p.dx, h.py + p.dy); ctx.rotate(p.r);
    ctx.drawImage(img['h_' + k], h.x - h.px, h.y - h.py, h.w, h.h); ctx.restore();
  }
  // the wheel hangs still behind Fortuna; its corner is COMING SOON in the store build
  const wheelAngle = rnd(0, Math.PI * 2);
  // glints and the crystal ball
  const glints = [];
  function glint(group, stagger = 0) {
    const t = now();
    GLINTS[group].forEach((p, i) => glints.push({ x: p[0] + rnd(-4, 4), y: p[1] + rnd(-4, 4), start: t + i * stagger, dur: rnd(0.5, 0.8), size: rnd(14, 22) }));
  }
  let nextIdleGlint = rnd(2, 4);
  function idleGlints(t) {
    if (reduceMotion || t < nextIdleGlint) return;
    const gs = Object.keys(GLINTS), g = gs[Math.floor(rnd(0, gs.length))], p = GLINTS[g][Math.floor(rnd(0, GLINTS[g].length))];
    glints.push({ x: p[0], y: p[1], start: t, dur: rnd(0.55, 0.8), size: rnd(12, 18) });
    nextIdleGlint = t + rnd(2.2, 4.5);
  }
  function drawStar(x, y, size, a) {
    const g = ctx.createRadialGradient(x, y, 0, x, y, size * 0.6);
    g.addColorStop(0, `rgba(255,244,210,${0.9 * a})`); g.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, size * 0.6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = `rgba(255,248,225,${a})`;
    for (const [w, h] of [[size * 0.09, size], [size, size * 0.09]]) {
      ctx.beginPath(); ctx.moveTo(x - w, y); ctx.lineTo(x, y - h); ctx.lineTo(x + w, y); ctx.lineTo(x, y + h); ctx.closePath(); ctx.fill();
    }
  }
  function drawBall(t) {
    const flare = Math.max(0, 1 - (t - ballFlare.start) / 1.6), speed = reduceMotion ? 0 : 0.6 + flare * 4;
    ctx.save(); ctx.beginPath(); ctx.arc(BALL.x, BALL.y, BALL.r, 0, Math.PI * 2); ctx.clip();
    ctx.globalCompositeOperation = 'lighter';
    for (const [ph, col] of [[0, 'rgba(170,110,255,'], [2.1, 'rgba(90,200,220,'], [4.2, 'rgba(220,120,220,']]) {
      const a = t * speed + ph, bx = BALL.x + Math.cos(a) * BALL.r * 0.45, by = BALL.y + Math.sin(a * 1.3) * BALL.r * 0.35;
      const g = ctx.createRadialGradient(bx, by, 0, bx, by, BALL.r * 0.75), k = 0.22 + flare * 0.5;
      g.addColorStop(0, col + k + ')'); g.addColorStop(1, col + '0)');
      ctx.fillStyle = g; ctx.fillRect(BALL.x - BALL.r, BALL.y - BALL.r, BALL.r * 2, BALL.r * 2);
    }
    ctx.restore();
  }
  function drawFlames(t) {
    ctx.globalCompositeOperation = 'lighter';
    FLAMES.forEach(([fx, fy], i) => {
      const lean = 7 * gustEnv(t, i < CHAND_FLAMES ? 0.3 : 0);
      const [x, y] = i < CHAND_FLAMES ? rotAbout(fx, fy, PROPS.chand.px, PROPS.chand.py, chandR) : [fx, fy];
      const wob = reduceMotion ? 0 : Math.sin(t * 11 + i * 1.7) * 1.4 + Math.sin(t * 23 + i) * 0.7 + lean;
      const a = reduceMotion ? 0.55 : 0.45 + 0.25 * (0.5 + 0.5 * Math.sin(t * 9 + i * 2.3));
      const g = ctx.createRadialGradient(x + wob, y - 2, 0, x + wob, y - 2, 16);
      g.addColorStop(0, `rgba(255,236,170,${a})`); g.addColorStop(0.4, `rgba(255,170,70,${a * 0.45})`); g.addColorStop(1, 'rgba(255,140,40,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x + wob, y - 2, 16, 0, Math.PI * 2); ctx.fill();
    });
    ctx.globalCompositeOperation = 'source-over';
  }

  function draw(t) {
    const { s, ox, oy, dpr } = L;
    ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    ctx.fillStyle = '#0d0b10'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.setTransform(s * dpr, 0, 0, s * dpr, ox * dpr, oy * dpr); ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(img.base, 0, 0, SCENE.w, SCENE.h);
    gustTick(t);
    for (const k of Object.keys(PROPS)) { const r = propAngle(k, t); if (k === 'chand') chandR = r; drawProp(k, r); }
    drawSpider(t); drawSmoke(t);
    ctx.save(); ctx.translate(WHEEL.cx, WHEEL.cy); ctx.rotate(wheelAngle);
    ctx.drawImage(img.wheel, -WHEEL.r, -WHEEL.r, WHEEL.r * 2, WHEEL.r * 2); ctx.restore();
    ctx.drawImage(img.pointer, WHEEL.cx - 12, WHEEL.cy - WHEEL.r + 6 - 42, 23, 62);
    ctx.drawImage(img.fortunaFront, FORTUNA_FRONT.x, FORTUNA_FRONT.y, FORTUNA_FRONT.w, FORTUNA_FRONT.h);
    for (const [k, r] of Object.entries(BLINKS)) {
      const a = blinkAlpha(k, t);
      if (a > 0) { ctx.globalAlpha = a; ctx.drawImage(img['b_' + k], r.x, r.y, r.w, r.h); ctx.globalAlpha = 1; }
    }
    const hp = trickPose(t);
    drawHand('trick', hp); drawHand('vet', vetPose(t));
    const fp = fortunaPoses(t); drawHand('fortL', fp.fortL); drawHand('fortR', fp.fortR);
    drawHand('keeper', keeperPose(t));
    const c = coinState(t, hp);
    ctx.save(); ctx.translate(c.x, c.y); ctx.scale(1, c.sy); ctx.drawImage(img.coin, -16, -16, 32, 32); ctx.restore();
    const lv = levels(t);
    ctx.globalCompositeOperation = 'lighter';
    for (const [k, z] of Object.entries(ZONES)) {
      const a = clamp01(lv[k]); if (a <= 0.001) continue;
      ctx.globalAlpha = a; ctx.drawImage(img['z_' + k], z.x, z.y, z.w, z.h);
    }
    ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    drawBall(t); drawFlames(t); idleGlints(t);
    ctx.globalCompositeOperation = 'lighter';
    for (let i = glints.length - 1; i >= 0; i--) {
      const g = glints[i], p = (t - g.start) / g.dur;
      if (p < 0) continue;
      if (p >= 1) { glints.splice(i, 1); continue; }
      drawStar(g.x, g.y, g.size * (0.4 + 0.6 * Math.sin(p * Math.PI)), Math.sin(p * Math.PI));
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  function tick(ms) {
    if (!running) return;
    clock += Math.min(0.1, Math.max(0, (ms - last) / 1000)); last = ms;
    draw(clock);
    requestAnimationFrame(tick);
  }
  function start() { if (running) return; running = true; last = performance.now(); requestAnimationFrame(tick); }
  function stop() { running = false; }

  const REACT = {
    trick: () => wink('trickster'),
    fortuna: () => { blinks.fortuna.next = now(); ballFlare.start = now(); fort.last = now(); },
    vet: () => { wink('veteran'); vetBeat.start = now(); vetBeat.n = 3; glint('tokens', 0.15); },
    miner: () => { blinks.miner.next = now(); glint('ore', 0.1); },
    stash: () => { glint('shield', 0.12); setTimeout(() => glint('helmet'), 200); },
    keeper: () => { wipe.start = now(); glint('tankard'); },
  };
  stage.addEventListener('pointerup', e => {
    const r = stage.getBoundingClientRect(), bx = (e.clientX - r.left - L.ox) / L.s, by = (e.clientY - r.top - L.oy) / L.s;
    const sp = spiderState(now());
    if (sp && Math.hypot(bx - sp.x, by - (sp.y + SPIDER.h / 2)) < 60 && scareSpider(now())) return;
    for (const h of HITS) {
      const dx = (bx - h.cx) / h.rx, dy = (by - h.cy) / h.ry;
      if (dx * dx + dy * dy <= 1) { REACT[h.id](); return; }
    }
  });

  let loaded = null;
  const ensure = () => loaded || (loaded = Promise.all(Object.entries(files).map(([k, v]) => load(k, v))).then(() => {
    layout(); addEventListener('resize', layout); draw(clock);
    stage.classList.add('ready');
  }));
  new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) ensure().then(() => { if (reduceMotion) draw(clock); else start(); });
    else stop();
  }), { rootMargin: '200px 0px' }).observe(stage);
  window.tavernDebug = { gust: () => { gust.next = 0; }, spider: () => { spider.next = clock; }, at: t => { clock = t; draw(t); } };
})();
