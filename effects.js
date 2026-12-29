const Effects = (() => {
  const FLIES = true, TIME = { hand: 720, fly: 240, strike: 520, heal: 1000, shield: 950, sign: 1000, merge: 750, named: 1500, wave: 420, lit: 700, dose: 1000, arcs: 460, link: 170, wind: 340, run: 340, turns: [270, 215, 170], home: 330 };
  let cx = null;
  const { sin, cos, PI, floor, round, min, max, abs, hypot } = Math, TAU = 2 * PI;
  const noise = n => { const s = sin(n * 12.9898) * 43758.5453; return s - floor(s); };
  const P = (x, y, c, w = 1, h = w) => { cx.fillStyle = c; cx.fillRect(round(x), round(y), w, h); };
  const line = (x0, y0, x1, y1, c, w = 1) => { const n = max(1, round(max(abs(x1 - x0), abs(y1 - y0)))); for (let i = 0; i <= n; i++) P(x0 + (x1 - x0) * i / n, y0 + (y1 - y0) * i / n, c, w); };
  const disc = (x, y, r, c) => { cx.fillStyle = c; for (let j = -floor(r); j <= r; j++) { const w = floor(Math.sqrt(r * r - j * j)); cx.fillRect(round(x) - w, round(y) + j, 2 * w + 1, 1); } };
  const ring = (x, y, rx, ry, c, from = 0, to = 1, w = 1) => { const n = max(8, round(TAU * max(rx, ry))); for (let i = 0; i < n; i++) { const a = from * TAU + (to - from) * TAU * i / n; P(x + cos(a) * rx, y + sin(a) * ry, typeof c === 'function' ? c(i / n) : c, w); } };
  const DOTS = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const glow = (x, y, r, c, much = 1) => { cx.fillStyle = c; x = round(x); y = round(y); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { const d = hypot(i, j) / r; if (d < 1 && (1 - d) * .75 * much > (DOTS[((y + j) & 3) * 4 + ((x + i) & 3)] + .5) / 16) cx.fillRect(x + i, y + j, 1, 1); } };
  const star = (x, y, r, c, core = '#ffffff') => { for (let i = -r; i <= r; i++) { P(x + i, y, c); P(x, y + i, c); } if (r > 1) { P(x - 1, y - 1, c, 3); } P(x, y, core); };
  const bolt = (x0, y0, x1, y1, seed, c, core, bend = 5) => {
    const n = max(2, round(hypot(x1 - x0, y1 - y0) / 6)); let px = x0, py = y0;
    for (let i = 1; i <= n; i++) { const e = i < n ? bend : 0, qx = x0 + (x1 - x0) * i / n + (noise(seed + i * 3) - .5) * e, qy = y0 + (y1 - y0) * i / n + (noise(seed + i * 5 + 1) - .5) * 2 * e; line(px, py, qx, qy, c, 2); if (core) line(px, py, qx, qy, core); px = qx; py = qy; }
  };
  const RAINBOW = ['#ff4a4a', '#ff9a3a', '#ffe14a', '#5ae06a', '#4aa8ff', '#a86aff'];
  const PRIMES = [2, 3, 5, 7, 11, 13];
  const ULAM = (() => {
    const l = []; let i = 0, j = 0, di = 1, dj = 0, side = 1, n = 1;
    while (n <= 121) { for (let twice = 0; twice < 2; twice++) { for (let k = 0; k < side && n <= 121; k++, n++) { let prime = n > 1; for (let d = 2; d * d <= n; d++) if (n % d === 0) prime = false; l.push([i, j, prime]); i += di; j += dj; } [di, dj] = [-dj, di]; } side++; }
    return l;
  })();
  const GRAPH = [[0, 1, 0], [1, 2, 0], [2, 3, 1], [3, 4, 0], [4, 5, 1], [5, 0, 0], [0, 3, 0], [1, 4, 1], [2, 5, 0], [1, 3, 1], [3, 5, 1], [1, 5, 0], [0, 2, 1], [2, 4, 1], [4, 0, 1]];
  const corner = (x, y, r, i, turn = 0) => [x + cos(turn + i * TAU / 6 - PI / 2) * r, y + sin(turn + i * TAU / 6 - PI / 2) * r];
  const graph = (x, y, r, n, w = 1, turn = 0) => { GRAPH.slice(0, n).forEach(([i, j, red]) => line(...corner(x, y, r, i, turn), ...corner(x, y, r, j, turn), red ? '#ff4040' : '#3a6cff', w)); for (let i = 0; i < 6; i++) P(...corner(x, y, r, i, turn).map(v => v - 1), '#ffffff', 3); };
  const polygon = (x, y, r, n, c, w = 1, turn = 0) => { const at = i => [x + cos(turn - PI / 2 + i * TAU / n) * r, y + sin(turn - PI / 2 + i * TAU / n) * r]; for (let i = 0; i < n; i++) line(...at(i), ...at(i + 1), c, w); };
  const squeeze = (x, y, r, n, w = 1, turn = 0, hot) => { polygon(x, y, r / cos(PI / n), n, hot || '#e8603c', w, turn); polygon(x, y, r, n, hot || '#ffd24a', w, turn); ring(x, y, r, r, '#ffffff'); };
  const bit = (x, y, one, c, edge = true, z = 1) => { const l = one ? ['.x', 'xx', '.x', '.x', 'xxx'] : ['xxx', 'x.x', 'x.x', 'x.x', 'xxx']; x = round(x) - z; y = round(y) - 2 * z; if (edge) P(x - 1, y - 1, '#1a1c34', 3 * z + 2, 5 * z + 2); l.forEach((r, j) => [...r].forEach((v, i) => { if (v === 'x') P(x + i * z, y + j * z, c, z); })); };
  const swell = (t, T) => min(1, t / 180) * min(1, max(0, (T - t) / 90));

  const HAND = {
    Newton(x, y, t, s) {
      x += 5; glow(x, y, round(11 * s), '#cfe0ff', .6);
      const h = round(8 * s), open = min(1, max(0, (t - 200) / 200));
      line(x + 7 * s, y - 3 * s, x + 2, y, '#ffffff', 2);
      for (let i = 0; i < 6; i++) { const L = 19 * open * s, a = PI + (2.5 - i) * -.17; line(x - 2, y + 1, x - 2 + cos(a) * L, y + 1 - sin(a) * L * -1, RAINBOW[i], 2); }
      for (let j = 0; j <= h; j++) { const w = round(j * .6); P(x - w, y - h / 2 + j, j === h ? '#ffffff' : '#a8d4f4', 2 * w + 1, 1); P(x - w, y - h / 2 + j, '#ffffff'); P(x + w, y - h / 2 + j, '#6a94c8'); }
      if (floor(t / 90) % 3 === 0) star(x, y - h / 2, 2, '#ffffff');
    },
    Einstein(x, y, t, s) {
      const r = 5.5 * s; glow(x, y, round(14 * s), '#3a7cff', .8);
      for (let i = 0; i < 14; i++) { const q = (t / 420 + noise(i)) % 1, a = noise(i + 40) * TAU + q * 4, d = (15 - 11 * q) * s; P(x + cos(a) * d, y + sin(a) * d * .8, q > .6 ? '#ffffff' : '#7cc8ff', q < .4 ? 2 : 1); }
      const tilt = v => ring(x, y, r + 5 * s, (r + 5 * s) * .32, i => sin(i * TAU * 2 - t / 60) > 0 ? '#d8f4ff' : '#4a9cff', v, v + .5, 2);
      tilt(.5); disc(x, y, r + 1, '#9fdcff'); disc(x, y, r, '#05030c'); tilt(0);
    },
    Tesla(x, y, t, s) {
      const k = floor(t / 55); glow(x, y, round(12 * s), '#4fb4f0', .7);
      bolt(x - 2, y, x + 17, y + 6, k * 7, '#4fb4f0', '#ffffff', 7);
      for (let i = 0; i < 4; i++) { const a = noise(k * 11 + i) * TAU, L = (7 + 8 * noise(k + i * 9)) * s; bolt(x, y, x + cos(a) * L, y + sin(a) * L, k * 13 + i * 31, i % 2 ? '#8fe6ff' : '#5a8cff', '#ffffff', 5); }
      disc(x, y, 3 * s, '#c8f4ff'); disc(x, y, 1.6 * s, '#ffffff');
    },
    Galilei(x, y, t, s) {
      glow(x, y, round(14 * s), '#6a7cc8', .9);
      const moons = back => { for (let i = 0; i < 4; i++) { const a = t / (120 + 45 * i) + i * 1.7; if ((sin(a) < 0) === back) { const r = (9 + 2.4 * i) * s, X = x + cos(a) * r, Y = y + sin(a) * r * .5; P(X - 1, Y - 1, ['#ffe27a', '#f4f6ff', '#e0b890', '#b8c0e8'][i], 3); P(X - 1, Y - 1, '#ffffff', 2, 1); } } };
      moons(true); const r = 5 * s; disc(x, y, r + 1, '#4a2a1c'); disc(x, y, r, '#e8b070');
      for (const [j, c] of [[-3, '#f8dcae'], [-1, '#b8683c'], [2, '#f8dcae'], [3, '#b8683c']]) if (abs(j) < r) { const w = floor(Math.sqrt(r * r - j * j)); P(x - w, y + j, c, 2 * w + 1, 1); }
      if (r > 3) P(x + (floor(t / 90) % 5) - 2, y + 1, '#d8402c', 2, 1); moons(false);
    },
    Noether(x, y, t, s) {
      const turn = t / 900; glow(x, y, round(14 * s), '#8a4a1a', 1.1);
      for (let i = 0; i < 6; i++) {
        const a = turn + i * TAU / 6, at = (r, b) => [x + cos(a + b) * r * s, y + sin(a + b) * r * s], [ex, ey] = at(12, 0);
        line(x, y, ex, ey, '#d89a2a'); for (const m of [-1, 1]) { const [bx, by] = at(7, 0), [tx, ty] = at(10.5, m * .42); line(bx, by, tx, ty, '#ffd86a'); const [ux, uy] = at(6, m * .52); P(ux, uy, '#fff4c0'); }
        P(ex - 1, ey - 1, '#ffe9a0', 2);
      }
      ring(x, y, 4 * s, 4 * s, '#fff4c0'); star(x, y, 2, '#ffd86a');
    },
    Pauli(x, y, t, s) {
      glow(x, y, round(8 * s), '#c8d4ff', .5); ring(x, y, 13 * s, 6 * s, i => floor(i * 40) % 2 ? '#8a94c8' : '#3a3f6a');
      disc(x, y, 1.5, '#ffffff');
      for (const [o, c, l, up] of [[0, '#e8303a', '#ffb0a0', -1], [PI, '#3a6cff', '#b0d0ff', 1]]) {
        const a = t / 130 + o, X = x + cos(a) * 13 * s, Y = y + sin(a) * 6 * s; disc(X, Y, 3 * s, c); P(X - 1, Y - 1, l, 2);
        for (let j = -6; j <= 6; j++) if (abs(j) > 3) P(X, Y + j, '#ffffff'); P(X - 1, Y + up * 5, '#ffffff', 3, 1);
      }
    },
    Euler(x, y, t, s) {
      const r = 10 * s, q = min(1, max(0, t - 80) / 480), a = -q * TAU; glow(x, y, round(12 * s), '#4a7cff', .4);
      line(x - r - 3, y, x + r + 3, y, '#7c94d8'); line(x, y - r - 3, x, y + r + 3, '#7c94d8');
      ring(x, y, r, r, '#ffffff', 0, -q, 2); ring(x, y, r - 1, r - 1, '#6c9cff', 0, -q);
      const X = x + cos(a) * r, Y = y + sin(a) * r; line(x, y, X, Y, '#ffe14a'); line(X, Y, X, y, '#ff9a3a'); star(X, Y, 3, '#fff0a0');
    },
    Curie(x, y, t, s) {
      const beat = .85 + .15 * sin(t / 70); glow(x, y, round(16 * s * beat), '#2fae54', 1); glow(x, y, round(10 * s * beat), '#7cff8a', 1.6);
      for (let i = 0; i < 8; i++) { const a = i * TAU / 8 + t / 700, r = (i % 2 ? 11 : 15) * s * beat; line(x + cos(a) * 6 * s, y + sin(a) * 6 * s, x + cos(a) * r, y + sin(a) * r, i % 2 ? '#4fe06a' : '#b8ff9a'); }
      for (let i = 0; i < 10; i++) { const q = (t / 380 + noise(i)) % 1, a = noise(i + 9) * TAU; P(x + cos(a) * 18 * q * s, y + sin(a) * 18 * q * s, q < .5 ? '#ffffff' : '#7cff8a', q < .6 ? 2 : 1); }
      disc(x, y, 4 * s, '#c4ff9a'); disc(x, y, 2.4 * s, '#ffffff');
    },
    Euclid(x, y, t, s) {
      const w = 16 * s, slide = (t / 60) % 8; glow(x, y, round(14 * s), '#3a6cd8', .7);
      for (const d of [-5, 5]) {
        line(x - w, y + d * s, x + w, y + d * s, d < 0 ? '#ffffff' : '#ffe07a', 2);
        for (const m of [-1, 0]) { const X = x + m * 8 + slide; if (abs(X - x) < w - 2) { line(X - 2, y + d * s - 2, X, y + d * s, '#6a9cff'); line(X - 2, y + d * s + 3, X, y + d * s + 1, '#6a9cff'); } }
      }
      for (const m of [-1, 1]) for (const d of [-5, 5]) star(x + m * w, y + d * s, 2, '#ffffff');
    },
    Tao(x, y, t, s) {
      const step = 3 * s, left = x - 6 * step, at = min(13, t / 38); glow(x, y, round(15 * s), '#3f8fe0', .8);
      line(left - 3, y + 3, left + 12 * step + 3, y + 3, '#ffffff');
      for (let n = 1; n <= 13; n++) {
        const X = left + (n - 1) * step, lit = PRIMES.includes(n) && at >= n; P(X, y + 2, '#a8d4f4', 1, 3);
        if (lit) { const h = 4 + 1.5 * sin(t / 90 + n); line(X, y + 1, X, y - h, '#ffb02a'); disc(X, y - h, 1.5, '#ffe14a'); P(X, y - h, '#ffffff'); }
      }
      if (at < 13) star(left + (at - 1) * step, y + 3, 2, '#ffffff');
    },
    Erdős(x, y, t, s) {
      x -= 5; const r = 15 * s, n = floor((t - 190) / 26); glow(x, y, round(18 * s), '#4a5a9c', .8);
      if (n > 0) graph(x, y, r, n);
      for (let i = 0; i < 6; i++) if (t > i * 30) { const c = corner(x, y, r, i); t < i * 30 + 120 ? star(...c, 3, '#ffe9a0') : disc(...c, 1.5, '#ffffff'); }
      if (n >= 0 && n < 15) star(...corner(x, y, r, GRAPH[n][1]), 2, GRAPH[n][2] ? '#ff9a90' : '#a8ccff');
    },
    Archimedes(x, y, t, s) {
      const step = min(3, floor(t / 160)), n = [3, 4, 6, 8][step], r = 12 * s; x -= 5; glow(x, y, round(22 * s), '#e8603c', .8); disc(x, y, r, '#2c1a30');
      squeeze(x, y, r, n, 1, 0, t % 160 < 35 ? '#ffffff' : ''); disc(x, y, 1, '#ffffff'); line(x, y, x + r, y, '#9fdcff');
    },
    Alhazen(x, y, t, s) {
      const open = min(1, t / 330), flame = (X, Y, up) => { const h = 6 * s, lick = sin(t / 60) > 0 ? 1 : 0; for (let j = 0; j < h; j++) { const w = round((1 - j / h) * 2.4 * s); P(X - w + (j > h - 3 ? lick : 0), Y - up * j, j < h * .55 ? '#fff4c0' : '#ff9a3a', 2 * w + 1, 1); } P(X - 1, Y + up, '#b07840', 3, 2); };
      x -= 11; glow(x, y, round(22 * s), '#ffb84a', .6); disc(x, y, 16 * s, '#1a1428'); disc(x, y, 15 * s, '#2c2238'); const a = x + 10 * s, b = x - 10 * s;
      for (const d of [-5, -2, 2, 5]) { line(a, y + d * s, x, y, '#ffe9a0'); if (open > .4) { const q = (open - .4) / .6; line(x, y, x + (b - x) * q, y - d * s * q, d < 0 ? '#ffd86a' : '#ffffff'); } }
      P(x - 1, y - 14 * s, '#a08c78', 3, 13 * s - 1); P(x - 1, y + 2, '#a08c78', 3, 13 * s - 1); P(x + 1, y - 14 * s, '#5c4c50', 1, 13 * s - 1); P(x + 1, y + 2, '#5c4c50', 1, 13 * s - 1);
      flame(a, y + 4 * s, 1); if (open === 1) flame(b, y - 4 * s, -1); star(x, y, 1, '#ffffff');
    },
    Guber(x, y, t, s) {
      const w = round(13 * s), h = round(8 * s), at = floor(t / 55) % 14; x -= 7; glow(x, y, round(17 * s), '#4a8cb8', .8);
      P(x - w - 1, y - h - 1, '#1a1428', 2 * w + 3, 2 * h + 3); P(x - w, y - h, '#f0dca4', 2 * w + 1, 2 * h + 1); P(x - w, y - h, '#fff4cc', 2 * w + 1, 1); P(x - w - 1, y - h - 1, '#4a8cb8', 3); P(x - w, y + h, '#b8985c', 2 * w + 1, 1);
      if (s > .9) {
        for (let i = 0; i < 8; i++) for (let j = 0; j < 4; j++) if (noise(i * 7 + j * 3) > .45) P(x - 11 + i * 3, y - 6 + j * 4, i === at ? '#ffffff' : i < at ? '#e0602a' : '#4a3418', 2, 3);
        if (at < 8) P(x - 11 + at * 3, y - h, '#ff9a3a', 2, 1);
        for (let i = 0; i < 6; i++) { const q = (t / 420 + i / 6) % 1; if (q > .1) bit(x - w - 2 - q * 9, y - 9 + i * 4 - (i % 2) * 2, noise(i + floor(t / 420 + i / 6)) > .5, q > .7 ? '#4a8cb8' : '#ffffff'); }
      }
    }
  };

  const MOTE = {
    Newton: (x, y) => RAINBOW.slice(0, 5).forEach((c, i) => P(x - 2 + i, y - 2 + abs(i - 2) * .5, c, 1, 4)),
    Einstein: (x, y) => { disc(x, y, 3, '#7cc8ff'); disc(x, y, 2, '#05030c'); },
    Tesla: (x, y, t) => bolt(x - 3, y - 4, x + 3, y + 4, floor(t / 60), '#4fb4f0', '#ffffff', 4),
    Galilei: (x, y) => { disc(x, y, 2, '#d8c4a4'); P(x - 1, y - 1, '#ffffff', 2); },
    Noether: (x, y) => { star(x, y, 3, '#ffd86a'); },
    Pauli: (x, y, t, i = 0) => { disc(x, y, 2, i % 2 ? '#3a6cff' : '#e8303a'); P(x - 1, y - 1, '#ffffff'); },
    Euler: (x, y) => { ring(x, y, 3, 3, '#ffffff'); P(x, y, '#ffe14a'); },
    Curie: (x, y) => { glow(x, y, 5, '#4fe06a', 1.5); disc(x, y, 1.5, '#eaffd8'); },
    Euclid: (x, y) => { line(x - 4, y - 2, x + 4, y - 2, '#ffffff'); line(x - 4, y + 2, x + 4, y + 2, '#ffe07a'); },
    Tao: (x, y) => { disc(x, y, 2, '#ffb02a'); disc(x, y, 1, '#ffe14a'); P(x, y, '#ffffff'); },
    Erdős: (x, y, t) => graph(x, y, 5, 15, 1, t / 400),
    Archimedes: (x, y) => { polygon(x, y, 5, 6, '#e8603c'); ring(x, y, 4, 4, '#ffffff'); P(x, y, '#ffd24a'); },
    Alhazen: (x, y) => { line(x - 4, y - 3, x + 4, y + 3, '#ffe9a0'); line(x - 4, y + 3, x + 4, y - 3, '#ffb84a'); P(x - 1, y - 1, '#ffffff', 2); },
    Guber: (x, y, t, i = 0) => { P(x - 3, y - 4, '#1a1428', 6, 8); bit(x, y, i % 2, i % 2 ? '#ffc04a' : '#a8dcf8', false); }
  };

  const FLY = {
    Newton(x0, y0, x1, y1, q) { const X = x0 + (x1 - x0) * q, Y = y0 + (y1 - y0) * q; RAINBOW.forEach((c, i) => line(x0, y0 + i * 2 - 6, X, Y + i * 2 - 6, c, 2)); },
    Tesla(x0, y0, x1, y1, q, t) { const k = floor(t / 50), X = x0 + (x1 - x0) * q, Y = y0 + (y1 - y0) * q; bolt(x0, y0, X, Y, k, '#4fb4f0', '#ffffff', 10); bolt(x0, y0, X, Y, k + 50, '#5a8cff', '', 16); },
    Euclid(x0, y0, x1, y1, q) { const a = max(0, q - .55); for (const d of [-5, 5]) line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + d, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + d, d < 0 ? '#ffffff' : '#ffe07a', 2); },
    Curie(x0, y0, x1, y1, q) { for (const j of [-5, 0, 5]) { const a = max(0, q - .45); line(x0 + (x1 - x0) * a, y0 + (y1 - y0) * a + j * a, x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + j * q, j ? '#4fe06a' : '#c4ff9a', 2); } },
    Galilei(x0, y0, x1, y1, q, t) { for (let i = 0; i < 4; i++) { const v = q * 1.5 - i * .17; if (v > 0 && v < 1) MOTE.Galilei(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v - sin(v * PI) * (8 + 3 * i), t); } },
    Pauli(x0, y0, x1, y1, q, t) { for (const i of [0, 1]) MOTE.Pauli(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q + sin(q * 9 + i * PI) * 8, t, i); },
    Tao(x0, y0, x1, y1, q, t) { for (const n of PRIMES) { const v = n / 13; if (v <= q) MOTE.Tao(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, t); } P(x0 + (x1 - x0) * q - 1, y0 + (y1 - y0) * q - 1, '#ffffff', 3); },
    Erdős(x0, y0, x1, y1, q) { graph(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 11, 15, 1, (1 - q) * -PI); },
    Archimedes(x0, y0, x1, y1, q) { for (const d of [.16, .08]) if (q > d) ring(x0 + (x1 - x0) * (q - d), y0 + (y1 - y0) * (q - d), 8, 8, '#a85030'); squeeze(x0 + (x1 - x0) * q, y0 + (y1 - y0) * q, 8 + 4 * q, 6, 1, -q * PI); },
    Alhazen(x0, y0, x1, y1, q) { for (const d of [-9, -4, 4, 9]) for (let i = 0; i <= 60 * q; i++) { const v = i / 60; P(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + d * (1 - 2 * v), i > 60 * q - 6 ? '#ffffff' : abs(d) > 5 ? '#ffb84a' : '#ffe9a0', 2); } star(x0 + (x1 - x0) * .5, y0 + (y1 - y0) * .5, q > .5 ? 3 : 0, '#ffffff'); },
    Guber(x0, y0, x1, y1, q) { for (let j = 0; j < 3; j++) for (let i = 0; i < 9; i++) { const v = q * 1.15 - i * .075 - (j % 2) * .035; if (v < 0 || v > 1) continue; const one = noise(i * 3 + j * 11) > .5; bit(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v + (j - 1) * 8, one, i < 2 ? '#ffffff' : one ? '#ffc04a' : '#a8dcf8'); } }
  };
  const fly = (n, x0, y0, x1, y1, t) => { const q = min(1, t / TIME.fly); if (FLY[n]) return FLY[n](x0, y0, x1, y1, q, t); for (let i = 5; i >= 0; i--) { const v = max(0, q - i * .05); if (i) P(x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, '#ffffff', i < 3 ? 2 : 1); else MOTE[n](x0 + (x1 - x0) * v, y0 + (y1 - y0) * v, t); } };

  const STRIKE = {
    Newton(x, y, t, r) { const q = t / TIME.strike; RAINBOW.forEach((c, i) => { const R = r * 1.5 * min(1, q * 1.7) - i * 2; if (R > 1 && q < .5 + i * .09) ring(x, y, R, R * .9, c, 0, 1, 2); }); },
    Einstein(x, y, t, r) {
      const q = t / TIME.strike, w = sin(min(1, q * 1.15) * PI), top = round(y - r), n = round(2 * r);
      for (let j = 0; j < n; j++) { const e = sin(j / n * PI) * w, d = round(sin(j * .55 + t / 45) * 5 * e); if (d) cx.drawImage(cx.canvas, round(x - r), top + j, round(2 * r), 1, round(x - r) + d, top + j, round(2 * r), 1); }
      for (let i = 0; i < 20; i++) { const v = (q * 1.6 + noise(i)) % 1, a = noise(i + 7) * TAU + v * 3, d = r * 1.6 * (1 - v); line(x + cos(a) * d, y + sin(a) * d, x + cos(a) * d * .8, y + sin(a) * d * .8, v > .5 ? '#ffffff' : '#7cc8ff'); }
      const h = 7 * w; if (h > .7) { ring(x, y, h + 5, h * .5 + 1, '#4a9cff', 0, 1, 2); disc(x, y, h + 1, '#9fdcff'); disc(x, y, h, '#05030c'); }
    },
    Tesla(x, y, t, r) { if (t > 430) return; const k = floor(t / 60); bolt(x + (noise(k) - .5) * 20, y - r * 2.6, x, y, k * 3, '#4fb4f0', '#ffffff', 9); for (let i = 0; i < 5; i++) { const a = noise(k * 5 + i) * TAU; bolt(x, y, x + cos(a) * r * 1.3, y + sin(a) * r, k * 9 + i, i % 2 ? '#8fe6ff' : '#5a8cff', '#ffffff', 6); } },
    Galilei(x, y, t, r) { for (let i = 0; i < 4; i++) { const u = t - i * 105; if (u < 0 || u > 200) continue; const X = x + [-6, 7, 5, -4][i] * r / 16, Y = y + [-7, -3, 7, 5][i] * r / 16; for (let j = 0; j < 8; j++) { const a = j * TAU / 8 + i, d = 3 + u / 16; P(X + cos(a) * d, Y + sin(a) * d, j % 2 ? '#ffffff' : '#d8a870', u < 110 ? 2 : 1); } if (u < 80) disc(X, Y, 4, '#fff4d0'); } },
    Noether(x, y, t, r, ghost) { const q = min(1, t / 300), d = round(r * 1.9 * (1 - q * q)); if (t < 320) { ghost(-d, true, '#ffcf4a'); ghost(d, false, '#ffcf4a'); } else { const v = (t - 320) / 200; line(x, y - r * 1.5, x, y + r * 1.2, '#fff4c0', v < .5 ? 3 : 1); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, R = r * (.4 + v); P(x + cos(a) * R, y + sin(a) * R, i % 2 ? '#ffffff' : '#ffd86a', 2); } } },
    Pauli(x, y, t, r) { if (t < 340) { const q = t / 340, R = r * 1.3 * (1 - q * q); for (const i of [0, 1]) for (let k = 4; k >= 0; k--) { const a = (t - k * 16) / 42 + i * PI, X = x + cos(a) * R, Y = y + sin(a) * R * .5; k ? P(X, Y, i ? '#7c9cff' : '#ff8a80', k < 3 ? 2 : 1) : MOTE.Pauli(X, Y, t, i); } } else { const v = (t - 340) / 180; ring(x, y, r * (.3 + v), r * (.3 + v), i => i < .5 ? '#ff6a60' : '#6a94ff', .25, 1.25, 2); if (v < .5) star(x, y, 7, '#e8d8ff'); } },
    Euler(x, y, t, r) { const q = t / TIME.strike, shrink = 1 - q * .85; for (let i = 0; i < 90; i++) { const v = i / 90; if (v > q * 2.4) break; const a = v * TAU * 3 - t / 90, R = r * 1.5 * (1 - v * .95) * shrink; P(x + cos(a) * R, y + sin(a) * R, i % 9 < 2 ? '#ffe14a' : i % 2 ? '#ffffff' : '#6c9cff', v < .5 ? 2 : 1); } if (q > .75) star(x, y, 5, '#fff0a0'); },
    Curie(x, y, t, r) { const q = t / TIME.strike; if (q < .6) { glow(x, y, round(r * 1.2), '#4fe06a', 1.2); for (let i = 0; i < 5; i++) { const Y = y + (i - 2) * r * .35, a = max(0, q * 2 - .7), X = x + r * 2; line(X - r * 4 * a, Y, X - r * 4 * min(1, q * 2.4), Y, i % 2 ? '#c4ff9a' : '#4fe06a', i % 2 ? 1 : 2); } } for (let i = 0; i < 18; i++) { const a = noise(i) * TAU, d = r * 1.7 * q * (.5 + noise(i + 30)); P(x + cos(a) * d, y + sin(a) * d, i % 3 ? '#7cff8a' : '#ffffff', q < .6 ? 2 : 1); } },
    Euclid(x, y, t, r) { const q = t / TIME.strike, w = r * 2.6 * min(1, q * 3), h = r * (q < .55 ? .9 - q * .9 : .4), n = q < .7 ? 3 : 1; if (q > .92) return; glow(x, y, round(r * 1.2), '#3a6cd8', .9 * (1 - q)); for (const d of [-1, 1]) { line(x - w, y + d * h, x + w, y + d * h, d < 0 ? '#ffffff' : '#ffe07a', n); for (const m of [-1, 1]) star(x + m * w, y + d * h, 3, '#6a9cff'); } },
    Tao(x, y, t, r) {
      const q = t / TIME.strike, step = max(3, round(r / 4)), most = min(121, 121 * q * 1.8), out = q > .8;
      if (q < .85) glow(x, y, round(r * 1.2), '#3f8fe0', .7);
      ULAM.forEach(([i, j, prime], n) => { if (n >= most || out && !prime) return; const X = x + i * step, Y = y - j * step; prime ? P(X - 1, Y - 1, most - n < 12 || out ? '#ffffff' : '#ffe14a', 2) : P(X, Y, '#5a7cc0'); });
    },
    Erdős(x, y, t, r) {
      const q = t / TIME.strike, R = r * (1 + .5 * min(1, q * 3)), tri = [0, 2, 4].map(i => corner(x, y, R, i)), on = q > .38; if (q > .94) return;
      if (!on) return graph(x, y, R, 15, 2);
      const v = (q - .38) / .56, hot = floor(t / 55) % 2 === 0; glow(x, y, round(R), '#ff5a5a', 1.3 * (1 - v));
      if (v < .35) for (let i = 0; i < 6; i++) P(...corner(x, y, R, i), '#5a9cff', 2);
      tri.forEach((c, i) => { line(...c, ...tri[(i + 1) % 3], hot ? '#ffffff' : '#ff5a5a', v < .7 ? 3 : 1); }); tri.forEach(c => star(...c, v < .5 ? 4 : 2, '#ffb0a0'));
    },
    Archimedes(x, y, t, r) {
      const q = t / TIME.strike, R = r * 1.25; if (q > .95) return;
      if (q < .62) { const k = min(3, floor(q / .155)), n = [3, 4, 6, 10][k]; glow(x, y, round(R), '#c85a30', .5); return squeeze(x, y, R * (k ? 1 : .6 + .4 * q / .155), n, 2, 0, q % .155 < .035 ? '#ffffff' : ''); }
      const v = (q - .62) / .33, S = R * (1 - v * v); glow(x, y, round(R), '#ffd24a', 1.4 * (1 - v)); if (S > 2) ring(x, y, S, S, v < .3 ? '#ffffff' : '#ffd24a', 0, 1, 3);
      if (v > .55) { star(x, y, 7, '#ffd24a'); for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = R * (v - .4) * 1.6; P(x + cos(a) * d, y + sin(a) * d, i % 2 ? '#ffffff' : '#e8603c', 2); } }
    },
    Alhazen(x, y, t, r) {
      const q = t / TIME.strike, R = round(r * 1.3), X = round(x), Y = round(y), open = min(1, q * 5); if (q > .95) return;
      if (q < .7) {
        cx.save(); cx.beginPath(); for (let j = -R; j <= R; j++) { const w = floor(Math.sqrt(R * R - j * j) * open); cx.rect(X - w, Y + j, 2 * w + 1, 1); } cx.clip();
        cx.translate(0, 2 * Y); cx.scale(1, -1); cx.drawImage(cx.canvas, X - R, Y - R, 2 * R + 1, 2 * R, X - R, Y - R, 2 * R + 1, 2 * R); cx.restore();
        cx.save(); cx.globalCompositeOperation = 'multiply'; disc(X, Y, R * open, '#ffc878'); cx.restore(); ring(X, Y, R * open, R * open, '#1a1428', 0, 1, 3); ring(X, Y, R * open - 2, R * open - 2, '#ffe9a0');
        for (const d of [-.7, -.3, .3, .7]) line(X + R * 2, Y + d * 4, X + R * .72, Y + d * R, '#ffe9a0');
      } else { const v = (q - .7) / .25; glow(X, Y, R, '#ffe9a0', 1.8 * (1 - v)); for (let i = 0; i < 16; i++) { const a = i * TAU / 16, d = R * (.35 + .9 * v); line(X + cos(a) * d * .6, Y + sin(a) * d * .6, X + cos(a) * d, Y + sin(a) * d, i % 2 ? '#ffffff' : '#ffb84a', v < .6 ? 2 : 1); } }
    },
    Guber(x, y, t, r) {
      const q = t / TIME.strike, n = max(2, round(r * 1.3 / 7)), W = n * 7 + 4, at = min(1, q / .6) * (2 * n + 1), out = q > .6, hot = out && floor(t / 50) % 2; if (q > .95) return;
      glow(x, y, round(r * 1.4), '#2c6c98', out ? .5 : .8);
      if (!out) { cx.fillStyle = 'rgba(18,28,60,.62)'; cx.fillRect(round(x - W), round(y - W), round(min(at + 1, 2 * n + 1) * 7) + 1, 2 * W); }
      if (!out) for (let i = 0; i <= 2 * n + 1; i++) { const d = -W + i * 7 + .5; if (i <= at + 1) line(x + d, y - W, x + d, y + W, '#3a6c94'); line(x - W, y + d, min(x + W, x - W + at * 7), y + d, '#3a6c94'); }
      for (let i = 0; i < 2 * n + 1; i++) for (let j = 0; j < 2 * n + 1; j++) {
        const one = noise(i * 13 + j * 5) > .5; if (i > at || out && !one) continue;
        const X = x + (i - n) * 7, Y = y + (j - n) * 7, fresh = at - i < 1.3 && !out; bit(X, Y, one, hot || fresh ? '#ffffff' : one ? '#ffc04a' : '#6ca4cc', out);
      }
      if (!out) P(x - W + at * 7, y - W, '#ffffff', 1, 2 * W);
    }
  };

  function heal(x, y, t, r, back, colours = ['#4fe07a', '#8dff9a']) {
    for (let i = 0; i < 11; i++) {
      const u = t - i * 45, q = u / 560; if (q < 0 || q > 1) continue;
      const a = u / 85 + i * 2.1; if ((sin(a) < 0) !== back) continue;
      const R = r * (.95 + .15 * sin(q * PI)), X = x + cos(a) * R, Y = y + r - q * r * 2.3 + sin(a) * 4;
      star(X, Y, q > .8 ? 1 : i % 3 ? 2 : 3, colours[i % 2 ? 0 : 1]);
    }
  }
  function shield(n, x, y, t, r, back) {
    const T = TIME.shield, s = min(1, t / 160), left = T - t; if (left < 160 && floor(t / 40) % 2) return;
    if (!back) for (let i = 0; i < 44; i++) { const a = i * TAU / 44 + t / 1500; P(x + cos(a) * r * 1.05 * s, y + sin(a) * r * 1.15 * s, i % 4 ? '#9fb4f0' : '#ffffff', i % 4 ? 1 : 2); }
    for (let i = 0; i < 4; i++) { const a = t / 260 + i * TAU / 4; if ((sin(a) < 0) === back) MOTE[n](x + cos(a) * r * 1.05 * s, y + sin(a) * r * .4, t, i); }
  }
  const ITEM = { Glucose: ['#3fd06a', '#b8ffb0'], Battery: ['#f0b020', '#fff08a'], Catalyst: ['#c4d0f0', '#ffffff'] };
  function item(k, x, y, t, s) {
    const [c, l] = ITEM[k]; glow(x, y, round(8 * s), c, .5);
    for (let arm = 0; arm < 3; arm++) for (let i = 0; i < 12; i++) { const a = arm * TAU / 3 + i * .3 - t / 75, d = (1 + i * .85) * s; P(x + cos(a) * d, y + sin(a) * d * .75, i < 5 ? '#ffffff' : i % 2 ? l : c, i < 8 ? 2 : 1); }
  }

  const FONT = {
    A: '7c1211127c', B: '7f49494936', C: '3e41414122', D: '7f4141413e', E: '7f49494941', F: '7f09090901', G: '3e41415173', H: '7f0808087f', I: '417f41', J: '2040413f01', K: '7f08142241', L: '7f40404040', M: '7f020c027f',
    N: '7f0408107f', O: '3e4141413e', P: '7f09090906', Q: '3e4151215e', R: '7f09192946', S: '2649494932', T: '01017f0101', U: '3f4040403f', V: '1f2040201f', W: '3f4038403f', X: '6314081463', Y: '0304780403', Z: '6151494543',
    0: '3e5149453e', 1: '427f40', 2: '7249494946', 3: '2141494d33', 4: '1814127f10', 5: '2745454539', 6: '3c4a494931', 7: '4121110907', 8: '3649494936', 9: '464949291e',
    '-': '080808', '/': '6018060100', '=': '14141414', '·': '18', ' ': '0000', a: '2054545478', b: '7f48444438', m: '7c04780478', s: '48545424', k: '7f102844', g: '18a4a47c', y: '1ca0a07c', z: '4464544c', '²': '1d1517', '³': '15151f'
  };
  const columns = s => [...s].flatMap(c => [...(FONT[c] || '').match(/../g) || [], '00']).slice(0, -1).map(h => parseInt(h, 16));
  function text(s, x, y, c, z = 1, light = c) {
    const l = columns(s), left = round(x - l.length * z / 2); y = round(y);
    for (const edge of [true, false]) l.forEach((v, i) => { for (let j = 0; j < 8; j++) if (v >> j & 1) edge ? P(left + i * z - 1, y + j * z - 1, '#0c0a1c', z + 2) : P(left + i * z, y + j * z, j < 3 ? light : c, z); });
  }
  const wide = (s, z = 1) => columns(s).length * z;

  const SIGNS = [['M', '#ff8a4a', '#ffd0a0'], ['D', '#4fe08a', '#c8ffd4'], ['T', '#6aa8ff', '#d4e8ff'], ['I', '#ffd23e', '#fff4b8']];
  function sign(i, exp, x, y, t, bright = 0) {
    const [l, c, light] = SIGNS[i], e = exp === undefined ? '' : String(exp), w = wide(l, 2), full = w + (e ? 2 + wide(e) : 0), left = x - full / 2;
    glow(x, y, 15 + round(6 * bright), c, .55 + .12 * sin(t / 260 + i) + bright);
    text(l, left + w / 2, y - 7, bright > .5 ? '#ffffff' : c, 2, bright > .3 ? '#ffffff' : light);
    if (e) text(e, left + w + 2 + wide(e) / 2, y - 10, '#ffffff');
  }
  const UNIT = {
    Area: ['#4a8cff', '#cfe0ff', 'm²'], Volume: ['#8a7cff', '#e0d8ff', 'm³'], Frequency: ['#ffd23e', '#fff4b8', 'Hz = 1/s'], Velocity: ['#4fd8e8', '#d8fbff', 'm/s'],
    Acceleration: ['#ff8a3a', '#ffe0b8', 'm/s²'], Intensity: ['#e06aff', '#fbdcff', 'W/m² = kg/s³'], 'Absorbed dose': ['#4fe06a', '#d8ffc8', 'Gy = m²/s²'], Charge: ['#4fb4f0', '#e4f8ff', 'C = A·s'],
    Momentum: ['#ff9a5a', '#ffe4c8', 'N·s = kg·m/s'], Force: ['#ff5a4a', '#ffd0c0', 'N = kg·m/s²'], Energy: ['#5ae07a', '#dcffd8', 'J = N·m'], Power: ['#8ae04a', '#ecffc8', 'W = J/s'], Pressure: ['#c89a6a', '#ffecd0', 'Pa = N/m²'],
    'Magnetic field': ['#6a8cff', '#d8e0ff', 'T = Wb/m²'], Voltage: ['#ffe14a', '#fffbd0', 'V = J/C'], 'Electric field': ['#4fd0ff', '#dcf8ff', 'V/m = N/C'], 'Magnetic flux': ['#b87aff', '#f0dcff', 'Wb = V·s']
  };
  const look = n => UNIT[n] || ['#c4d0ff', '#ffffff', ''];
  function merge(list, x, y, t) {
    const q = min(1, t / TIME.merge), into = min(1, q * 3), R = 25 * (1 - q * q * q);
    glow(x, y, round(8 + 18 * q), '#ffffff', q * 1.2);
    list.map((s, k) => { const a = k * TAU / list.length - PI / 2 + q * q * 11; return [s, s.x + (x + cos(a) * R - s.x) * into, s.y + (y + sin(a) * R * .55 - s.y) * into, sin(a)]; })
      .sort((a, b) => a[3] - b[3]).forEach(([s, X, Y]) => sign(s.i, q < .3 ? s.exp : undefined, X, Y, t, q * q));
  }
  function name(n, x, y, t, W) {
    const [c, l, si] = look(n), up = n.toUpperCase(), z = wide(up, 2) > W - 8 ? 1 : 2, left = TIME.named - t;
    if (t < 300) { const q = t / 300; for (let i = 0; i < 16; i++) { const a = i * TAU / 16, r = 6 + 60 * q; line(x + cos(a) * r * .6, y + sin(a) * r * .36, x + cos(a) * r, y + sin(a) * r * .6, i % 2 ? '#ffffff' : c, q < .5 ? 2 : 1); } if (q < .4) star(x, y, round(16 - 20 * q), l); }
    if (left < 180 && floor(t / 45) % 2) return;
    glow(x, y, 30, c, .7); text(up, x, y - 7 * z / 2 - 3, t < 140 ? '#ffffff' : c, z, l); if (si && t > 160) text(si, x, y + 9, '#ffffff');
  }
  function wave(n, x, y0, y1, q, dir = 1) {
    const [c, l] = look(n); x = round(x);
    for (let y = round(y0); y < y1; y++) { const X = x + dir * round(5 * sin((y - y0) / (y1 - y0) * PI) + 2 * sin(y / 4 + q * 20)); for (let i = 0; i < 22; i++) if ((1 - i / 22) * 13 > DOTS[(y & 3) * 4 + ((X - i * dir) & 3)]) P(X - i * dir, y, i < 2 ? '#ffffff' : i < 6 ? l : c); }
  }
  function lit(n, x, y, t, r, down) {
    const [c, l] = look(n), q = t / TIME.lit; if (q < .8) glow(x, y, round(r * 1.2), c, .9 * (1 - q));
    for (let i = 0; i < 6; i++) { const v = q * 1.5 - (i % 3) * .2; if (v < 0 || v > 1) continue; const X = x + (i - 2.5) * r * .42, m = down ? -1 : 1, Y = y + m * (r - v * r * 2); for (let j = 0; j < 3; j++) { P(X - j, Y + j * m, l); P(X + j, Y + j * m, l); } line(X, Y + m, X, Y + 5 * m, c); }
  }
  function dose(x, y, t, r) {
    const q = t / TIME.dose, s = min(1, q * 5) * min(1, (1 - q) * 4), beat = 1 + .12 * sin(t / 60); glow(x, y, round(r * 1.5 * beat), '#2fae54', 1.1 * s); glow(x, y, round(r * beat), '#7cff8a', .7 * s);
    for (let i = 0; i < 16; i++) { const v = (t / 520 + noise(i)) % 1, a = noise(i + 9) * TAU, d = r * 1.7 * (1 - v); if (s > .4) P(x + cos(a) * d, y + sin(a) * d, v > .6 ? '#ffffff' : '#7cff8a', v < .6 ? 2 : 1); }
  }
  function arcs(from, x, y, t, r) {
    const k = floor(t / 55); from.forEach(([a, b], i) => { bolt(a, b, x, y, k * 7 + i * 40, i % 2 ? '#5a8cff' : '#4fb4f0', '#ffffff', 9); disc(a, b, 2, '#c8f4ff'); });
    glow(x, y, round(r * 1.4), '#8fe6ff', 1); STRIKE.Tesla(x, y, min(t, 420), r);
  }
  function chain(at, t) {
    const ends = i => i ? TIME.fly + (i - 1) * TIME.link : 0, over = ends(at.length - 1) + TIME.strike, left = over - t; if (left < 0) return;
    for (let i = 1; i < at.length; i++) {
      const [x0, y0] = at[i - 1], [x1, y1, r] = at[i], q = min(1, (t - ends(i - 1)) / (ends(i) - ends(i - 1))); if (q <= 0) break;
      if (left > 140 || floor(t / 40) % 2) {
        const d = hypot(x1 - x0, y1 - y0), n = max(1, round(d / 7)), flat = abs(x1 - x0) >= abs(y1 - y0), sag = q < 1 ? 0 : 3 * abs(sin(t / 70)) * max(0, 1 - (t - ends(i)) / 300);
        for (let j = 0; j <= n * q; j++) {
          const v = j / n, X = x0 + (x1 - x0) * v, Y = y0 + (y1 - y0) * v + sin(v * PI) * sag, hot = q < 1 && j > n * q - 2 || (t / 60 + j) % 9 < 1;
          if (j % 2) line(X - (flat ? 3 : 0), Y - (flat ? 0 : 3), X + (flat ? 3 : 0), Y + (flat ? 0 : 3), hot ? '#ffffff' : '#ffb84a', 2);
          else ring(X, Y, flat ? 4 : 2.5, flat ? 2.5 : 4, hot ? '#ffffff' : '#ffe27a', 0, 1, 1);
        }
      }
      const v = (t - ends(i)) / TIME.strike;
      if (v >= 0 && v < 1) { glow(x1, y1, round(r * 1.2), '#ffb84a', 1 - v); ring(x1, y1, r * (.3 + v), r * (.3 + v), v < .4 ? '#ffffff' : '#ffe27a', 0, 1, v < .5 ? 2 : 1); if (v < .4) star(x1, y1, 6, '#fff4c0'); }
    }
  }
  function whirl(x, y, turn, R, fast, back) {
    const flat = .36, tail = 1 + 2.1 * fast, C = ['#ffffff', '#fff2a8', '#ffc83e', '#ff8a30', '#c8482a'];
    if (back) glow(x, y, round(R + 6), '#ffb84a', .35 + .5 * fast);
    for (const o of [0, PI]) for (let i = 26; i >= 0; i--) {
      const a = turn + o - i / 26 * tail; if ((sin(a) < 0) !== back) continue;
      P(x + cos(a) * R - (i < 5), y + sin(a) * R * flat - (i < 5), C[min(4, floor(i / 5.5))], i < 5 ? 3 : i < 16 ? 2 : 1);
    }
    if (back) return;
    const Y = y - 21; for (let j = -1; j < 14; j++) P(x - 1, Y - j, '#2a1a30', 4, 1); line(x - 4, Y - 9, x, Y - 14, '#2a1a30', 3); line(x + 4, Y - 9, x, Y - 14, '#2a1a30', 3);
    for (let j = 0; j < 13; j++) P(x, Y - j, j > 9 ? '#ffffff' : '#ffd23e', 2, 1); for (let j = 0; j < 4; j++) { P(x - j, Y - 12 + j, '#ffd23e', 2, 1); P(x + j, Y - 12 + j, '#ffd23e', 2, 1); }
  }
  function struck(x, y, t, r, much) {
    const q = t / 300; if (q < 0 || q >= 1) return; const z = r * (.75 + .22 * much);
    glow(x, y, round(z * 1.1), '#ffb84a', (1 - q) * (.7 + .2 * much)); ring(x, y, z * (.35 + .8 * q), z * (.25 + .55 * q), q < .4 ? '#ffffff' : '#ffc83e', 0, 1, q < .5 ? 2 : 1);
    for (let i = 0; i < 6 + 3 * much; i++) { const a = i * TAU / (6 + 3 * much) + .4 + q, d = z * (.4 + 1.1 * q); P(x + cos(a) * d, y + sin(a) * d * .75, i % 2 ? '#fff2a8' : '#ff8a30', q < .5 ? 3 : 2); }
    if (q < .3) star(x, y, 2 + much, '#fff4c0');
  }
  function area(x, y, t, n, all, first) {
    const part = 4, w = part * all, left = round(x) - w / 2, h = i => round(4 + 5 * sin(i / w * PI * 1.15 + .15)), open = first ? min(1, t / 450) : 1, now = first ? 0 : min(1, t / 350), seen = w * open;
    P(left - 3, y - 12, '#0c0a1c', 3, 14); P(left - 3, y - 1, '#0c0a1c', w + 5, 3);
    for (let i = 0; i < seen; i++) { P(left + i - 1, y - h(i) - 2, '#0c0a1c', 3, 3); if (i % part === 0) for (let j = 2; j < h(i); j += 2) P(left + i, y - j, '#ffffff'); }
    for (let i = 0; i < seen; i++) {
      const k = floor(i / part), last = k === n - 1 && now < 1;
      if (k < n - 1 || k === n - 1 && (i % part) / part <= now) P(left + i, y - h(i), last ? '#ffffff' : i % part ? '#6ab4ff' : '#3f7fd8', 1, h(i));
      P(left + i, y - h(i) - 1, first && t < 450 && i > seen - 3 ? '#ffffff' : '#ffe14a');
    }
    P(left - 2, y, '#ffffff', w + 3, 1); P(left - 2, y - 11, '#ffffff', 1, 11);
  }
  function papers(x0, y0, x1, y1, q) {
    for (let i = 0; i < 6; i++) {
      const v = q * 1.4 - i * .07; if (v < 0 || v > 1) continue;
      const X = round(x0 + (x1 - x0) * v), Y = round(y0 + (y1 - y0) * v + sin(v * PI) * [-13, 5, -7, 10, -2, -18][i]), w = [5, 3, 5, 4][floor(v * 9 + i) % 4], h = w === 3 ? 6 : 5;
      P(X - 3, Y - 3, '#2a3050', w + 2, h + 2); P(X - 2, Y - 2, '#ffffff', w, h); for (let j = 1; j < h - 1; j += 2) P(X - 1, Y - 2 + j, '#8a94b8', w - 2, 1);
    }
  }
  function blow(from, x, y, t, r, n) {
    const [c, l] = look(n), q = min(1, t / 170), v = (t - 170) / (TIME.arcs - 170);
    if (q < 1) return from.forEach(([a, b]) => { for (let i = 5; i >= 0; i--) { const e = max(0, q - i * .06); disc(a + (x - a) * e, b + (y - b) * e, 4 - i * .6, i ? c : l); } });
    glow(x, y, round(r * 1.5), c, 1 - v); ring(x, y, r * (.4 + 1.2 * v), r * (.3 + v), v < .5 ? '#ffffff' : c, 0, 1, v < .6 ? 3 : 1);
    for (let i = 0; i < 12; i++) { const a = i * TAU / 12, d = r * (.5 + 1.4 * v); P(x + cos(a) * d, y + sin(a) * d, i % 2 ? l : c, v < .6 ? 3 : 1); }
  }

  return {
    sign, merge, name, wave, lit, dose, arcs, blow, chain, whirl, struck, area, papers, TIME, FLIES, has: n => !!HAND[n],
    on(ctx) { cx = ctx; },
    hand: (n, x, y, t) => { const s = swell(t, TIME.hand); if (s > 0) HAND[n](x, y, t, s); },
    item: (k, x, y, t) => { const s = swell(t, TIME.hand); if (s > 0) item(k, x, y, t, s); },
    fly, strike: (n, x, y, t, r, ghost) => STRIKE[n](x, y, t, r, ghost), heal, shield
  };
})();
