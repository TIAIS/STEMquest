const Scene = (() => {
  const NAMES = ['Newton', 'Einstein', 'Tesla', 'Galilei', 'Noether', 'Pauli', 'Euler', 'Curie', 'Euclid', 'Tao', 'Erdős', 'Archimedes', 'Alhazen', 'Guber', 'Boulder', 'Pendulum', 'Spark', 'Legionary', 'Augur', 'Velite', 'Archimedes’ Slayer', 'Rioter', 'Zealot', 'Stone Thrower', 'Peter the Lector', 'Palace Guard', 'Court Astrologer', 'Desert Rider', 'Alhazen’s Warden', 'Swiss Guard', 'Inquisitor', 'Informer', 'Pope Urban VIII', 'National Guard', 'Public Accuser', 'Sans-culotte', 'Judge Coffinhal', 'Brownshirt', 'Propagandist', 'Student Agitator', 'Bonfire', 'Minister Rust', 'Prison Guard', 'Interrogator', 'Secret Agent', 'Commissar Yezhov', 'Baton Officer', 'Military Censor', 'Gas Trooper', 'General Onganía', 'Security Robot', 'Chatbot', 'Drone', 'The Founder', 'The Investor', 'The Merger', 'The Quaestor', 'Hierax', 'The Market Inspector', 'Melchior Inchofer', 'The Innkeeper', 'Oswald Teichmüller', 'Trofim Lysenko', 'Commissioner Margaride', 'The Crawler', 'Dementia Don', 'Black Hole'];
  const cv = document.createElement('canvas'), cx = cv.getContext('2d'), tmp = document.createElement('canvas'), tx = tmp.getContext('2d'), wax = document.createElement('canvas'), wx = wax.getContext('2d'), img = {};
  const still = matchMedia('(prefers-reduced-motion:reduce)').matches, LEN = { attack: 950, use: 560, hit: 620, burst: 900, cast: 1150 }, COL = [.14, .38, .63, .86], ZIGZAG = 6;
  let battle = null, figs = new Map(), W = 0, H = 0, k = 2, laneH = 24, wallH = 60, now = null, sparks = [], purse = [], casts = [], signs = [], adding = null, union = null, flash = 0, shot = 0, last = 0;
  cv.setAttribute('aria-hidden', 'true');

  const SHAPES = { small: { s: 32, w: 36, h: 32, mid: 14, r: 16, top: 41, shadow: 11 }, 'Black Hole': { s: 72, w: 66, h: 58, mid: 26, r: 26, top: 56, shadow: 17, x: .25, lanes: 1.5, drop: 10 },
    'Archimedes’ Slayer': { s: 48, w: 48, h: 47, mid: 21, r: 22, top: 55, shadow: 16, x: .3 },
    'Peter the Lector': { s: 72, w: 62, h: 68, mid: 36, r: 24, top: 75, shadow: 0, x: .2, lanes: 2, drop: 2 }, alone: { s: 72, w: 46, h: 55, mid: 26, r: 22, top: 65, shadow: 14, x: .38, lanes: 1.5 },
    'Alhazen’s Warden': { s: 72, w: 58, h: 66, mid: 32, r: 25, top: 77, shadow: 21, x: .28, lanes: 1.5, drop: 2 },
    'Pope Urban VIII': { s: 72, w: 64, h: 70, mid: 36, r: 26, top: 77, shadow: 0, x: .2, lanes: 1.75, drop: 2 },
    'Judge Coffinhal': { s: 72, w: 66, h: 70, mid: 40, r: 25, top: 79, shadow: 0, x: .2, lanes: 1.75, drop: 0 },
    'Minister Rust': { s: 72, w: 54, h: 68, mid: 34, r: 24, top: 77, shadow: 21, x: .2, lanes: 1.5, drop: 2 }, Bonfire: { s: 48, w: 44, h: 40, mid: 15, r: 20, top: 47, shadow: 21, x: .41, drop: 2 },
    'Commissar Yezhov': { s: 72, w: 66, h: 66, mid: 38, r: 24, top: 75, shadow: 0, x: .21, lanes: 1.75, drop: 3 }, retouched: { s: 72, w: 42, h: 44, mid: 24, r: 18, top: 63, shadow: 14, x: .155, other: .31, drop: 2 },
    'General Onganía': { s: 72, w: 54, h: 70, mid: 36, r: 25, top: 79, shadow: 19, x: .2, lanes: 1.5, drop: 2 }, Clementina: { s: 64, w: 60, h: 60, mid: 32, r: 30, top: 67, shadow: 0, x: .75, lanes: 1.35, drop: 3 },
    'The Founder': { s: 72, w: 50, h: 66, mid: 36, r: 23, top: 77, shadow: 17, x: .15, lanes: 1.5, drop: 2 }, 'The Investor': { s: 72, w: 54, h: 68, mid: 36, r: 25, top: 77, shadow: 19, x: .33, lanes: 1.5, drop: 2 },
    'The Merger': { s: 128, w: 92, h: 118, mid: 62, r: 40, top: 123, shadow: 36, x: .28, lanes: 2.2, drop: 4 },
    mini: { s: 72, w: 54, h: 60, mid: 30, r: 24, top: 69, shadow: 18, x: .28, lanes: 1.5, drop: 2 }, 'The Crawler': { s: 72, w: 66, h: 60, mid: 28, r: 27, top: 67, shadow: 26, x: .28, lanes: 1.5, drop: 2 },
    ...Object.fromEntries([1, 1.15, 1.3, 1.45, 1.6].map((z, i) => ['don' + i, { s: Math.ceil(72 * z), w: Math.round(56 * z), h: Math.round(68 * z), mid: Math.round(34 * z), r: Math.round(24 * z), top: Math.round(75 * z), shadow: Math.round(20 * z), x: .24 + i * .008, lanes: 1.5 + i * .17, drop: 2 }])),
    low: { s: 96, w: 70, h: 90, mid: 46, r: 32, top: 93, shadow: 27, x: .28, lanes: 2.75, drop: 3 } };
  const looks = u => u.type || u.name, mini = u => !!ENEMIES[looks(u)]?.mini, changed = u => ['The Quaestor', 'The Crawler'].includes(looks(u)) && !!u.phase, boss = u => looks(u) === 'Black Hole', crowd = u => looks(u) === 'Peter the Lector', lonely = u => crowd(u) && !!phaseOf(u)?.alone, jailer = u => looks(u) === 'Alhazen’s Warden', keyless = u => jailer(u) && !!phaseOf(u)?.opens, throned = u => looks(u) === 'Pope Urban VIII', judging = u => looks(u) === 'Judge Coffinhal', leaver = u => looks(u) === 'Minister Rust', fire = u => looks(u) === 'Bonfire', clerk = u => looks(u) === 'Commissar Yezhov', lost = u => clerk(u) && !!u.print, general = u => looks(u) === 'General Onganía', duo = u => ['The Founder', 'The Investor'].includes(looks(u)), merged = u => looks(u) === 'The Merger', floats = u => ['Chatbot', 'Drone'].includes(looks(u)), ward = u => u.side === 'ward', don = u => looks(u) === 'Dementia Don', shape = u => SHAPES[don(u) ? 'don' + sizeOf(u) : lonely(u) ? 'alone' : lost(u) ? 'retouched' : merged(u) && low() ? 'low' : looks(u)] || SHAPES[mini(u) ? 'mini' : 'small'], low = () => H < 140, has = n => !!img[n]?.naturalWidth;
  const sizeOf = u => { let n = typeof DEN === 'object' ? Math.min(DEN.sizes - 1, Math.floor((u.hits || 0) / DEN.hits)) : 0; while (n && SHAPES['don' + n].s > wallH + (u.lane + SHAPES['don' + n].lanes) * laneH - 16) n--; return n; };
  const icon = (u, cls = '') => { const n = NAMES.indexOf(looks(u)); return n < 0 || !has('icons') ? '' : `<u class="face ${cls}" style="background-position-x:calc(${-16 * n}px*var(--k))"></u>`; };
  const fileOf = n => `art/${n.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace('’', '').replaceAll(' ', '-')}.png`;
  const MID = { Boulder: [-1, -2], Pendulum: [1.5, 1], Spark: [-.5, -1], Legionary: [-1, 0], Augur: [.5, 0], Velite: [-1, 0], 'Archimedes’ Slayer': [1, 0], Rioter: [-2.5, 0], Zealot: [-2, 0], 'Stone Thrower': [-2, 0], 'Palace Guard': [0, 0], 'Court Astrologer': [0, 0], 'Desert Rider': [0, 0], 'Alhazen’s Warden': [0, 0], 'Swiss Guard': [0, 0], Inquisitor: [0, 0], Informer: [0, 0], 'Pope Urban VIII': [0, 0], 'National Guard': [0, 0], 'Public Accuser': [0, 0], 'Sans-culotte': [0, 0], 'Judge Coffinhal': [0, 0], Brownshirt: [0, 0], Propagandist: [0, 0], 'Student Agitator': [0, 0], Bonfire: [0, 0], 'Minister Rust': [0, 0], 'Prison Guard': [0, 0], Interrogator: [0, 0], 'Secret Agent': [0, 0], 'Commissar Yezhov': [0, 0], 'Baton Officer': [0, 0], 'Military Censor': [0, 0], 'Gas Trooper': [0, 0], 'General Onganía': [0, 0], 'Security Robot': [0, 0], Chatbot: [0, 0], Drone: [0, 0], 'The Founder': [-5, 0], 'The Investor': [0, 0], 'The Merger': [0, 0] };
  const portrait = n => { const [x, y] = MID[n] || [0, 0], s = (SHAPES[n === 'Dementia Don' ? 'don0' : n] || SHAPES[ENEMIES[n]?.mini ? 'mini' : 'small']).s; return `<div class="figure"><u style="width:calc(${s}px*var(--k));height:calc(${s}px*var(--k));background-image:url(${fileOf(n)});background-size:auto 100%;transform:translate(calc(${x}px*var(--k)),calc(${y}px*var(--k)))"></u></div>`; };
  const setK = () => { const d = devicePixelRatio || 1; k = Math.max(1, Math.round(2 * d)) / d; document.documentElement.style.setProperty('--k', k); };
  function layout(field) {
    const w = field.clientWidth, h = field.clientHeight; setK();
    const nw = Math.ceil(w / k), nh = Math.ceil(h / k), moved = nw !== W || nh !== H;
    if (moved) { W = cv.width = nw; H = cv.height = nh; }
    cv.style.width = W * k + 'px'; cv.style.height = H * k + 'px';
    laneH = Math.max(21, Math.min(30, Math.floor((H - 70) / 4))); wallH = H - 4 * laneH - 10; img['The Merger'] = img[low() ? 'The Merger Small' : 'The Merger Large'];
    if (cv.parentNode !== field) field.prepend(cv);
    return moved;
  }
  const spot = u => { const { x: own, other, lanes = 1, w } = shape(u), at = other && !(u.lane % 2) ? other : own, x = at && u.home ? Math.max(w / 2 / W, at + (u.row === 'front' ? .09 : -.09)) : at, mob = u.side === 'enemy' && (battle?.units.some(crowd) ? .42 : battle?.units.some(throned) ? .41 : battle?.units.some(general) ? .43 : battle?.units.some(mini) ? .45 : 0); return { x: Math.round((x || (mob || COL[u.side === 'enemy' ? (u.row === 'back' ? 0 : 1) : u.row === 'front' ? 2 : 3])) * W) + (x || mob ? 0 : u.lane % 2 ? ZIGZAG : -ZIGZAG), y: wallH + Math.round((u.lane + lanes) * laneH) - 5 }; };
  const go = (f, anim) => { f.anim = anim; f.t = performance.now(); };

  function sync(b, field, who) {
    const jump = layout(field) || b !== battle;
    if (b !== battle) { battle = b; figs = new Map(); sparks = []; purse = []; casts = []; signs = []; adding = union = null; flash = shot = 0; }
    now = who;
    const big = b.units.find(don); if (big) img['Dementia Don'] = img['Dementia Don ' + (sizeOf(big) + 1)];
    b.units.forEach((u, i) => {
      let f = figs.get(u.id); const p = spot(u), fresh = !f;
      if (!f) figs.set(u.id, f = { i: lost(u) ? 0 : i, ...p, anim: u.hp > 0 ? 'wait' : 'fall', t: u.hp > 0 ? 0 : -1e6, down: u.hp <= 0 });
      if (f.u && lonely(u) && !lonely(f.u)) f.left = { t: performance.now(), x: f.x, y: f.y };
      f.u = u; f.to = p; if (jump || fresh && lost(u)) { f.x = p.x; f.y = p.y; } else if (fresh && u.from) { f.x = p.x; f.y = p.y; f.born = performance.now(); } else if (fresh && fire(u)) { f.x = p.x; f.y = p.y; f.lit = performance.now(); } else if (fresh) { f.x = p.x + (u.side === 'enemy' ? -80 : 90); f.y = p.y; }
      if (u.hp <= 0 && !f.down) go(f, 'fall'); else if (u.hp > 0 && f.down) go(f, 'wait');
      f.down = u.hp <= 0;
      const sent = !!(u.dismissed || u.benched);
      if (sent !== !!f.sent) { f.sent = sent; f.away = false; if (!jump) f.walk = performance.now(); f.letter = !!u.dismissed; }
      else if (!sent && !!u.away !== !!f.away) { f.away = !!u.away; if (!jump) f.pulled = performance.now(); }
      const locked = u.hp > 0 && !!b.effects?.some(e => e.locked?.[u.id]);
      if (locked !== !!f.locked) { f.locked = locked; f.turned = jump ? 0 : performance.now(); }
      if (!!u.bare !== !!f.bare) { f.bare = !!u.bare; if (f.bare && !jump) f.brushed = performance.now(); }
      const by = b.units.find(x => x.hp > 0 && (x.list?.includes(u.id) || x.quota?.includes(u.id))), paper = u.hp <= 0 || !by ? 0 : by.list?.includes(u.id) ? by.list.indexOf(u.id) + 1 : 'x';
      if (paper !== (f.paper || 0)) { if (!f.paper && !jump) f.noted = performance.now(); f.paper = paper; }
      const gather = !f.down && typeof bossNext === 'function' && bossNext(u) === 'Collapse';
      if (gather && !f.gather) f.t0 = performance.now(); f.gather = gather;
      const el = document.getElementById('u-' + u.id); f.el = el;
      if (el) { const { w, h } = shape(u); el.style.cssText = `left:${(p.x - w / 2) * k}px;top:${(p.y - h + 2) * k}px;width:${w * k}px;height:${h * k}px;--lift:${Math.max(0, 8 - (p.y - h + 2) * k)}px;--side:${Math.max(0, (lost(u) ? 54 : duo(u) ? 78 : 40) - p.x * k)}px${crowd(u) || throned(u) || judging(u) || leaver(u) || clerk(u) || general(u) || duo(u) || merged(u) || mini(u) ? `;--mark:${(p.y - h + 2) * k >= (merged(u) ? 56 : 24) ? -24 : merged(u) ? Math.round(h * k * .62) : 60}px` : ''}`; 
        const sign = el.querySelector('mark'); if (sign) el.style.setProperty('--push', Math.max(0, sign.offsetWidth / 2 + 3 - p.x * k) + 'px'); }
    });
    const bubble = big && field.querySelector('.speech'); if (bubble) bubble.style.top = Math.max(30, Math.round((spot(big).y - shape(big).s) * k + 8 - bubble.offsetHeight)) + 'px';
    const last = !big && b.speech && b.units.find(u => u.id === b.speech.id), words = last && field.querySelector('.speech');
    if (words) { const p = spot(last), { w, h } = shape(last); words.style.right = 'auto'; words.style.left = 0; words.style.left = Math.max(14, Math.min((p.x + w * .22) * k, field.clientWidth - words.offsetWidth - 8)) + 'px'; words.style.top = Math.max(30, Math.round((p.y - h) * k + 8 - words.offsetHeight)) + 'px'; }
    const place = document.getElementById('u-place'), mover = place && b.units.find(u => u.id === who);
    if (mover) { const { w, h } = shape(mover), p = spot({ ...mover, row: otherRow(mover.row) }); place.style.cssText = `left:${(p.x - w / 2) * k}px;top:${(p.y - h + 2) * k}px;width:${w * k}px;height:${h * k}px`; }
    for (const [id, f] of figs) if (lost(f.u) && !b.units.some(u => u.id === id)) {
      if (b.units.some(u => u.print && u.hp > 0)) { figs.delete(id); shot = performance.now(); } else if (f.down) { if (!f.ends) figs.delete(id); } else { f.ends = f.down = true; f.el = null; go(f, 'fall'); }
    }
    for (const [id, f] of figs) if (duo(f.u) && !f.melts && !b.units.some(u => u.id === id)) { const to = [...figs.values()].find(g => g.u.from?.includes(id)); if (to?.born) { f.melts = to.born; f.into = to; f.el = null; f.down = true; } else figs.delete(id); }
    for (const [id, f] of figs) if (!f.run && !f.melts && !f.ends && !b.units.some(u => u.id === id)) { f.run = performance.now(); f.el = null; f.down = true; }
  }
  const act = (id, anim, what) => { const f = figs.get(id); if (f && !f.down) { go(f, anim); f.what = what; f.aim = f.u.plan?.aim; if (what === 'Purge') f.hits = [...f.u.quota || []]; if (what === 'Falling Blade') f.cut = { lanes: [...f.u.blade || []], t: f.t }; } };
  function hits(ids, blast) {
    if (blast) flash = performance.now();
    if (union && UNITS[union.name].power && !union.arcs && ids.length) union.arcs = { ids, t: performance.now() };
    const swept = [...figs.values()].flatMap(f => f.spin?.stops || []);
    ids.forEach(id => { const f = figs.get(id), past = swept.findIndex(p => p.g === f); if (!f || past >= 0 && past < swept.length - 1) return; if (!f.down) go(f, 'hit'); if (!union?.arcs?.ids.includes(id) && !casts.some(c => c.flies && c.to.includes(id)) && past < 0) sparks.push({ x: f.to.x, y: f.to.y - shape(f.u).mid - 1, t: performance.now() }); });
  }

  function coins(tokens) {
    const f = tokens && [...figs.values()].find(f => don(f.u)); if (!f) return;
    const s = shape(f.u), t = performance.now(), n = Math.min(60, Math.round(1.6 * Math.sqrt(tokens)));
    for (let i = 0; i < n; i++) {
      const dir = Math.random() * 2 - 1;
      purse.push({ t: t + Math.random() * Math.min(260, n * 9), x: f.to.x + dir * s.r * .5, y: f.to.y - s.mid - Math.random() * s.r * .6, floor: Math.min(H - 2, f.to.y + 1 + Math.random() * 13), vx: dir * 62 + Math.random() * 24 - 6, vy: -55 - Math.random() * 75, spin: Math.random() * 6, lies: 500 + Math.random() * 500 });
    }
  }
  function spill(time) {
    const G = 330;
    purse = purse.filter(c => {
      const t = (time - c.t) / 1000; if (t < 0) return true;
      const down = (-c.vy + Math.sqrt(c.vy * c.vy + 2 * G * Math.max(0, c.floor - c.y))) / G, hop = c.vy * -.3, up = 2 * hop / G, end = down + up, rests = still || t >= end, left = (still ? 0 : end) + c.lies / 1000 - t;
      if (left < 0) return false; if (left < .24 && Math.floor(time / 60) % 2) return true;
      const at = still ? end : Math.min(t, end), b = Math.max(0, at - down), x = Math.round(Math.max(3, Math.min(W - 4, c.x + c.vx * (at - b) + c.vx * .4 * b))), y = Math.round(rests ? c.floor : b ? c.floor - hop * b + G * b * b / 2 : c.y + c.vy * t + G * t * t / 2);
      const box = (a, b, w, h, colour) => { cx.fillStyle = colour; cx.fillRect(x + a, y + b, w, h); };
      if (rests) { box(-3, -2, 7, 4, '#120e1c'); box(-2, -1, 5, 2, '#f0b838'); box(-2, -1, 3, 1, '#fff0a0'); return true; }
      const w = [5, 3, 1, 3][Math.floor(t * 14 + c.spin) % 4], l = -(w >> 1);
      box(l - 1, -2, w + 2, 5, '#120e1c'); box(l, -3, w, 7, '#120e1c'); box(l, -2, w, 5, '#f0b838'); box(l, -2, 1, 4, '#fff0a0'); if (w === 5) { box(-1, -1, 3, 1, '#a86818'); box(0, 0, 1, 2, '#a86818'); }
      return true;
    });
  }

  function cast(id, what) {
    const f = figs.get(id); if (!f || f.down) return 0;
    if (what.kind === 'unit') return collaborate(f, what);
    if (what.kind === 'spin') return spin(f, what.to);
    const flies = what.kind === 'attack' && (what.flies ?? Effects.FLIES), T = Effects.TIME;
    go(f, 'cast'); casts.push({ ...what, flies, f, t: performance.now() });
    return T.hand + (what.look === 'chain' ? T.fly + (what.to.length - 1) * T.link : flies ? T.fly : 0);
  }
  function spin(f, to) {
    const T = Effects.TIME, l = to.map(id => figs.get(id)).filter(Boolean); if (still || !l.length) { go(f, 'attack'); return 430; }
    let t = T.wind + T.run; go(f, 'spin');
    f.spin = { t: f.t, home: { ...f.to }, stops: l.map((g, i) => { if (i) t += T.turns[Math.min(i, T.turns.length) - 1]; return { g, x: g.to.x + Math.round(shape(g.u).r * .8), y: g.to.y + 1, t }; }) };
    return t;
  }
  function spins(f, time) {
    if (f.anim !== 'spin') return f.spin = null;
    const s = f.spin, T = Effects.TIME, t = time - s.t, end = s.stops.at(-1).t, way = [{ ...s.home, t: T.wind }, ...s.stops, { ...s.stops.at(-1), t: end + 90 }, { ...f.to, t: end + 90 + T.home }];
    if (t >= way.at(-1).t) { f.spin = null; f.x = f.to.x; f.y = f.to.y; return go(f, 'wait'); }
    const i = Math.max(1, way.findIndex(p => p.t > t)), a = way[i - 1], b = way[i], q = Math.max(0, Math.min(1, (t - a.t) / (b.t - a.t))), e = i === 1 || i === way.length - 1 ? q * q * (3 - 2 * q) : q;
    f.x = a.x + (b.x - a.x) * e; f.y = a.y + (b.y - a.y) * e;
    s.fast = t < end ? (Math.max(0, t) / end) ** 1.3 : Math.max(0, 1 - (t - end - 90) / T.home); s.turn = (s.turn || 0) + Math.min(60, time - (s.at || time)) * (.011 + .034 * s.fast); s.at = time;
    for (const [j, p] of s.stops.entries()) if (t >= p.t && !p.hit) { p.hit = time; if (j < s.stops.length - 1 && !p.g.down) go(p.g, 'hit'); }
  }
  function whirls(f) {
    const s = f.spin, n = looks(f.u), X = Math.round(f.x), Y = Math.round(f.y), R = 21 - 11 * s.fast, c = Math.cos(s.turn); if (!has(n)) return;
    cx.fillStyle = '#12102466'; for (let y = -2; y <= 2; y++) { const r = Math.round(11 * Math.sqrt(1 - y * y / 7)); cx.fillRect(X - r, Y + y, 2 * r, 1); }
    Effects.on(cx); Effects.whirl(X, Y - 13, s.turn, R, s.fast, true);
    const w = Math.max(14, Math.round(32 * Math.abs(c)));
    cx.save(); cx.translate(X, 0); if (c < 0) cx.scale(-1, 1); if (f.bare && !sold(f)) cx.globalAlpha = .5; cx.drawImage(img[n], (s.fast < .45 ? 3 : 0) * 32, 0, 32, 32, -(w >> 1), Y - 32, w, 32); cx.restore();
    Effects.whirl(X, Y - 13, s.turn, R, s.fast, false);
  }
  function spells(time, back) {
    const T = Effects.TIME; Effects.on(cx);
    for (const c of casts) {
      const t = time - c.t, n = looks(c.f.u), x = Math.round(c.f.x) - 19, y = Math.round(c.f.y) - 16, after = t - T.hand;
      if (after < 0) { if (!back) c.kind === 'item' ? Effects.item(c.name, x, y, t) : Effects.hand(n, x, y, t); continue; }
      if (c.look === 'chain' && c.flies) { if (!back) Effects.chain([[x, y], ...c.to.map(id => figs.get(id)).filter(Boolean).map(body)], after); continue; }
      for (const id of c.to || []) {
        const f = figs.get(id); if (!f) continue;
        const [X, Y, r] = body(f);
        if (c.kind === 'heal' && after < T.heal) Effects.heal(X, Y, after, r, back);
        if (c.kind === 'mp' && after < T.heal) Effects.heal(X, Y, after, r, back, ['#4f8cff', '#a8d4ff']);
        if (c.kind === 'shield' && after < T.shield) Effects.shield(n, X, Y, after, r, back);
        if (!c.flies || back) continue;
        if (after < T.fly) Effects.fly(n, x, y, X, Y, after);
        else if (after < T.fly + T.strike && c.look !== 'area') Effects.strike(n, X, Y, after - T.fly, r, (dx, flip, colour) => ghost(f, time, dx, flip, colour));
      }
    }
    if (!back) casts = casts.filter(c => time - c.t < T.hand + Math.max(T.heal, T.shield, T.fly + T.strike, c.look === 'chain' ? T.fly + c.to.length * T.link + T.strike : 0));
    if (!back) for (const f of figs.values()) {
      const e = f.down || f.away || !f.el ? null : battle.effects?.find(e => e.blow && e.who.includes(f.u.id)), n = e ? ABILITIES[e.name].over - e.left : -1;
      if (!e) { f.area = null; continue; }
      if (!f.area || f.area.n !== n) f.area = { n, t: time, from: !f.area || n < f.area.n ? -1 : f.area.n };
      const [X, Y, r] = body(f); Effects.area(X, Math.max(14, Y - r - 5), time - f.area.t, n, ABILITIES[e.name].over, f.area.from < 0);
    }
  }
  function collaborate(f, what) {
    const T = Effects.TIME, time = performance.now(), start = what.change ? T.sign : 0, from = battle.collab;
    if (what.change) { hand(f); adding = { ...what.change, f, t: time, from, x: Math.round(f.x) - 19, y: Math.round(f.y) - 16 }; }
    if (!what.name) return start;
    union = { ...what, t: time + start, from };
    return start + T.merge + 450;
  }
  const hand = f => { go(f, 'cast'); casts.push({ kind: 'hand', f, t: performance.now() }); };
  const heart = () => ({ x: Math.round(W / 2), y: Math.max(20, wallH - 32) }), body = f => [Math.round(f.x), Math.round(f.y) - shape(f.u).mid, shape(f.u).r];
  function quantities(time) {
    if (adding && (battle.collab !== adding.from || (union && time >= union.t))) { const s = signs[adding.i]; if (s) s.t = time; adding = null; }
    const T = Effects.TIME, c = heart(), melt = union && time >= union.t, exp = melt && battle.collab === union.from ? [] : battle.collab?.exp || [];
    const shown = [0, 1, 2, 3].filter(i => exp[i] || (!melt && adding?.i === i));
    [0, 1, 2, 3].forEach(i => {
      const at = shown.indexOf(i), to = c.x + (at - (shown.length - 1) / 2) * 29; if (at < 0) return melt && battle.collab === union.from ? 0 : signs[i] = null;
      const s = signs[i] ||= { x: to, t: time, exp: exp[i] }; s.x += (to - s.x) * .2; if (s.exp !== exp[i]) { if (s.exp) s.t = time; s.exp = exp[i]; }
      const y = c.y + (still ? 0 : Math.round(Math.sin(time / 420 + i * 1.4)));
      if (exp[i]) Effects.sign(i, exp[i], s.x, y, time, Math.max(0, 1 - (time - s.t) / 300));
      if (adding?.i === i && !melt) { const t = time - adding.t - 430, q = Math.min(1, t / (T.sign - 460)), e = 1 - (1 - q) ** 2; if (t > 0) Effects.sign(i, adding.exp, adding.x + (s.x - adding.x) * e, adding.y + (c.y - adding.y) * e - Math.sin(q * Math.PI) * 10, time, 1 - q); }
    });
  }
  function unite(time) {
    if (!union || time < union.t) return;
    const T = Effects.TIME, c = heart(), u = union, t = time - u.t, after = t - T.merge;
    if (!u.list) {
      const l = u.exp.flatMap((exp, i) => exp ? [{ i, exp, x: signs[i]?.x ?? c.x, y: c.y }] : []);
      u.list = l.length > 1 ? l : Array.from({ length: Math.min(4, Math.abs(l[0].exp)) }, () => ({ ...l[0] }));
      u.by.forEach(id => { const f = figs.get(id); if (f && !f.down) hand(f); });
    }
    if (after < 0) return Effects.merge(u.list, c.x, c.y, t);
    const run = after - 220, who = u.who.map(id => figs.get(id)).filter(Boolean);
    const unit = UNITS[u.name];
    if (unit.dose) { if (run > 0 && run < T.dose) who.forEach(f => Effects.dose(body(f)[0], body(f)[1], run, body(f)[2])); }
    else if (unit.heal || unit.mp) { if (run > 0 && run < T.heal) who.filter(f => !f.down && !f.away).forEach(f => [true, false].forEach(back => { if (unit.heal) Effects.heal(body(f)[0], body(f)[1], run, body(f)[2], back); if (unit.mp) Effects.heal(body(f)[0] + (unit.heal ? 4 : 0), body(f)[1], run, body(f)[2], back, ['#4f8cff', '#a8d4ff']); })); }
    else if (unit.foes) {
      const xs = who.map(f => f.x), a = Math.max(...xs) + 30, b = Math.min(...xs) - 30;
      who.forEach(f => { const t = run - (a - f.x) / (a - b) * T.wave; if (t > 0 && t < T.lit) Effects.lit(u.name, body(f)[0], body(f)[1], t, body(f)[2], true); });
      if (run > 0 && run < T.wave) Effects.wave(u.name, a + (b - a) * run / T.wave, wallH - 8, H - 10, run / T.wave, -1);
    } else if (!unit.power) {
      const xs = [...figs.values()].filter(f => f.u.side === 'party').map(f => f.x), a = Math.min(...xs) - 24, b = Math.max(...xs) + 30;
      who.forEach(f => { const t = run - (f.x - a) / (b - a) * T.wave; if (t > 0 && t < T.lit) Effects.lit(u.name, body(f)[0], body(f)[1], t, body(f)[2]); });
      if (run > 0 && run < T.wave) Effects.wave(u.name, a + (b - a) * run / T.wave, wallH - 8, H - 10, run / T.wave);
    }
    if (u.arcs && time - u.arcs.t < T.arcs) u.arcs.ids.forEach(id => { const f = figs.get(id); if (f) Effects[unit.kind === 'physical' ? 'blow' : 'arcs'](u.by.map(i => figs.get(i)).filter(p => p && !p.down).map(p => [Math.round(p.x) - 14, Math.round(p.y) - 15]), body(f)[0], body(f)[1], time - u.arcs.t, body(f)[2], u.name); });
    if (after < T.named) Effects.name(u.name, c.x, c.y, after, W);
    else if (battle.collab !== u.from) union = null;
  }
  function ghost(f, time, dx, flip, colour) {
    const n = looks(f.u), { s, drop = 0 } = shape(f.u), p = pose(f, time); if (!has(n)) return;
    tmp.width = tmp.height = s; if (flip) { tx.translate(s, 0); tx.scale(-1, 1); }
    tx.drawImage(img[n], (p.melt ? (lost(f.u) ? 7 : 0) : p.f) * s, 0, s, s, 0, 0, s, s); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = colour; tx.globalAlpha = .75; tx.fillRect(0, 0, s, s);
    cx.drawImage(tmp, Math.round(f.x) - (s >> 1) + dx, Math.round(f.y) - s + 1 + drop);
  }

  function pose(f, time) {
    const p = motion(f, time);
    if (jailer(f.u)) return keyless(f.u) ? { ...p, f: p.f + 7 } : p.f < 2 && !p.melt && bossNext(f.u) === 'Flood' ? { ...p, f: p.f + 5 } : p;
    if (throned(f.u)) return f.anim === 'fall' ? { f: 7, x: 0, y: 0, white: p.white } : { ...p, x: f.anim === 'hit' ? Math.round(p.x / 2) : 0, y: 0, f: p.f < 2 && bossNext(f.u) === 'Sentence' ? p.f + 5 : p.f };
    if (judging(f.u)) {
      if (f.anim === 'fall') return { f: 7, x: 0, y: 0, white: p.white };
      const t = time - f.t, up = f.anim === 'burst' && (f.what === 'Falling Blade' ? t < 420 : BOSS_MOVES[f.what]?.raises && t > 260);
      return { ...p, x: f.anim === 'hit' ? Math.round(p.x / 2) : 0, y: 0, f: up || (p.f < 2 && f.u.blade) ? 5 + p.f % 2 : p.f };
    }
    if (leaver(f.u) || general(f.u)) {
      if (f.anim !== 'fall') return { ...p, x: Math.round(p.x / 2), y: 0 };
      const t = time - f.t, go = Math.max(0, t - 260); return { f: 5, flip: t > 260, x: -Math.round(go * .06), y: go && !still ? -(Math.floor(t / 110) % 2) : 0, white: p.white, melt: t > 1900 ? 1 : 0 };
    }
    if (lost(f.u)) return { ...p, f: p.f + 7, x: Math.round(p.x / 2), y: 0 };
    if (clerk(f.u)) { const writes = f.anim === 'burst' && f.what === 'Quota' ? 5 + Math.floor((time - f.t) / 130) % 2 : p.f < 2 && !p.melt && bossNext(f.u) === 'Purge' ? p.f + 5 : p.f; return { ...p, f: writes, x: f.anim === 'hit' ? Math.round(p.x / 2) : 0, y: 0 }; }
    if (ward(f.u)) {
      if (f.anim === 'fall') return { f: 6, x: 0, y: 0, white: p.white };
      return { f: f.anim === 'hit' && time - f.t < 430 ? 3 : f.u.hp < f.u.maxHp / 2 ? 4 + (still ? 0 : Math.floor(time / 400) % 2) : still ? 0 : Math.floor(time / 340) % 3, x: f.anim === 'hit' ? Math.round((p.x || 0) / 2) : 0, y: 0, white: p.white };
    }
    if (duo(f.u)) {
      if (f.anim !== 'fall') return { ...p, x: Math.round(p.x / 2) };
      const t = time - f.t; return { f: t < 260 ? 4 : t < 680 ? 5 : 6, x: 0, y: 0, white: t < 90 };
    }
    if (merged(f.u)) {
      return { ...p, x: Math.round(p.x / 2), f: p.f < 2 && ['Restructuring', 'Mass Layoffs'].includes(bossNext(f.u)) ? p.f + 5 : p.f };
    }
    if (don(f.u)) return { ...p, x: Math.round(p.x / 2) };
    if (mini(f.u)) return { ...p, x: Math.round(p.x / 2), f: p.f + (changed(f.u) ? 5 : 0) };
    if (floats(f.u) && !still && f.anim !== 'fall') return { ...p, y: p.y - 1 - Math.round(Math.sin(time / 380 + f.i * 2)) };
    if (fire(f.u)) { const size = f.anim === 'fall' ? 0 : Math.min(2, f.u.step || 0); return { ...p, x: f.anim === 'hit' ? p.x : 0, y: 0, f: size * 2 + (still ? 0 : Math.floor(time / 150) % 2) }; }
    if (!crowd(f.u)) return p;
    if (lonely(f.u)) return { ...p, f: p.f + 7 };
    return { ...p, x: Math.round(p.x / 3), y: 0, f: p.f < 2 && !p.melt && bossNext(f.u) === 'Stoning' ? p.f + 5 : p.f };
  }
  const throws = f => f.anim === 'attack' && looks(f.u) === 'Erdős' && (f.what === 'Throw' || f.what !== 'Strike' && f.u.row === 'back');
  function motion(f, time) {
    const u = f.u, big = boss(u), dir = u.side === 'party' ? -1 : 1, beat = still ? 0 : time + f.i * 170;
    if (LEN[f.anim] && time - f.t > LEN[f.anim]) go(f, 'wait');
    const t = Math.max(0, time - f.t), idle = big ? { f: Math.floor(beat / 120) % 8, x: 0, y: -Math.round(1 + Math.sin(beat / 520)) } : { f: Math.floor(beat / 520) % 2, x: 0, y: 0 };
    if (f.anim === 'fall') return u.side === 'party' ? { f: t < 260 ? 4 : t < 640 ? 5 : 6, x: 0, y: 0, white: t < 70 } : { f: big ? idle.f : 4, x: 0, y: 0, white: t < 90, melt: Math.min(1, Math.max(0, t - 90) / 1000) };
    if (f.anim === 'attack') {
      const step = t < 130 ? t / 130 : t > 780 ? Math.max(0, (950 - t) / 170) : 1, hit = t > 400 && t < 700;
      return { f: big ? (hit ? 21 : idle.f) : t < 130 || t > 700 ? 0 : throws(f) ? 7 : hit ? 3 : 2, x: dir * Math.round(step * 9 + (hit ? 6 : 0) - (t > 130 && t < 400 ? 2 : 0)), y: t < 130 || t > 780 ? -Math.round(3 * Math.sin(step * Math.PI)) : 0 };
    }
    if (f.anim === 'cast') return { f: t < 700 ? 2 : t < 1050 ? 3 : 0, x: 0, y: 0 };
    if (f.anim === 'use') return { f: t < 480 ? 3 : 0, x: 0, y: 0 };
    if (f.anim === 'burst' && !big) return { f: t < 160 ? 2 : t < 700 ? 3 : 0, x: 0, y: 0 };
    if (f.anim === 'burst' && f.what === 'Singularity') return { f: 12 + (still ? 0 : Math.floor(t / 65) % 8), x: 0, y: 0, pull: still ? 0 : t };
    if (f.anim === 'burst') return { f: t < 180 ? 20 : t < 560 ? 21 : 22, x: 0, y: 0 };
    const shake = f.anim === 'hit' && t < 430 ? { x: -dir * 2 + (Math.floor(t / 45) % 2 ? 2 : -2), white: t < 70 || (t > 140 && t < 210) } : null;
    if (f.gather) { const g = time - f.t0; return { ...(g < 480 ? { f: 8 + Math.floor(g / 120), x: 0 } : { f: 12 + (still ? 0 : Math.floor(g / 65) % 8), x: still ? 0 : Math.floor(g / 50) % 2, pull: still ? 0 : g }), y: 0, ...shake }; }
    return shake ? { f: big ? idle.f : 4, y: 0, ...shake } : idle;
  }
  const noise = n => { const s = Math.sin(n * 12.9898) * 43758.5453; return s - Math.floor(s); };

  const WALLS = ['buenos-aires-institute', 'silicon-valley-servers', 'silicon-valley-hall'].flatMap(n => ['wall-' + n, 'floor-' + n]), bare = p => ['-buenos-aires', '-silicon-valley'].includes(p), PLACES_OF = typeof WORLDS === 'object' ? WORLDS.map(w => '-' + w.scene) : [];
  const place = () => { const at = typeof BATTLES === 'object' && BATTLES[battle.index]?.scene; return at ? '-' + at : PLACES_OF[typeof worldOf === 'function' ? worldOf(battle.index) : -1] || ''; };
  const behindOf = p => { if (typeof BATTLES === 'object' && BATTLES[battle.index]?.behind) return BATTLES[battle.index].behind; const w = p && typeof worldOf === 'function' ? WORLDS[worldOf(battle.index)] : null; return w?.stages[battle.index - w.first]?.behind; };
  function background() {
    const p = place(), behind = behindOf(p), at = behind ? p + '-' + behind : p, wall = has('wall' + at) ? 'wall' + at : 'wall' + p, floor = has('floor' + at) ? 'floor' + at : 'floor' + p, ground = 'ground' + p;
    const x = Math.round((W - 264) / 2);
    cx.fillStyle = '#1d1b30'; cx.fillRect(0, 0, W, H);
    if (has(wall)) cx.drawImage(img[wall], x, wallH - img[wall].naturalHeight + Math.max(0, Math.min(12, 65 - wallH)));
    if (has(floor)) for (let l = 0; l < 5; l++) { const h = l < 4 ? laneH : 10; cx.drawImage(img[floor], 0, l * 30, 264, h, x, wallH + l * laneH, 264, h); }
    if (has(ground)) cx.drawImage(img[ground], x, wallH + Math.round((4 * laneH - 84) / 2));
    if (battle.effects?.some(e => e.name === 'Lights out')) { cx.fillStyle = 'rgba(4,6,20,.5)'; cx.fillRect(0, 0, W, H); }
  }
  function rain(time) {
    if (still || place() !== '-paris') return;
    for (let i = 0; i < 46; i++) {
      const long = 300 + noise(i) * 260, n = Math.floor(time / long + noise(i + 70)), q = (time / long + noise(i + 70)) % 1, end = wallH + noise(i * 3 + n * 7) * (H - wallH), x = noise(i * 5 + n * 11) * (W + 30), y = q * 1.15 * end;
      if (y < end) { cx.fillStyle = 'rgba(190,210,232,.4)'; for (let k = 0; k < 5; k++) cx.fillRect(Math.round(x - (y + k) * .2), Math.round(y + k), 1, 1); }
      else { const r = 1 + Math.round((q * 1.15 - 1) * 20), X = Math.round(x - end * .2), Y = Math.round(end); cx.fillStyle = 'rgba(200,220,240,.45)'; cx.fillRect(X - r, Y, 1, 1); cx.fillRect(X + r, Y, 1, 1); cx.fillRect(X - 1, Y - 1, 2, 1); }
    }
  }
  function mist(time) {
    if (place() !== '-gottingen') return;
    for (let i = 0; i < 5; i++) {
      const w = 90 + noise(i) * 70, x = still ? noise(i + 3) * W : (noise(i + 3) * (W + w) + time * (.004 + noise(i + 6) * .004)) % (W + w) - w, y = wallH - 26 + i * 13;
      for (let k = -5; k <= 5; k++) { const r = w / 2 * Math.sqrt(1 - k * k / 36); cx.fillStyle = `rgba(214,190,164,${i < 3 ? .1 : .055})`; cx.fillRect(Math.round(x + w / 2 - r), Math.round(y + k), Math.round(2 * r), 1); }
    }
    if (still) return;
    for (let i = 0; i < 9; i++) {
      const long = 6500 + noise(i) * 4000, n = Math.floor(time / long + noise(i + 40)), q = (time / long + noise(i + 40)) % 1, end = wallH + noise(i * 7 + n) * (H - wallH - 6), y = Math.min(end, q * 1.3 * end), lies = q * 1.3 > 1;
      const x = noise(i * 5 + n * 3) * W + (lies ? 0 : Math.sin(y / 11 + i) * 6), a = lies ? 1 - (q * 1.3 - 1) / .3 : 1; if (a <= 0) continue;
      cx.globalAlpha = a; cx.fillStyle = ['#d88430', '#e8b048', '#b04c2c'][i % 3]; cx.fillRect(Math.round(x), Math.round(y), lies || Math.sin(y / 5 + i) > 0 ? 3 : 1, lies || Math.sin(y / 5 + i) > 0 ? 1 : 3); cx.globalAlpha = 1;
    }
  }
  function snow(time) {
    if (place() !== '-moscow') return;
    for (let i = 0; i < 54; i++) {
      const near = i % 4 === 0, long = (near ? 5200 : 8200) + noise(i) * 3000, t = still ? noise(i + 9) * long : time, n = Math.floor(t / long + noise(i + 40)), q = (t / long + noise(i + 40)) % 1, end = wallH + noise(i * 7 + n) * (H - wallH), y = q * 1.12 * end, lies = q * 1.12 > 1;
      cx.fillStyle = lies ? 'rgba(255,255,255,.45)' : near ? 'rgba(255,255,255,.9)' : 'rgba(206,222,248,.6)'; cx.fillRect(Math.round(noise(i * 5 + n * 3) * (W + 20) - Math.min(y, end) * .1 + Math.sin(Math.min(y, end) / 13 + i) * 4), Math.round(Math.min(y, end)), near && !lies ? 2 : 1, near && !lies ? 2 : 1);
    }
  }
  function neon(time) {
    if (still || place() !== '-buenos-aires' || behindOf(place()) || noise(Math.floor(time / 90)) < .82 || Math.floor(time / 2300) % 3) return;
    cx.fillStyle = 'rgba(16,16,44,.55)'; cx.fillRect(Math.round((W - 264) / 2) + 196, wallH - 120 + 50 + Math.max(0, Math.min(12, 65 - wallH)), 24, 11);
  }
  function glow(f, time) {
    if (!fire(f.u) || f.down || f.run) return;
    const X = Math.round(f.x), Y = Math.round(f.y), size = Math.min(2, f.u.step || 0), R = (34 + size * 12 + (still ? 0 : Math.sin(time / 90) * 2)) * (f.lit ? Math.min(1, (time - f.lit) / 500) : 1);
    for (const [q, c] of [[1, 'rgba(255,150,50,.12)'], [.72, 'rgba(255,176,70,.14)'], [.45, 'rgba(255,214,110,.16)']]) { cx.fillStyle = c; for (let k = -Math.floor(R * q * .4); k <= R * q * .4; k++) { const r = Math.round(R * q * Math.sqrt(Math.max(0, 1 - (k / (R * q * .4)) ** 2))); cx.fillRect(X - r, Y + k, 2 * r, 1); } }
  }
  function letter(x, y) {
    const box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x) + a, Math.round(y) + b, w, h); };
    box(-8, -6, 16, 13, '#1a1428'); box(-7, -5, 14, 11, '#ece4cc'); box(-7, -5, 14, 1, '#ffffff'); box(6, -4, 1, 10, '#b0a48c'); for (let k = 0; k < 3; k++) box(-5, -3 + k * 2, k === 2 ? 5 : 9, 1, '#7c7060'); box(2, 2, 3, 3, '#b03038');
  }
  function walks(f, time) {
    const s = shape(f.u).s, n = looks(f.u), wait = f.sent && f.letter ? 520 : 0, t = time - f.walk - wait, q = t / 900;
    if (q >= 1) { f.walk = 0; return f.sent; }
    if (!has(n)) return true;
    const far = t < 0 ? 0 : f.sent ? q * (W - f.x + 24) : (1 - q) * (W - f.x + 24), x = Math.round(f.x + far), hop = t < 0 || still ? 0 : Math.floor(t / 100) % 2, fr = f.u.hp <= 0 ? 5 : t < 0 ? 4 : hop, y = Math.round(f.y);
    cx.fillStyle = '#12102466'; for (let k = -2; k <= 2; k++) { const r = Math.round(11 * Math.sqrt(1 - k * k / 7)); cx.fillRect(x - r, y + k, 2 * r, 1); }
    cx.save(); cx.translate(x, 0); if (f.sent && t > 0) cx.scale(-1, 1); cx.drawImage(img[n], fr * s, 0, s, s, -s / 2, y - s + 1 - hop, s, s); cx.restore();
    if (t < 0) letter(x, y - 44 - Math.round(Math.max(0, 1 - (time - f.walk) / 160) * 14));
    return true;
  }
  function blades(time, part) {
    const f = [...figs.values()].find(g => judging(g.u) && !g.down), after = f?.cut ? time - f.cut.t : 1e9, falls = after < 1000; if (!f || part !== 'ground' && falls !== (part === 'falls')) return;
    for (const lane of after < 1000 ? f.cut.lanes : f.u.blade || []) {
      const foot = wallH + Math.round((lane + 1) * laneH) - 5, who = [...figs.values()].find(g => g.u.side === 'party' && g.u.lane === lane); if (!who) continue;
      if (part === 'ground') {
        const a = Math.round(W * .52), top = wallH + lane * laneH + 1, dim = after < 1000 ? Math.max(0, 1 - after / 900) : 1;
        cx.fillStyle = `rgba(214,44,56,${((still ? .3 : .27 + .08 * Math.sin(time / 260)) * dim).toFixed(2)})`; cx.fillRect(a, top, W - a, laneH - 2);
        cx.fillStyle = `rgba(255,130,120,${(.75 * dim).toFixed(2)})`; for (let x = a; x < W; x += 6) { cx.fillRect(x, top, 3, 1); cx.fillRect(x, top + laneH - 3, 3, 1); }
        continue;
      }
      const drop = after > 1e6 || after > 1000 ? 0 : after < 330 ? -3 * Math.min(1, after / 200) : after < 520 ? ((after - 330) / 190) ** 2 * 34 : after < 700 ? 34 : 34 - (after - 700) / 300 * 90;
      const x = Math.round(who.x), y = foot - 36 + Math.round(drop + (still || drop ? 0 : Math.sin(time / 380) * 1.2));
      cx.fillStyle = '#c8b48c'; for (let k = 0; k < 16; k++) if (k % 3) { cx.fillRect(x - 8, y - 20 - k, 1, 1); cx.fillRect(x + 7, y - 20 - k, 1, 1); }
      const box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
      box(-13, -20, 26, 7, '#1a1428'); box(-12, -19, 24, 5, '#7c4430'); box(-12, -19, 24, 1, '#b87850');
      for (let k = -12; k < 12; k++) { const h = 5 + Math.round((k + 12) * 7 / 23); box(k, -14, 1, h + 2, '#1a1428'); box(k, -13, 1, h - 1, k < -7 ? '#f0f6ff' : k > 7 ? '#7c88a8' : '#a4b0cc'); box(k, -14 + h, 1, 1, '#ffffff'); }
      if (after > 500 && after < 640) for (let k = 0; k < 14; k++) { cx.fillStyle = k % 2 ? '#ffffff' : '#a8b8d0'; const v = Math.PI * (1 + k / 13), R = 8 + (after - 500) / 7; cx.fillRect(Math.round(x + Math.cos(v) * R * 1.3), Math.round(foot + Math.sin(v) * R * .6), 2, 2); }
    }
  }
  function charge(f, time) {
    if (f.down || !battle.effects?.some(e => e.accused === f.u.id)) return;
    const x = Math.min(W - 14, Math.round(f.x) + 8), y = Math.round(f.y) - 33 + (still ? 0 : Math.round(Math.sin(time / 300))), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    if (battle.effects.some(e => BOSS_MOVES[e.name]?.together)) {
      for (const c of ['#1a1428', '#a86c3c', '#dca468']) for (let k = 0; k < 13; k++) { if (c === '#1a1428') { box(k - 2, k - 1, 4, 3, c); box(11 - k, k - 1, 4, 3, c); } else if (c === '#a86c3c') { box(k - 1, k, 2, 1, c); box(12 - k, k, 2, 1, c); } else { box(k, k, 1, 1, c); box(12 - k, k, 1, 1, c); } }
      return;
    }
    box(-1, -1, 12, 15, '#1a1428'); box(0, 0, 10, 13, '#ecdcb0'); box(0, 0, 10, 1, '#fffbe4'); box(9, 1, 1, 12, '#b09468'); for (let k = 0; k < 3; k++) box(2, 2 + k * 2, k === 2 ? 4 : 6, 1, '#7c5c48'); box(4, 7, 5, 5, '#1a1428'); box(5, 7, 3, 5, '#c02a34'); box(4, 8, 5, 3, '#c02a34'); box(5, 8, 1, 1, '#f07060');
  }
  const DIGITS = { 1: ['.x.', 'xx.', '.x.', '.x.', 'xxx'], 2: ['xx.', '..x', '.x.', 'x..', 'xxx'], 3: ['xx.', '..x', '.x.', '..x', 'xx.'], x: ['x.x', 'x.x', '.x.', 'x.x', 'x.x'] };
  function slip(f, time) {
    if (!f.paper || f.down || f.away || f.sent) return;
    const x = Math.min(W - 12, Math.round(f.x) + 8), y = Math.round(f.y) - 33 + (still ? 0 : Math.round(Math.sin(time / 300) - Math.max(0, 1 - (time - (f.noted || -1e6)) / 260) * 12)), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    box(-1, -1, 12, 15, '#1a1428'); box(0, 0, 10, 13, '#ece4cc'); box(0, 0, 10, 1, '#ffffff'); box(9, 1, 1, 12, '#b0a48c');
    DIGITS[f.paper].forEach((l, b) => [...l].forEach((c, a) => c === 'x' && box(2 + a * 2, 2 + b * 2, 2, 2, f.paper === 'x' ? '#c02a34' : '#2a2440')));
  }
  function brush(f, time) {
    if (sold(f)) return tag(f, time);
    const t = time - (f.brushed || -1e6), q = t / 640; if (q > 1 || f.down) return;
    const x = Math.round(f.x + Math.sin(q * Math.PI * 5) * 12), y = Math.round(f.y - 33 + q * 30), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    for (let i = 0; i < 30; i++) { const z = noise(i); if (z < q * 1.1 && z > q - .5) { cx.fillStyle = i % 3 ? '#b8bcc8' : '#e8eaf0'; cx.fillRect(Math.round(f.x + (noise(i + 60) - .5) * 26), Math.round(f.y - 33 + z * 30), 4, 2); } }
    for (let k = 0; k < 12; k++) box(4 + k, -5 - k, 3, 3, '#1a1428'); for (let k = 0; k < 11; k++) box(5 + k, -5 - k, 1, 2, k < 3 ? '#d8dce8' : '#c8783c'); box(-1, -3, 6, 6, '#1a1428'); box(0, -2, 4, 4, '#e8eaf0'); box(0, 0, 2, 2, '#9ca0b0');
  }
  const sold = f => battle.effects?.some(e => e.bare === f.u.id && BOSS_MOVES[e.name]?.word);
  function tag(f, time) {
    if (!f.bare || f.down || !sold(f)) return;
    const t = time - (f.brushed || -1e6), x = Math.min(W - 14, Math.round(f.x) + 7), y = Math.round(f.y) - 31 - Math.round(Math.max(0, 1 - t / 220) * 14) + (still ? 0 : Math.round(Math.sin(time / 320))), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    box(4, -5, 1, 4, '#ece4cc'); box(2, -2, 6, 1, '#1a1428'); box(0, -1, 10, 13, '#1a1428'); box(-1, 1, 12, 11, '#1a1428'); box(1, 0, 8, 11, '#ffd23e'); box(0, 2, 10, 9, '#ffd23e'); box(1, 0, 8, 1, '#fff2b0'); box(8, 2, 2, 9, '#c88c20'); box(4, 1, 2, 2, '#1a1428'); box(2, 4, 6, 1, '#7c3c1c'); box(4, 4, 2, 6, '#7c3c1c');
  }
  function melts(f, time) {
    const t = time - f.melts, q = Math.min(1, t / 760), n = looks(f.u), s = shape(f.u).s; if (q === 1) return figs.delete([...figs].find(e => e[1] === f)[0]);
    if (!has(n)) return;
    const e = q * q, X = f.x + (f.into.x - f.x) * e, Y = f.y + (f.into.y - f.y) * e, h = Math.round(s * (1 - .55 * e)), w = Math.round(s * (1 - .35 * e));
    tmp.width = tmp.height = s; tx.drawImage(img[n], 6 * s, 0, s, s, 0, 0, s, s); tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = Math.min(1, q * 1.3); tx.fillStyle = '#c45c6c'; tx.fillRect(0, 0, s, s);
    for (let b = 0; b < s; b += 2) { const wave = still ? 0 : Math.round(Math.sin(b * .35 + t * .02) * 3 * q); cx.drawImage(tmp, 0, b, s, 2, Math.round(X - w / 2 + wave), Math.round(Y + 3 - h + b * h / s), w, Math.ceil(2 * h / s)); }
  }
  function rises(f, time) {
    const t = time - f.born - 420, n = looks(f.u), { s, shadow, drop = 0 } = shape(f.u), X = Math.round(f.x), Y = Math.round(f.y); if (t < 0 || !has(n)) return;
    const q = Math.min(1, t / 720), up = still ? 1 : q < .7 ? .2 + .92 * Math.sin(q / .7 * Math.PI / 2) : 1.12 - .12 * (q - .7) / .3, wide = still ? 1 : 1 + .3 * (1 - q) - (up > 1 ? (up - 1) * .6 : 0), h = Math.round(s * up), w = Math.round(s * wide);
    cx.fillStyle = '#12102466'; for (let y = -2; y <= 2; y++) { const r = Math.round(shadow * wide * Math.sqrt(1 - y * y / 7)); cx.fillRect(X - r, Y + y, 2 * r, 1); }
    tmp.width = tmp.height = s; tx.drawImage(img[n], (t > 860 && Math.floor(t / 60) % 2 ? 5 : 7) * s, 0, s, s, 0, 0, s, s); tx.globalCompositeOperation = 'source-atop'; tx.globalAlpha = Math.max(0, 1 - t / 760); tx.fillStyle = '#c45c6c'; tx.fillRect(0, 0, s, s);
    for (let b = 0; b < s; b += 2) { const wave = still ? 0 : Math.round(Math.sin(b * .2 + t * .018) * 4 * (1 - q)); cx.drawImage(tmp, 0, b, s, 2, Math.round(X - w / 2 + wave), Math.round(Y + 1 + drop - h + b * h / s), w, Math.ceil(2 * h / s)); }
    if (!still) for (let i = 0; i < 34; i++) { const z = t / 700 - noise(i) * .4; if (z < 0 || z > 1) continue; const a = (noise(i + 40) - .5) * 100, d = i % 3 ? 3 : 4; cx.fillStyle = i % 4 ? '#c45c6c' : i % 8 ? '#90dcff' : '#f4a094'; cx.fillRect(Math.round(X + a * (.4 + z)), Math.round(Y - 6 - Math.sin(z * Math.PI) * (26 + noise(i + 9) * 34)), d, d); }
  }
  const GOO = ['#1c1218', '#46303a', '#6c4a4c', '#94695f', '#c69c88', '#f6e2d0'];
  function dissolves(f, time) {
    const t = time - f.t, n = looks(f.u), { s, shadow, drop = 0 } = shape(f.u), z = s / 128, X = Math.round(f.x), Y = Math.round(f.y), ease = q => q * q * (3 - 2 * q), part = (from, long) => still ? +(t > 500) : Math.max(0, Math.min(1, (t - from) / long));
    const grown = ease(part(900, 1900)), rx = Math.min(56 * z, X - 3) * ease(part(700, 700)) * (.72 + .28 * grown), ry = 2 + 8 * z * grown, py = Y - 1; if (!has(n)) return;
    const row = (x, y, w, c) => { cx.fillStyle = c; cx.fillRect(Math.round(x), Math.round(y), Math.round(w), 1); }, slow = still ? 0 : time / 900;
    if (grown < .3) { cx.fillStyle = '#12102466'; for (let y = -2; y <= 2; y++) { const r = Math.round(shadow * Math.sqrt(1 - y * y / 7)); cx.fillRect(X - r, Y + y, 2 * r, 1); } }
    const edge = (y, side) => .96 + .04 * Math.sin(y * .45 / z + side * 2.4 + slow * .7);
    if (rx > 3) for (const [grow, c, up] of [[1.5, GOO[0], 0], [0, GOO[1], 0], [-1.5, GOO[2], -1], [-4, GOO[3], -2.5]]) {
      const b = ry + grow * .7; for (let y = -Math.floor(b); y <= b; y++) { const w = Math.max(0, 1 - Math.abs(y / (b + .4)) ** 2.2) ** .5 * (rx + grow * 1.2), l = w * edge(y, 0), r = w * edge(y, 1); if (w > 1 && (grow > -4 || y < 1)) row(X - l, py + y + up, l + r, c); }
    }
    if (grown > .3) for (const [a, b, w] of [[-.62, -.5, 13], [-.7, -.3, 7], [.02, -.72, 16], [.12, -.55, 8], [.5, -.42, 9], [-.2, .1, 11], [.38, .3, 12], [-.5, .34, 8]]) { const x = X + a * rx + Math.sin(slow + a * 9), y = py + b * ry; row(x, y, w * z * grown, GOO[4]); row(x + 2, y - 1, w * z * grown * .55, GOO[5]); }
    if (grown > .6) for (let i = 0; i < 9; i++) { const y = (noise(i + 3) - .5) * ry * 1.3, w = Math.sqrt(1 - (y / ry) ** 2) * rx * .8, x = X + (noise(i + 30) * 2 - 1) * w + Math.sin(slow + i) * 2; row(x, py + y, 3 + noise(i) * 7, i % 3 ? GOO[1] : '#5c9aa4'); }
    if (part(700, 2000) < 1) {
      const q = part(700, 2000), F = s - drop, dying = t < 700, fr = t < 90 || !dying ? 4 : Math.floor(t / 85) % 3 ? 4 : 6, col = wax.width = wax.height = tmp.width = tmp.height = s; if (!col) return;
      tx.drawImage(img[n], fr * s, 0, s, s, 0, 0, s, s); tx.globalCompositeOperation = 'source-atop';
      if (t < 90) { tx.fillStyle = '#fff'; tx.fillRect(0, 0, s, s); } else if (q) { tx.globalAlpha = Math.min(.66, q * 1.5); const g = tx.createLinearGradient(0, 0, 0, s); g.addColorStop(0, GOO[3]); g.addColorStop(1, GOO[2]); tx.fillStyle = g; tx.fillRect(0, 0, s, s); }
      wx.imageSmoothingEnabled = false;
      for (let a = 0; a < s; a++) {
        const lag = .14 + .08 * Math.sin(a / z * .13 + 1) + .05 * Math.sin(a / z * .29) + .02 * Math.sin(a / z * .9), m = Math.max(0, Math.min(1, (q - lag) / (1 - lag - .06))), h = Math.round(F * (1 - m ** 1.7));
        if (h > 0) wx.drawImage(tmp, a, 0, 1, F, a, F - h, 1, h); if (!q && drop) wx.drawImage(tmp, a, F, 1, drop, a, F, 1, drop);
      }
      const jerk = dying && t > 90 ? Math.round(Math.sin(t / 26) * 2 * (1 - t / 900)) : 0;
      for (let b = 0; b < s; b++) { const low = Math.max(0, 1 - (F - b) / (34 * z)), w = s * (1 + .5 * q * low * low) * (1 - .42 * q ** 3), wave = q ? Math.sin(b * .16 + t * .006) * 2.4 * q * (1 - low) : 0; cx.drawImage(wax, 0, b, s, 1, Math.round(X - w / 2 + wave + jerk), Y + 1 + drop - s + b, Math.round(w), 1); }
      if (q && !still) for (let i = 0; i < 16; i++) { const v = (t - 900 - noise(i) * 1100) / 420; if (v < 0 || v > 1) continue; const x = X + (noise(i + 20) - .5) * 74 * z, y0 = Y - (30 + noise(i + 40) * 60) * z * (1 - q); row(x, y0 + (Y - y0) * v * v, 2, GOO[3]); row(x, y0 + (Y - y0) * v * v + 1, 2, GOO[4]); row(x, y0 + (Y - y0) * v * v + 2, 2, GOO[2]); }
    }
    const LEFT = [
      { at: 1250, from: [-13, -58], to: [-27, -2], out: 3000, sunk: 2, rows: ['kkkkkkkkkkk', 'kwggggggggk', 'kgdgdggL.dk', 'kgdgdggggdk', 'kddddddddtk', 'kkkkkkkkkkk'] },
      { at: 1400, from: [-12, -47], to: [21, -5], out: 3260, sunk: 3, rows: ['..kkkkkkkkk', 'kkwgggggggk', 'kwgdgdggLgk', 'kgdgdggggdk', 'kdddddddtkk', 'kkkkkkkkk..'] },
      { at: 1150, from: [-25, -56], to: [7, 2], out: 0, sunk: 1, rows: ['.kkkk.kkk.....', 'kwbbbkwbbkk.k.', 'kwbbbbbbbbkyk.', 'kbbbbbbbbkyyyk', 'kdbbbkdbbkkyk.', '.kkkk.kkk..k..'] },
      { at: 1650, from: [-1, -38], to: [-9, -1], out: 3650, sunk: 5, rows: ['...kkkk...', '.kkLLLLkk.', '.kLWWLLMk.', 'kLWWLLLLMk', 'kLWLLLLLMk', 'kLLLLLLMMk', 'kLLLLLLMMk', '.kLLLLMMk.', '.kkMMMMkk.', '...kkkk...'] }];
    const INKS = { k: '#140a10', w: '#dce6ee', g: '#707a8a', d: '#485060', t: '#2a2e3a', b: '#ccb890', y: '#f4cc54' };
    LEFT.forEach((o, i) => {
      if (still ? t < 500 : t < o.at) return; const v = part(o.at, 620), q = v * v, lies = v === 1, sink = o.sunk * part(o.at + 620, 900), bob = lies && !still ? Math.round(Math.sin(time / 520 + i * 2) * .7) : 0;
      const wide = o.rows[0].length, x = Math.round(X + (o.from[0] + (o.to[0] - o.from[0]) * v) * z - wide / 2), foot = Math.round(py + (o.from[1] + (o.to[1] - o.from[1]) * q) * z - (still ? 0 : Math.sin(v * Math.PI) * 5)) + bob;
      const on = !still && o.out && t < o.out && (t < o.out - 420 || Math.floor(t / 70) % 2), L = i === 3 ? on ? '#48a8f0' : '#26303c' : on ? i ? '#40e8a0' : '#ff3030' : '#14161e', M = i === 3 ? on ? '#1c4c9c' : '#1a2029' : L, bright = on ? '#d0f4ff' : '#485060';
      if (i === 3 && on && lies) for (let y = -3; y <= 3; y++) row(x - 4 + Math.abs(y), foot - 1 + y, wide + 8 - 2 * Math.abs(y), '#48a8f03c');
      const shown = Math.round(o.rows.length - sink); for (let b = 0; b < shown; b++) [...o.rows[b]].forEach((c, a) => { if (c !== '.') { cx.fillStyle = c === 'L' ? L : c === 'M' ? M : c === 'W' ? bright : INKS[c]; cx.fillRect(x + a, foot - shown + b, 1, 1); } });
      if (lies) { row(x - 1, foot, wide + 2, GOO[1]); row(x + 1, foot + 1, wide - 2, GOO[4]); }
      const ring = (t - o.at - 620) / 700; if (!still && ring > 0 && ring < 1) for (const d of [-1, 1]) { const r = wide / 2 + ring * 12 * z; row(X + o.to[0] * z + d * r - 2, foot, 4, GOO[4]); row(X + o.to[0] * z - r * .5, foot + d * r * .22, r, GOO[4]); }
    });
    if (!still && grown > .5) for (let i = 0; i < 7; i++) {
      const c = (t / 1000 + noise(i + 60) * 1.4) % 1.4, y = (noise(i + 11) - .5) * ry, x = Math.round(X + (noise(i + 70) * 2 - 1) * rx * .66), r = c < .9 ? Math.ceil(c * 3.4) : 0; if (t > 3700 && c < .5) continue;
      if (r) for (let j = 0; j <= r; j++) { const w = Math.round(Math.sqrt(r * r - j * j)); row(x - w, py + y - j, 2 * w + 1, j === r ? GOO[4] : GOO[3]); if (j === r - 1 && r > 1) row(x - 1, py + y - j, 1, GOO[5]); } else if (c < 1.1) for (const d of [-3, 3]) row(x + d, py + y - 3 - (c - .9) * 12, 1, GOO[4]);
    }
  }
  function figure(f, time) {
    if (f.spin) return whirls(f);
    if (f.melts) return melts(f, time);
    if (merged(f.u) && f.anim === 'fall') return dissolves(f, time);
    if (f.born && time - f.born < 1500) return rises(f, time);
    glow(f, time);
    if (f.run && fire(f.u)) { const t = time - f.run, h = Math.round(46 * (1 - t / 900)); if (t > 900) return figs.delete([...figs].find(e => e[1] === f)[0]); if (has('Bonfire')) cx.drawImage(img.Bonfire, (Math.floor(t / 90) % 2) * 48, 48 - h, 48, h, Math.round(f.x) - 24, Math.round(f.y) + 3 - h, 48, h); return; }
    if (f.run && ward(f.u)) {
      const t = time - f.run; if (t > 1500) return figs.delete([...figs].find(e => e[1] === f)[0]);
      if (has('Clementina')) cx.drawImage(img.Clementina, (Math.floor(t / 200) % 3) * 64, 0, 64, 64, Math.round(f.x - 32 + (t / 1500) ** 2 * 110), Math.round(f.y) - 60 - Math.floor(t / 110) % 2, 64, 64);
      return;
    }
    if (f.run) {
      const t = time - f.run, s = shape(f.u).s; if (t > 1100) return figs.delete([...figs].find(e => e[1] === f)[0]);
      if (has(looks(f.u))) { cx.save(); cx.translate(Math.round(f.x - t * .13), 0); cx.scale(-1, 1); cx.drawImage(img[looks(f.u)], (Math.floor(t / 90) % 2) * s, 0, s, s, -s / 2, Math.round(f.y) - s + 1 - (Math.floor(t / 90) % 2), s, s); cx.restore(); }
      return;
    }
    if (f.walk ? walks(f, time) : f.sent) return;
    if (f.away || f.pulled) {
      const hole = [...figs.values()].find(g => boss(g.u)), q = Math.min(1, (time - (f.pulled || -1e6)) / 650), v = f.away ? 1 - q : q, s = shape(f.u).s;
      if (q === 1) f.pulled = 0;
      if (q === 1 && f.away) return;
      if (hole && has(looks(f.u))) {
        const [X, Y] = body(hole), z = Math.max(.08, v), way = 1 - (1 - v) ** 2;
        cx.save(); cx.translate(Math.round(X + (f.x - X) * way), Math.round(Y + (f.y - 14 - Y) * way)); cx.rotate((1 - v) * 7); cx.scale(z, z); cx.drawImage(img[looks(f.u)], 4 * s, 0, s, s, -s / 2, -s / 2, s, s); cx.restore(); return;
      }
    }
    const u = f.u, p = pose(f, time), n = looks(u), { s, shadow, drop = 0 } = shape(u), X = Math.round(f.x), Y = Math.round(f.y), lies = u.side === 'party' && p.f === 6;
    if (p.melt === 1) { if (f.ends) figs.delete([...figs].find(e => e[1] === f)[0]); return; }
    if (f.left && has(n)) { const t = time - f.left.t; if (t > 1200) f.left = null; else cx.drawImage(img[n], 12 * s, 0, s, s, Math.round(f.left.x - s / 2 - t * .09), Math.round(f.left.y) - s + 3 - (Math.floor(t / 90) % 2), s, s); }
    if (!p.melt) { cx.fillStyle = '#12102466'; const w = lies ? 15 : shadow; if (w) for (let y = -2; y <= 2; y++) { const r = Math.round(w * Math.sqrt(1 - y * y / 7)); cx.fillRect(X + p.x - r, Y + y - (lies ? 1 : 0), 2 * r, 1); } }
    if (judging(u) && has(n) && !p.melt) stands(img[n], X - s / 2 + p.x, Y + drop + 1, p.f * s, s, time);
    if (keyless(u) && !p.melt) [[-26, -1], [19, 1], [27, -4]].forEach(([a, b], i) => dropped(X + a, Y + b, i % 2));
    if (looks(u) === 'The Quaestor' && changed(u) && !p.melt) chest(Math.round(spot(u).x) - 34, Y - 1);
    if (!has(n)) { cx.fillStyle = u.side === 'party' ? '#2b43a0' : '#7c2a34'; if (!p.melt) cx.fillRect(X - 12 + p.x, Y - 24, 24, 24); return; }
    const x = X - (s >> 1) + p.x, y = Y - s + 1 + p.y + drop, im = img[n], sx = p.f * s;
    if (f.bare && !sold(f)) cx.globalAlpha = .5;
    if (p.melt) {
      for (let a = 0; a < s; a += 2) for (let b = 0; b < s; b += 2) {
        const r = noise(a * 71 + b * 3 + 1), g = (p.melt * 1.5 - .5 * (1 - b / s) - r * .45) / .55, m = Math.max(0, g), z = m > .6 ? 1 : 2;
        if (g < 1) cx.drawImage(im, sx + a, b, z, z, Math.round(x + a + m * (r - .5) * 22), Math.round(y + b - m * m * 26), z, z);
      }
    } else if (p.white) {
      tmp.width = tmp.height = s; tx.drawImage(im, sx, 0, s, s, 0, 0, s, s); tx.globalCompositeOperation = 'source-atop'; tx.fillStyle = '#fff'; tx.fillRect(0, 0, s, s); cx.drawImage(tmp, x, y);
    } else if (p.flip) { cx.save(); cx.translate(X + p.x, 0); cx.scale(-1, 1); cx.drawImage(im, sx, 0, s, s, -Math.ceil(s / 2), y, s, s); cx.restore(); }
    else if (f.lit && time - f.lit < 600) { const h = Math.round(s * (.3 + .7 * (time - f.lit) / 600)); cx.drawImage(im, sx, s - h, s, h, x, y + s - h, s, h); }
    else cx.drawImage(im, sx, 0, s, s, x, y, s, s);
    cx.globalAlpha = 1;
    if (ward(u)) smoke(f, time);
    if (p.pull) for (let i = 0; i < 26; i++) {
      const q = (p.pull / 620 + noise(i)) % 1, r = 40 - 28 * q * q, a = noise(i + 50) * 6.283 + q * 1.6, d = q < .5 ? 2 : 1;
      cx.fillStyle = q > .6 ? '#ffffff' : q > .3 ? '#ffb93a' : '#cf4420'; cx.fillRect(Math.round(X + Math.cos(a) * r), Math.round(y + 36 + Math.sin(a) * r * .8), d, d);
    }
  }
  function smoke(f, time) {
    const n = f.down ? 9 : f.u.hp < f.u.maxHp / 2 ? 5 : 0; if (still) return;
    for (let i = 0; i < n; i++) {
      const q = (time / 2600 + noise(i + 4)) % 1, r = 2 + Math.round(q * 4), x = Math.round(f.x - 18 + noise(i * 3) * 38 + Math.sin(q * 5 + i) * 3), y = Math.round(f.y - 34 - q * 34);
      cx.fillStyle = `rgba(${i % 2 ? '70,72,92' : '104,106,126'},${(.55 * (1 - q)).toFixed(2)})`; for (let k = -r; k <= r; k++) { const w = Math.round(Math.sqrt(r * r - k * k)); cx.fillRect(x - w, y + k, 2 * w + 1, 1); }
    }
  }
  function gas(time, front) {
    const e = battle.effects?.find(e => e.gas); if (!e) { gassed = null; return; }
    if (gassed?.e !== e.gas || gassed.b !== battle) gassed = { e: e.gas, b: battle, t: time };
    const c = COL[e.gas === 'front' ? 2 : 3] * W, full = still ? 1 : Math.max(0, Math.min(1, (time - gassed.t - 380) / 700)), top = wallH + 4, deep = H - top;
    if (!front) for (const [a, b] of [[-15, .3], [12, .78]]) { const x = Math.round(c + a), y = Math.round(top + deep * b); cx.fillStyle = '#1a1428'; cx.fillRect(x - 1, y - 1, 9, 6); cx.fillStyle = '#c4ccdc'; cx.fillRect(x, y, 7, 4); cx.fillStyle = '#f0c040'; cx.fillRect(x + 3, y, 2, 4); }
    for (let i = 0; i < (front ? 18 : 30); i++) {
      const j = i + (front ? 50 : 0), t = still ? 0 : time / 1000, r = Math.round((7 + noise(j) * 7) * full * (1 + .12 * Math.sin(t * 1.3 + j))), x = c + (noise(j + 9) - .5) * 40 + Math.sin(t * .5 + j * 2) * 5, y = top + ((i + noise(j + 21)) / (front ? 18 : 30)) * (deep - 4) - Math.sin(t * .7 + j) * 3;
      cx.fillStyle = `rgba(${i % 3 ? '206,220,170' : '236,244,206'},${front ? .13 : .22})`; for (let k = -r; k <= r; k++) { const w = Math.round(1.25 * Math.sqrt(Math.max(0, r * r - k * k))); if (w) cx.fillRect(Math.round(x - w), Math.round(y + k * .75), 2 * w, 1); }
    }
  }
  let gassed = null;
  function stands(im, x, y, sx, s, time) {
    const front = 6, row = (k, from, w, c) => { cx.fillStyle = c; cx.fillRect(x + from, y + k, w, 1); };
    for (let k = -5; k < front + 4; k++) { const r = k < 0 ? 6 + k : k < front ? 7 : 5 - (k - front) * 2; row(k, k < front ? s : (k - front) * 2, k < front ? r : s - (k - front) * 2 + r, 'rgba(12,12,30,.45)'); }
    cx.save();
    for (let k = 0; k < 14; k++) { cx.globalAlpha = .36 * (1 - k / 14); const w = still ? 0 : Math.round(Math.sin(time / 420 + k * .9) * k / 12); if (k < 4) row(front + k, w, s, '#868c9e'); else cx.drawImage(im, sx, s + 3 - k * 2, s, 1, x + w, y + front + k, s, 1); }
    cx.restore();
    for (let k = 0; k < front; k++) row(k, -1, s + 2, k === 0 ? '#e4e6ea' : k === front - 1 ? '#1a1428' : k === front - 2 ? '#50586e' : '#868c9e');
    for (const a of [12, 36, 60]) { cx.fillStyle = '#50586e'; cx.fillRect(x + a, y + 1, 1, front - 2); }
    cx.fillStyle = '#1a1428'; cx.fillRect(x + s + 1, y, 1, front); cx.fillRect(x - 1, y, 1, front);
  }
  function dropped(x, y, flip) {
    const at = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(flip ? x + 9 - a - w : x + a, y + b, w, h); };
    at(-1, -1, 5, 5, '#1a1428'); at(3, 0, 7, 3, '#1a1428'); at(6, 2, 4, 2, '#1a1428'); at(0, 0, 3, 3, '#e0a030'); at(1, 1, 1, 1, '#1a1428'); at(3, 1, 6, 1, '#ffe07a'); at(7, 2, 2, 1, '#e0a030');
  }
  function chest(x, y) {
    const box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    box(-2, 0, 22, 2, '#12102466'); box(-1, -13, 20, 14, '#1a1428'); box(0, -12, 18, 5, '#8a5a24'); box(0, -12, 18, 1, '#c8903c'); box(0, -6, 18, 6, '#6a4018'); box(0, -6, 18, 1, '#a8702c'); box(2, -12, 2, 12, '#e0a030'); box(14, -12, 2, 12, '#e0a030'); box(8, -8, 3, 4, '#ffe07a'); box(9, -6, 1, 1, '#1a1428');
    for (const [a, b] of [[-5, 0], [20, -1], [23, 1], [16, 3]]) { box(a - 1, b - 1, 4, 3, '#1a1428'); box(a, b, 2, 1, '#ffe07a'); }
  }
  function frost(f, time) {
    if (f.down || f.away || f.sent || !battle.effects?.some(e => BOSS_MOVES[e.name]?.chills && e.who.includes(f.u.id))) return;
    for (let i = 0; i < 9; i++) { const q = still ? noise(i + 7) : (time / 1900 + noise(i + 7)) % 1, x = Math.round(f.x + (noise(i) - .5) * 28 + Math.sin(q * 6 + i) * 2), y = Math.round(f.y - 34 + q * 34), c = i % 3 ? '#a8dcff' : '#ffffff'; cx.fillStyle = c; cx.fillRect(x, y, 1, 1); if (i % 2) { cx.fillRect(x - 1, y, 3, 1); cx.fillRect(x, y - 1, 1, 3); } }
  }
  function padlock(f, time) {
    const t = time - (f.turned || -1e6); if (f.down || f.away || (!f.locked && t > 420)) return;
    const x = Math.round(f.x) + 6, y = Math.round(f.y) - 15 + (f.locked ? -Math.round(Math.max(0, 1 - t / 160) * 9) : Math.round((t / 420) ** 2 * 14)), up = f.locked && t > 160 ? 0 : 2;
    const box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
    box(1, -5 - up, 7, 6 + up, '#1a1428'); box(2, -4 - up, 5, 1, '#e8ecf8'); box(2, -4 - up, 1, 5 + up, '#e8ecf8'); box(6, -4 - up, 1, up ? 2 : 5, '#a0a8c4'); box(3, -3 - up, 3, 3 + up, '#1a1428');
    box(-1, 0, 11, 9, '#1a1428'); box(0, 1, 9, 7, '#e0a030'); box(0, 1, 9, 1, '#ffe07a'); box(0, 1, 1, 7, '#ffe07a'); box(0, 7, 9, 1, '#8a5414'); box(4, 3, 1, 3, '#1a1428'); box(3, 3, 3, 1, '#1a1428');
  }
  function arrow(f, time) {
    const X = Math.round(f.x), y = Math.max(1, Math.round(f.y) - shape(f.u).top) + (still ? 0 : Math.floor(time / 260) % 2);
    for (let i = -1; i < 6; i++) { cx.fillStyle = '#17152c'; cx.fillRect(X - 6 + i, y + i - 1, 12 - 2 * i, 3); }
    for (let i = 0; i < 5; i++) { cx.fillStyle = i ? '#ffd23e' : '#fff2b0'; cx.fillRect(X - 5 + i, y + i, 10 - 2 * i, 1); }
  }
  function stones(f, time) {
    const l = [...figs.values()].filter(g => g.u.side === 'party'), t = time - f.t; if (!l.length) return;
    for (let i = 0; i < 22; i++) {
      const q = (t - 60 - noise(i) * 330) / 300, to = l[i % l.length]; if (q < 0 || q > 1) continue;
      const x0 = f.x - 24 + noise(i + 9) * 52, y0 = f.y - 34, x = Math.round(x0 + (to.x - 8 + noise(i + 30) * 16 - x0) * q), y = Math.round(y0 + (to.y - 12 - y0) * q - Math.sin(q * Math.PI) * 34), d = i % 3 ? 4 : 5;
      cx.fillStyle = '#1a1428'; cx.fillRect(x - 1, y, d + 2, d); cx.fillRect(x, y - 1, d, d + 2); cx.fillStyle = '#8a8698'; cx.fillRect(x, y, d, d); cx.fillStyle = '#d8d4e0'; cx.fillRect(x, y, d - 2, 2);
    }
  }
  function special(f, time) {
    if (f.what === 'Throw Drone') {
      const g = figs.get(f.aim), t = time - f.t, z = shape(f.u).s / 72; if (!g) return;
      const x0 = f.x + 24 * z, y0 = f.y - 48 * z, x1 = g.x - 4, y1 = g.y - 14, q = (t - 140) / 380;
      if (q >= 0 && q < 1 && has('Drone')) {
        const x = x0 + (x1 - x0) * q, y = y0 + (y1 - y0) * q * q - Math.sin(q * Math.PI) * 16;
        for (let i = 1; i < 6; i++) { const p = q - i * .045; if (p > 0) { cx.fillStyle = i < 3 ? '#fff0a0' : i < 5 ? '#ff9a30' : '#7c6a70'; cx.fillRect(Math.round(x0 + (x1 - x0) * p - 12), Math.round(y0 + (y1 - y0) * p * p - Math.sin(p * Math.PI) * 16), 3, 2); } }
        cx.drawImage(img.Drone, (Math.floor(t / 50) % 2) * 32, 0, 32, 29, Math.round(x) - 16, Math.round(y) - 16, 32, 29);
      }
      const e = (t - 520) / 380;
      if (e >= 0 && e < 1) for (let i = 0; i < 26; i++) {
        const a = noise(i + 3) * 6.283, r = (6 + noise(i + 40) * 22) * (1 - (1 - e) ** 2), d = Math.max(1, Math.round((1 - e) * 6 * (.5 + noise(i + 9))));
        cx.fillStyle = e < .3 ? '#ffffff' : e + noise(i) * .3 < .6 ? '#ffd060' : e + noise(i) * .3 < .85 ? '#ff8a30' : '#6a5050'; cx.fillRect(Math.round(x1 + Math.cos(a) * r), Math.round(y1 + Math.sin(a) * r * .8 - e * 6), d, d);
      }
      return;
    }
    const l = [...figs.values()].filter(g => g.u.side === 'party' && !g.down && !g.away), t = time - f.t; if (!l.length) return;
    if (f.what === 'Flood') {
      const q = (t - 90) / 760; if (q < 0 || q > 1) return;
      const a = f.x + 6, b = W + 50, x0 = a + (b - a) * q;
      for (let lane = 0; lane < 4; lane++) {
        const foot = wallH + Math.round((lane + 1) * laneH) - 2, top = 27 - 14 * q, front = x0 - 8 + 5 * Math.sin(lane * 2.1);
        for (let x = Math.max(0, Math.round(front - 84)); x < Math.min(W, front); x += 2) {
          const d = (front - x) / 84, h = Math.round(top * (d < .08 ? d / .08 : (1 - (d - .08) / .92) ** 1.7) + (d < .8 ? 2 : 1) + Math.sin(x * .4 + t * .02) * 1.2); if (h < 1) continue;
          cx.fillStyle = '#24568c'; cx.fillRect(x, foot - h, 2, h); cx.fillStyle = '#3880b8'; cx.fillRect(x, foot - h, 2, Math.ceil(h * .65)); cx.fillStyle = '#7cc8e4'; cx.fillRect(x, foot - h, 2, Math.ceil(h * .25)); cx.fillStyle = '#f0fcff'; cx.fillRect(x, foot - h, 2, d < .22 ? 3 : 1);
        }
        for (let i = 0; i < 9; i++) { const z = noise(i + lane * 13), y = foot - top - 3 - Math.round(z * 9 * Math.abs(Math.sin(t * .012 + i))); cx.fillStyle = i % 2 ? '#ffffff' : '#a8e0f4'; cx.fillRect(Math.round(front - 14 + z * 20), Math.round(y), 2, 2); }
      }
    }
    if (f.what === 'Lights out') {
      const dark = Math.min(1, t / 260) * (t < 620 ? 1 : Math.max(0, 1 - (t - 620) / 280)), dx = t < 160 ? -4 : t < 700 ? 6 : 0, X = Math.round(f.x), Y = Math.round(f.y) - 48 + (dx > 0 ? 2 : 0);
      cx.fillStyle = `rgba(4,6,20,${(.9 * dark).toFixed(2)})`; cx.fillRect(0, 0, W, H);
      if (dark > .3) { cx.fillStyle = '#ffd84a'; cx.fillRect(X + 3 + dx, Y - 1, 2, 2); cx.fillRect(X + 8 + dx, Y - 1, 2, 2); cx.fillStyle = '#fffbe0'; cx.fillRect(X + 4 + dx, Y, 1, 1); cx.fillRect(X + 9 + dx, Y, 1, 1); }
    }
    if (f.what === 'Sentence') l.forEach((g, j) => {
      const q = (t - 60 - j * 50) / 700; if (q < 0 || q > 1) return;
      const X = Math.round(g.x), Y = Math.round(g.y), safe = g.u.guard, foot = safe ? Y - 34 : Y, w = q < .25 ? q * 48 : q < .7 ? 12 : (1 - q) * 40, h = Math.min(foot, foot * q / .18);
      [[w, '#e0a03066'], [w * .7, '#ffd84a99'], [w * .35, '#fffbe6']].forEach(([a, c]) => { cx.fillStyle = c; cx.fillRect(Math.round(X - a), 0, Math.round(2 * a), Math.round(h)); });
      if (safe) for (let k = 0; k <= 12; k++) { const a = Math.PI * (1 + k / 12); cx.fillStyle = k % 2 ? '#ffffff' : '#a8d4ff'; cx.fillRect(Math.round(X + 19 * Math.cos(a)), Math.round(Y - 15 + 21 * Math.sin(a)), 3, 2); }
      else if (q > .2) for (let k = 0; k < 12; k++) { const z = noise(k + j * 17), y = foot - ((q * 1.6 + z) % 1) * 38; cx.fillStyle = k % 2 ? '#fff6c8' : '#ffd84a'; cx.fillRect(Math.round(X + (noise(k * 3 + j) - .5) * 34), Math.round(y), 2, 2); }
    });
    if (f.what === 'Forbidden Books') l.forEach((g, j) => {
      const q = (t - 40 - j * 40) / 760; if (q < 0 || q > 1) return;
      const shut = q > .38, X = Math.round(g.x), Y = Math.round(g.y) - 44 + Math.round(Math.max(0, .2 - q) * 40), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(X + a, Y + b, w, h); };
      if (q > .85 && Math.floor(t / 40) % 2) return;
      if (!shut) { const o = Math.round(11 * (1 - Math.max(0, q - .22) / .16 * .6)); box(-o - 1, -1, 2 * o + 2, 14, '#1a1428'); box(-o, 0, 2 * o, 12, '#8c3040'); box(-o + 1, 0, 2 * o - 2, 10, '#fff0d0'); box(0, 0, 1, 11, '#a8806c'); for (let k = 0; k < 3; k++) { box(-o + 3, 2 + k * 3, o - 5, 1, '#8a6a58'); box(3, 2 + k * 3, o - 5, 1, '#8a6a58'); } }
      else { const b = q < .46 ? 1 : 0; box(-7, -1 + b, 14, 15, '#1a1428'); box(-6, b, 12, 13, '#4c3464'); box(-6, b, 12, 1, '#8c6cac'); box(4, 1 + b, 2, 11, '#fff0d0'); box(-6, 5 + b, 12, 3, '#c02a34'); box(-2, 4 + b, 5, 5, '#1a1428'); box(-1, 5 + b, 3, 3, '#ffd84a'); }
    });
    if (f.what === 'Recant') l.forEach((g, j) => {
      const C = ['#ff8a5a', '#6cc4ff', '#ffe07a', '#8cf0a0'];
      for (let i = 0; i < 16; i++) {
        const q = (t - 60 - noise(i + j * 23) * 330) / 430; if (q < 0 || q > 1) continue;
        const e = q * q, x0 = g.x + (noise(i * 5 + j) - .5) * 26, y0 = g.y - 6 - noise(i * 9 + j) * 26, x = x0 + (f.x + 25 - x0) * e, y = y0 + (f.y - 56 - y0) * e - Math.sin(q * Math.PI) * 14, d = q > .8 ? 1 : i % 3 ? 2 : 3;
        cx.fillStyle = q < .15 ? '#ffffff' : C[(i + j) % 4]; cx.fillRect(Math.round(x), Math.round(y), d, d);
      }
    });
    if (f.what === 'Night List') {
      const q = (t - 40) / 820; if (q < 0 || q > 1) return;
      const dim = Math.min(1, q * 6, (1 - q) * 6), x = Math.round(-90 + (W + 130) * q);
      cx.fillStyle = `rgba(6,8,28,${(.5 * dim).toFixed(2)})`; cx.fillRect(0, 0, W, H);
      for (const [y, long] of [[wallH + laneH * 1.4, 120], [wallH + laneH * 2.4, 128]]) for (let k = 0; k < long; k += 2) { const h = 3 + k * .3; cx.fillStyle = `rgba(255,236,160,${(.42 * dim * (1 - k / long)).toFixed(2)})`; cx.fillRect(x + k, Math.round(y - h), 2, Math.round(h * 2)); }
      l.forEach(g => { const d = g.x - x; if (d > 0 && d < 110) { cx.fillStyle = `rgba(6,8,28,${(.45 * dim).toFixed(2)})`; for (let k = 0; k < 26; k++) cx.fillRect(Math.round(g.x + 8 + k), Math.round(g.y - 2 - k * .1), 1, 4); } });
    }
    if (f.what === 'Tear Gas') {
      const to = COL[battle.effects.find(e => e.gas)?.gas === 'back' ? 3 : 2] * W;
      [[-15, .3], [12, .78]].forEach(([a, b], j) => {
        const q = (t - 60 - j * 110) / 420; if (q < 0 || q > 1) return;
        const x0 = f.x + 26, y0 = f.y - 44, x = Math.round(x0 + (to + a - x0) * q), y = Math.round(y0 + (wallH + 4 + (H - wallH - 4) * b - y0) * q - Math.sin(q * Math.PI) * 40), up = Math.floor(t / 60) % 2;
        for (let k = 1; k < 7; k++) { cx.fillStyle = `rgba(226,236,190,${.5 - k * .07})`; cx.fillRect(x - k * 5, y - Math.round(Math.cos(q * Math.PI) * -k * 3) - 1, 4, 4); }
        cx.fillStyle = '#1a1428'; cx.fillRect(x - 1, y - 1, up ? 6 : 9, up ? 9 : 6); cx.fillStyle = '#c4ccdc'; cx.fillRect(x, y, up ? 4 : 7, up ? 7 : 4); cx.fillStyle = '#f0c040'; cx.fillRect(x + (up ? 0 : 3), y + (up ? 3 : 0), up ? 4 : 2, up ? 2 : 4);
      });
    }
    if (f.what === 'Double File') l.filter(g => battle.effects.some(e => e.accused === g.u.id)).forEach(g => {
      const q = (t - 60) / 800; if (q < 0 || q > 1 || !has('Baton Officer')) return;
      const gap = q < .45 ? 74 - 50 * (q / .45) : 24, n = q < .45 ? Math.floor(t / 90) % 2 : Math.floor(t / 110) % 2 ? 3 : 2; cx.globalAlpha = Math.min(1, q * 8, (1 - q) * 6) * .85;
      for (const [s, dy] of [[1, -9], [1, 9], [-1, -9], [-1, 9]]) { cx.save(); cx.translate(Math.round(g.x - s * gap), 0); if (s < 0) cx.scale(-1, 1); cx.drawImage(img['Baton Officer'], n * 32, 0, 32, 32, -16, Math.round(g.y) - 31 + dy, 32, 32); cx.restore(); }
      cx.globalAlpha = 1;
    });
    if (f.what === 'State of Siege') {
      const q = (t - 40) / 840; if (q < 0 || q > 1) return;
      const dim = Math.min(1, q * 7, (1 - q) * 7); cx.fillStyle = `rgba(6,8,30,${(.55 * dim).toFixed(2)})`; cx.fillRect(0, 0, W, H);
      for (const [a, s] of [[.15, 1], [.85, -1]]) { const x0 = W * a, x1 = W * (.5 - s * .38 * Math.cos(q * Math.PI * 1.3)); for (let y = 0; y < H; y += 2) { const z = y / H, w = 3 + 20 * z; cx.fillStyle = `rgba(236,240,200,${(.24 * dim).toFixed(2)})`; cx.fillRect(Math.round(x0 + (x1 - x0) * z - w), y, Math.round(2 * w), 2); } }
      const c = heart(); if (q > .15 && q < .92) for (let i = 0; i < 4; i++) {
        const x = c.x + (i - 1.5) * 29, y = c.y + 12, z = Math.min(12, Math.max(0, Math.round((q - .3 - i * .07) / .12 * 12)));
        Effects.sign(i, 1, x, y, time, 0); for (const [c, o, n] of [['#1a1428', -8, 5], ['#ff4a44', -7, 3]]) { cx.fillStyle = c; for (let k = 0; k < z; k++) cx.fillRect(Math.round(x) + o + k, y + o + k, n, n); }
      }
    }
    if (f.what === 'Purge') l.filter(g => f.hits?.includes(g.u.id)).forEach((g, j) => {
      const at = t - 60 - j * 50, X = Math.round(g.x), Y = Math.round(g.y) - 16, box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(X + a, Y + b, w, h); }; if (at < 0 || at > 800) return;
      const y = at < 300 ? -58 + Math.round((at / 300) ** 2 * 50) : at < 430 ? -8 : -8 - Math.round((at - 430) / 370 * 60);
      if (at > 300) { const a = at > 640 && Math.floor(at / 40) % 2; if (!a) { box(-15, -9, 30, 18, '#c02a3466'); box(-15, -9, 30, 2, '#e03840'); box(-15, 7, 30, 2, '#e03840'); box(-15, -9, 2, 18, '#e03840'); box(13, -9, 2, 18, '#e03840'); for (let k = 0; k < 22; k++) box(-11 + k, 4 - Math.floor(k * .4), 1, 3, '#e03840'); } }
      box(-15, y, 30, 7, '#1a1428'); box(-14, y + 1, 28, 5, '#7c4430'); box(-14, y + 1, 28, 1, '#c8783c'); box(-14, y + 4, 28, 2, '#c02a34'); box(-4, y - 13, 8, 13, '#1a1428'); box(-3, y - 12, 6, 12, '#a85c34'); box(-3, y - 12, 2, 12, '#d88c50'); box(-6, y - 18, 12, 7, '#1a1428'); box(-5, y - 17, 10, 5, '#a85c34'); box(-5, y - 17, 10, 1, '#d88c50');
    });
    if (f.what === 'Scrape') {
      const xs = l.map(g => g.x), a = Math.min(...xs) - 26, b = Math.max(...xs) + 22, q = (t - 40) / 420, X = f.x + 26, Y = f.y - 40;
      if (q > 0 && q < 1) { const x = Math.round(b + (a - b) * q); cx.fillStyle = 'rgba(112,208,255,.2)'; cx.fillRect(x, wallH - 6, 16, H); cx.fillStyle = '#90dcff'; cx.fillRect(x, wallH - 6, 2, H); cx.fillStyle = '#ffffff'; cx.fillRect(x, wallH - 6, 1, H); }
      l.forEach((g, j) => { for (let i = 0; i < 15; i++) {
        const z = (t - 60 - (b - g.x) / (b - a) * 380 - noise(i + j * 19) * 120) / 330; if (z < 0 || z > 1) continue;
        const e = z * z, x0 = g.x + (noise(i * 5 + j) - .5) * 24, y0 = g.y - 4 - noise(i * 9 + j) * 26, d = z > .8 ? 2 : 3; cx.fillStyle = i % 3 ? '#70d0ff' : i % 2 ? '#ffffff' : '#50f0b0'; cx.fillRect(Math.round(x0 + (X - x0) * e), Math.round(y0 + (Y - y0) * e - Math.sin(z * Math.PI) * 10), d, d);
      } });
    }
    if (f.what === 'Buyout') {
      const q = (t - 60) / 460; if (q > 0 && q < 1) { const to = l.reduce((p, g) => p + g.x, 0) / l.length, y1 = l.reduce((p, g) => p + g.y, 0) / l.length - 18, x = Math.round(f.x - 20 + (to - f.x + 20) * q), y = Math.round(f.y - 26 + (y1 - f.y + 26) * q - Math.sin(q * Math.PI) * 34), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(x + a, y + b, w, h); };
        box(-10, -13, 20, 26, '#1a1428'); box(-9, -12, 18, 24, '#f0e8d0'); box(-9, -12, 18, 1, '#ffffff'); box(8, -11, 1, 23, '#b0a48c'); for (let k = 0; k < 6; k++) box(-6, -9 + k * 2, k % 3 === 2 ? 7 : 12, 1, '#7c7060'); box(-6, 7, 7, 1, '#303880'); box(2, 4, 6, 6, '#c02a34'); box(3, 5, 2, 2, '#f07060'); }
    }
    if (f.what === 'Disrupt' && !still) {
      const q = t / 860; if (q > 1) return; const z = Math.sin(q * Math.PI);
      for (let i = 0; i < 16; i++) { const y = Math.floor(noise(i + Math.floor(t / 70) * 17) * H), h = 3 + Math.floor(noise(i + 60 + Math.floor(t / 70)) * 11), dx = Math.round((noise(i + 120 + Math.floor(t / 70) * 5) - .5) * 54 * z); if (y + h < H && dx) { cx.drawImage(cv, 0, y, W, h, dx, y, W, h); cx.fillStyle = i % 2 ? `rgba(255,64,128,${(.3 * z).toFixed(2)})` : `rgba(64,224,255,${(.3 * z).toFixed(2)})`; cx.fillRect(0, y, W, i % 3 ? 1 : h); } }
      l.forEach((g, j) => { const X = Math.round(g.x), Y = Math.round(g.y) - 15; for (let k = 0; k < 14; k++) { const v = k / 14 * 5 + t * .012 + j, R = 19 * z; cx.fillStyle = k > 10 ? '#ffffff' : k % 2 ? '#40e0ff' : '#ff4080'; cx.fillRect(Math.round(X + Math.cos(v) * R), Math.round(Y + Math.sin(v) * R * .8), k > 10 ? 3 : 2, k > 10 ? 3 : 2); } });
    }
    if (f.what === 'Mass Layoffs') {
      const dim = Math.min(1, t / 200) * Math.max(0, Math.min(1, (900 - t) / 250)); cx.fillStyle = `rgba(110,4,20,${(.45 * dim).toFixed(2)})`; cx.fillRect(0, 0, W, H);
      const X = f.x - 2, Y = f.y - Math.round(shape(f.u).s * .54); l.forEach((g, j) => {
        const q = (t - 180 - j * 60) / 420; if (q < 0 || q > 1) return; const x1 = g.x, y1 = g.y - 15, z = Math.min(1, q * 4), n = Math.ceil(Math.hypot(x1 - X, y1 - Y) / 2);
        for (let k = 0; k < n * z; k++) { const x = Math.round(X + (x1 - X) * k / n), y = Math.round(Y + (y1 - Y) * k / n); cx.fillStyle = 'rgba(255,60,60,.45)'; cx.fillRect(x - 2, y - 2, 5, 5); } for (let k = 0; k < n * z; k++) { cx.fillStyle = '#fff0e0'; cx.fillRect(Math.round(X + (x1 - X) * k / n), Math.round(Y + (y1 - Y) * k / n), 2, 2); }
        if (q > .25) for (let k = 0; k < 9; k++) { const v = k / 9 * 6.283 + j, R = 4 + (q - .25) * 24; cx.fillStyle = k % 2 ? '#ffb0a0' : '#ff4040'; cx.fillRect(Math.round(x1 + Math.cos(v) * R), Math.round(y1 + Math.sin(v) * R), 3, 3); }
      });
    }
    if (f.what === 'Darkroom' && f === [...figs.values()].find(g => g.what === f.what && g.anim === 'burst' && !g.down)) { const q = Math.min(1, t / 420) * Math.max(0, Math.min(1, (900 - t) / 200)); cx.fillStyle = `rgba(120,8,16,${(.62 * q).toFixed(2)})`; cx.fillRect(0, 0, W, H); }
    if (f.what === 'Rouse the students' && has('Student Agitator')) [0, 1].forEach(j => {
      const q = (t - j * 70) / 830; if (q < 0 || q > 1) return;
      const to = SHAPES.Bonfire.x * W - 22, y = wallH + 3 * laneH - 5 + (j ? 5 : -7), back = q > .62, x = Math.round(q < .5 ? -20 + (to + 20) * q / .5 : !back ? to : to - (to + 20) * (q - .62) / .38), n = back || q < .5 ? Math.floor(t / 80) % 2 : 3;
      cx.save(); cx.translate(x, 0); if (back) cx.scale(-1, 1); cx.drawImage(img['Student Agitator'], n * 32, 0, 32, 32, -16, Math.round(y) - 31 - (n === 3 ? 0 : n), 32, 32); cx.restore();
      if (q > .46 && q < .66) { const z = (q - .46) / .2; cx.fillStyle = '#ffd060'; cx.fillRect(Math.round(to + 10 + z * 12), Math.round(y - 16 - Math.sin(z * Math.PI) * 9 + z * 8), 3, 3); cx.fillStyle = '#e85820'; cx.fillRect(Math.round(to + 9 + z * 12), Math.round(y - 14 - Math.sin(z * Math.PI) * 9 + z * 8), 2, 2); }
    });
    if (f.what === 'Boycott') l.forEach((g, j) => {
      const q = (t - 60 - j * 60) / 760; if (q < 0 || q > 1 || q > .85 && Math.floor(t / 40) % 2) return;
      const X = Math.round(g.x), Y = Math.round(g.y) - 16 - Math.round(Math.max(0, 1 - q / .18) * 30), box = (a, b, w, h, c) => { cx.fillStyle = c; cx.fillRect(X + a, Y + b, w, h); };
      box(-10, -12, 20, 24, '#1a1428'); box(-9, -11, 18, 22, '#ece4cc'); box(-9, -11, 18, 1, '#ffffff'); box(8, -10, 1, 21, '#b0a48c'); box(-6, -8, 12, 2, '#5c5468'); for (let k = 0; k < 4; k++) box(-6, -4 + k * 3, k % 2 ? 9 : 12, 1, '#7c7060');
      const n = Math.min(16, Math.max(0, Math.round((q - .24) / .2 * 16))); for (let k = 0; k < n; k++) { box(-8 + k, -9 + k, 2, 3, '#c02a34'); if (q > .4) box(7 - k, -9 + k, 2, 3, '#c02a34'); }
    });
    if (f.what === 'Burn the scrolls' || f.what === 'Blaze') l.forEach((g, j) => {
      const q = (t - 120 - j * 60) / 720; if (q < 0 || q > 1) return;
      for (let i = 0; i < 26; i++) {
        const p = (q * 2.2 + noise(i + j * 31)) % 1, h = (f.what === 'Blaze' ? 20 + 8 * Math.min(2, (f.u.step || 0)) : 34) * Math.sin(Math.min(1, q * 1.6) * Math.PI / 2) * (1 - Math.max(0, q - .7) / .3), x = Math.round(g.x + (noise(i * 7 + j) - .5) * 26 * (1 - p * .6) + Math.sin(p * 8 + i) * 2), d = p < .35 ? 4 : p < .7 ? 3 : 2;
        cx.fillStyle = p < .25 ? '#fff2b0' : p < .5 ? '#ffb93a' : p < .8 ? '#e0531f' : '#7a2430'; cx.fillRect(x, Math.round(g.y - p * h), d, d);
      }
    });
    if (f.what === 'Erase the proof') {
      const q = (t - 100) / 640, xs = l.map(g => g.x), a = Math.min(...xs) - 34, b = Math.max(...xs) + 26; if (q < 0 || q > 1) return;
      const x0 = a + (b - a) * q;
      for (let i = 0; i < 120; i++) { const w = noise(i) ** 2, x = Math.round(x0 - w * 46 + noise(i + 5) * 6), y = Math.round(wallH - 6 + noise(i + 200) * (H - wallH) - Math.sin(q * 9 + i) * 3), d = i % 4 ? 2 : 3; cx.fillStyle = i % 3 ? '#e8d09a' : i % 2 ? '#fff6d8' : '#b98f52'; cx.fillRect(x, y, d + 3, d); }
    }
  }
  function frame(time) {
    requestAnimationFrame(frame);
    const dt = Math.min(100, time - last); last = time;
    if (!cv.isConnected || !battle) return;
    background(); neon(time); rain(time); mist(time); snow(time); blades(time, 'ground');
    const l = [...figs.values()];
    for (const f of l) for (const c of ['x', 'y']) { f[c] += (f.to[c] - f[c]) * Math.min(1, dt / 80); if (Math.abs(f.to[c] - f[c]) < .5) f[c] = f.to[c]; }
    for (const f of l) if (f.spin) spins(f, time);
    spells(time, true); gas(time, false);
    blades(time, 'hangs');
    l.sort((a, b) => a.y - b.y || a.i - b.i).forEach(f => { figure(f, time); frost(f, time); padlock(f, time); charge(f, time); slip(f, time); brush(f, time); });
    blades(time, 'falls'); gas(time, true);
    l.filter(f => f.anim === 'burst' && !f.down).forEach(f => f.what === 'Stoning' ? stones(f, time) : special(f, time));
    const a = figs.get(now); if (a && a.anim === 'wait') (lost(a.u) && hidden(battle, a.u) ? prints(battle, a.u).map(u => figs.get(u.id)).filter(Boolean) : [a]).forEach(f => arrow(f, time));
    spells(time, false); quantities(time); unite(time);
    for (const f of figs.values()) if (throws(f)) { const t = time - f.t - 200, o = figs.get(battle.aims?.[f.u.id]); if (o && t > 0 && t < 330) { Effects.on(cx); Effects.papers(Math.round(f.x) - 22, Math.round(f.y) - 18, body(o)[0], body(o)[1], t / 330); } }
    for (const f of figs.values()) f.spin?.stops.forEach((p, i) => { if (p.hit) { Effects.on(cx); Effects.struck(p.g.to.x, p.g.to.y - shape(p.g.u).mid, time - p.hit, shape(p.g.u).r, i); } });
    spill(time);
    sparks = sparks.filter(s => time - s.t < 260);
    for (const s of sparks) { const r = 3 + Math.max(0, time - s.t) / 22; for (let i = 0; i < 8; i++) { const v = i * Math.PI / 4 + .3, d = i % 2 ? 1 : 2; for (let j = r * .5; j < r * (i % 2 ? .65 : 1) + 2; j++) { cx.fillStyle = j > r * .8 ? '#ffb93a' : '#fff'; cx.fillRect(Math.round(s.x + Math.cos(v) * j), Math.round(s.y + Math.sin(v) * j), d, d); } } }
    const w = time - shot; if (shot && w < 620) { cx.fillStyle = `rgba(255,255,255,${(.96 * (1 - Math.max(0, w - 90) / 530)).toFixed(2)})`; cx.fillRect(0, 0, W, H); }
    const g = time - flash; if (flash && g < 420) { cx.fillStyle = `rgba(255,232,180,${(.75 * (1 - Math.floor(Math.max(0, g) / 70) / 6)).toFixed(2)})`; cx.fillRect(0, 0, W, H); }
  }

  function load(ready) {
    setK(); [...NAMES.filter(n => !['The Merger', 'Dementia Don'].includes(n)), ...[1, 2, 3, 4, 5].map(n => 'Dementia Don ' + n), 'The Merger Large', 'The Merger Small', 'Clementina', 'wall', 'floor', 'wall-den', 'floor-den', 'ground-den', 'icons', ...WALLS, ...PLACES_OF.flatMap(p => ['wall' + p, 'floor' + p, ...bare(p) ? [] : ['ground' + p]])].forEach(n => { const i = img[n] = new Image(); i.onload = () => { if (n === 'icons') ready(); }; i.src = fileOf(n.replace(/ Large$|(?<=Don) 1$/, '')); });
    requestAnimationFrame(frame);
  }
  return { load, sync, act, cast, hits, coins, icon, portrait, busy: () => !!union && battle.collab === union.from };
})();
