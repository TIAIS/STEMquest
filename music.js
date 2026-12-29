const Music = (() => {
  const bytes = new Map(), sound = new Map(), left = {};
  let base = '', tunes = null, ctx = null, now = null, want = null, job = 0, off = false, hear = () => {};
  try { off = localStorage.getItem('stem-quest-music') === 'off'; } catch {}
  const get = (map, k, make, most) => { if (map.has(k)) { const v = map.get(k); map.delete(k); map.set(k, v); return v; } const v = make(); map.set(k, v); v.catch(() => map.delete(k)); if (map.size > most) map.delete(map.keys().next().value); return v; };
  const fetched = k => get(bytes, k, () => fetch(base + k + '.mp3').then(r => { if (!r.ok) throw Error(r.status); return r.arrayBuffer(); }), 6);
  const decoded = k => get(sound, k, () => fetched(k).then(b => ctx.decodeAudioData(b.slice(0))), 3);
  const position = () => { if (!now) return 0; const t = tunes[now.key], p = Math.max(0, now.at + ctx.currentTime - now.began); return p < t.to ? p : t.from + (p - t.from) % (t.to - t.from); };
  function quiet(over) {
    if (!now) return;
    if (/-map$/.test(now.key)) left[now.key] = position();
    const { gain, src } = now, t = ctx.currentTime; now = null;
    gain.gain.cancelScheduledValues(t); gain.gain.setTargetAtTime(0, t, over / 4); src.stop(t + over * 1.6);
  }
  async function begin(at, over) {
    const mine = ++job, k = want;
    if (off || !ctx || !k) return;
    try {
      const buffer = await decoded(k);
      if (mine !== job) return;
      const t = tunes[k], swap = !!now, src = ctx.createBufferSource(), gain = ctx.createGain();
      quiet(over);
      const start = ctx.currentTime + (swap ? over * 0.45 : 0.02), from = at ?? (/-map$/.test(k) && left[k] || 0), rise = from > 0 ? over * 0.5 : 0.02;
      src.buffer = buffer; src.loop = true; src.loopStart = t.from; src.loopEnd = t.to;
      gain.gain.setValueAtTime(0.0001, start); gain.gain.linearRampToValueAtTime(1, start + rise);
      src.connect(gain).connect(ctx.destination); src.start(start, from);
      now = { key: k, src, gain, at: from, began: start };
      hear('playing');
    } catch { if (mine === job) { want = null; hear('failed'); } }
  }
  function unlock() {
    if (off) return;
    if (!ctx) {
      try { navigator.audioSession.type = 'playback'; } catch {}
      const A = window.AudioContext || window.webkitAudioContext; if (!A) return;
      try { ctx = new A({ sampleRate: 32000 }); } catch { ctx = new A(); }
      if (want) begin(null, 0.9);
    }
    if (ctx.state !== 'running') ctx.resume().catch(() => {});
  }
  return {
    setup(o) { base = o.base; tunes = o.tunes; if (o.hear) hear = o.hear; }, unlock, position,
    play(k, { at, over = 0.9 } = {}) { if (!tunes?.[k]) return; if (k === want && at === undefined) return; want = k; begin(at, over); },
    stop(over = 0.9) { want = null; job++; if (ctx) quiet(over); },
    ready(keys) { if (!off && ctx) keys.forEach(k => fetched(k).catch(() => {})); },
    get key() { return now?.key; }, get off() { return off; },
    set off(v) { off = v; try { localStorage.setItem('stem-quest-music', v ? 'off' : 'on'); } catch {} if (v) { job++; if (ctx) quiet(0.3); } else { unlock(); if (ctx && want && !now) begin(null, 0.6); } },
    rest(v) { if (ctx) (v ? ctx.suspend() : ctx.resume()).catch(() => {}); },
  };
})();
Music.setup({ base: 'music/', tunes: {"syracuse-map":{"from":3.3333125,"to":56.6663125},"syracuse-battle":{"from":2.65825,"to":45.19025},"syracuse-boss":{"from":9,"to":57},"alexandria-map":{"from":5,"to":65},"alexandria-battle":{"from":2.857125,"to":48.571125},"alexandria-boss":{"from":9.9999375,"to":63.3329375},"cairo-map":{"from":4.1379375,"to":70.3449375},"cairo-battle":{"from":3.47825,"to":59.13025},"cairo-boss":{"from":11.6128125,"to":73.5478125},"rome-map":{"from":11.25,"to":63.75},"rome-battle":{"from":2.6086875,"to":44.3476875},"rome-boss":{"from":9.152625,"to":57.966625},"paris-map":{"from":3.8095,"to":64.7615},"paris-battle":{"from":3.3803125,"to":57.4653125},"paris-boss":{"from":11.8033125,"to":74.7543125},"gottingen-map":{"from":4.615375,"to":59.999875},"gottingen-battle":{"from":2.7906875,"to":47.4416875},"gottingen-boss":{"from":10.909125,"to":69.091125},"moscow-map":{"from":5.217375,"to":67.825875},"moscow-battle":{"from":3.157875,"to":53.683875},"moscow-boss":{"from":11.4285,"to":72.3805},"buenos-aires-map":{"from":4.1379375,"to":53.7931875},"buenos-aires-battle":{"from":3.5820625,"to":60.8950625},"buenos-aires-boss":{"from":12,"to":76},"silicon-valley-map":{"from":4.0678125,"to":69.1528125},"silicon-valley-battle":{"from":3.2,"to":54.4},"silicon-valley-boss":{"from":10.2856875,"to":65.1426875}} });
