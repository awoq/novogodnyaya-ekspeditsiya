/* Новогодняя экспедиция — движок */
(() => {
  "use strict";

  const SAVE_KEY = "ne_expedition_save_v1";
  const $ = sel => document.querySelector(sel);
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  /* ───── Состояние ───── */
  const fresh = () => ({
    v: 1,
    scene: "village",
    res: { crystal: 0, gear: 0, dust: 0, coin: 0 },
    inv: [],
    flags: {},
    picked: {},
    built: {},
    ach: {},
    hints: 0,
    toys: [],
    placed: [], garland: "multi",
    flakes: [],
    codex: [], codexNew: [],
    ending: null,
    time: 0,
    finishedTime: null,
    seen: {},
  });

  const G = { s: fresh(), selected: null, busy: false };

  function save() {
    checkCodex();
    try { localStorage.setItem(SAVE_KEY, JSON.stringify(G.s)); } catch (e) { /* без сохранения тоже играется */ }
  }
  function load() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      const s = JSON.parse(raw);
      const st = Object.assign(fresh(), s);
      if (!Array.isArray(s.codex)) st.codexSync = true; // старое сохранение: открыть записи без всплывашек
      return st;
    } catch (e) { return null; }
  }
  function wipe() { try { localStorage.removeItem(SAVE_KEY); } catch (e) {} }


  /* ───── Звук ───── */
  const AUDIO_KEY = "ne_expedition_audio_v1";
  const A = {
    set: (() => { try { return Object.assign({ music: 0.6, sfx: 0.8, muted: false }, JSON.parse(localStorage.getItem(AUDIO_KEY) || "{}")); } catch (e) { return { music: 0.6, sfx: 0.8, muted: false }; } })(),
    ctx: null, cur: null, curKey: null, want: null, amb: null, ambKey: null, loops: {}, unlocked: false,
  };
  const saveAudio = () => { try { localStorage.setItem(AUDIO_KEY, JSON.stringify(A.set)); } catch (e) {} };
  const mVol = () => A.set.muted ? 0 : A.set.music;
  const sVol = () => A.set.muted ? 0 : A.set.sfx * 0.76; // музыка нормализована к −16 LUFS — звуки чуть тише, чтобы баланс не изменился

  function fadeTo(au, target, ms, done) {
    const start = au.volume, t0 = performance.now();
    const step = now => {
      const k = Math.min(1, (now - t0) / ms);
      au.volume = Math.max(0, Math.min(1, start + (target - start) * k));
      if (k < 1) requestAnimationFrame(step); else done && done();
    };
    requestAnimationFrame(step);
  }
  function music(key) {
    A.want = key;
    if (!A.unlocked || A.curKey === key) return;
    const old = A.cur;
    if (old) fadeTo(old, 0, 900, () => { old.pause(); });
    A.cur = null; A.curKey = key;
    const m = MUSIC[key]; if (!m) return;
    const au = new Audio(m.src); au.loop = true; au.volume = 0; au.dataset.gain = m.gain;
    au.play().catch(() => {});
    A.cur = au;
    fadeTo(au, m.gain * mVol(), 1400);
  }
  function ambient(key) {
    if (A.ambKey === key) return;
    if (A.amb) { const o = A.amb; fadeTo(o, 0, 700, () => o.pause()); }
    A.amb = null; A.ambKey = key;
    if (!key || !A.unlocked) return;
    const f = SFX_FILES[key]; const au = new Audio(f.src); au.loop = true; au.volume = 0; au.dataset.gain = f.gain;
    au.play().catch(() => {}); A.amb = au; fadeTo(au, f.gain * sVol(), 1200);
  }
  function sfxFile(key, mult = 1) {
    if (!A.unlocked || !sVol()) return;
    const f = SFX_FILES[key]; if (!f) return;
    const au = new Audio(f.src); au.volume = Math.min(1, f.gain * mult * sVol()); au.play().catch(() => {});
  }
  function loopFile(key, on) {
    if (on) {
      if (A.loops[key] || !A.unlocked) return;
      const f = SFX_FILES[key], au = new Audio(f.src); au.loop = true; au.volume = 0; au.dataset.gain = f.gain;
      au.play().catch(() => {}); A.loops[key] = au; fadeTo(au, f.gain * sVol(), 600);
    } else if (A.loops[key]) { const au = A.loops[key]; delete A.loops[key]; fadeTo(au, 0, 1200, () => au.pause()); }
  }
  function applyVolumes() {
    if (A.cur) A.cur.volume = Math.min(1, (+A.cur.dataset.gain) * mVol());
    if (A.amb) A.amb.volume = Math.min(1, (+A.amb.dataset.gain) * sVol());
    Object.values(A.loops).forEach(au => au.volume = Math.min(1, (+au.dataset.gain) * sVol()));
    const b = $("#btn-sound"); if (b) b.querySelector(".glyph").textContent = A.set.muted ? "🔇" : "🔊";
  }

  // Синтезированные короткие звуки (WebAudio)
  function ac() { if (!A.ctx) { try { A.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return null; } } return A.ctx; }
  function tone(freq, dur, type = "sine", vol = .2, delay = 0, slide = 0) {
    const c = ac(); if (!c || !sVol()) return;
    const t = c.currentTime + delay, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t); if (slide) o.frequency.exponentialRampToValueAtTime(freq * slide, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol * sVol(), t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + 0.02);
  }
  function noise(dur, vol = .15, freq = 1200, delay = 0) {
    const c = ac(); if (!c || !sVol()) return;
    const t = c.currentTime + delay, len = Math.floor(c.sampleRate * dur), buf = c.createBuffer(1, len, c.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
    const src = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    src.buffer = buf; f.type = "bandpass"; f.frequency.value = freq; f.Q.value = 0.8; g.gain.value = vol * sVol();
    src.connect(f).connect(g).connect(c.destination); src.start(t);
  }
  const SFX = {
    click:    () => tone(1400, .05, "triangle", .05),
    pickup:   () => { tone(880, .12, "sine", .16); tone(1320, .18, "sine", .14, .07); },
    coin:     () => { tone(1568, .09, "square", .06); tone(2093, .22, "square", .06, .08); },
    sparkle:  () => [1568, 1976, 2349, 3136].forEach((f, i) => tone(f, .25, "sine", .09, i * .06)),
    success:  () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .35, "triangle", .12, i * .09)),
    error:    () => { tone(220, .18, "sawtooth", .07); tone(196, .22, "sawtooth", .07, .12); },
    beep:     () => tone(1046, .06, "square", .05),
    whoosh:   () => noise(.28, .12, 2200),
    glass:    () => { tone(2637, .12, "sine", .07); tone(3520, .1, "sine", .04, .03); },
    twinkle:  () => tone(2093 + Math.random() * 600, .22, "sine", .08),
    ticktock: () => { noise(.03, .25, 3000); noise(.03, .2, 2000, .16); },
  };
  function sfx(name) { if (A.unlocked && SFX[name]) SFX[name](); }
  G.sfx = name => (SFX[name] ? sfx(name) : sfxFile(name));
  G.music = key => { G.forceMusic = key; music(key); };

  // Браузер разрешает звук только после первого действия пользователя
  function unlockAudio() {
    if (A.unlocked) return;
    A.unlocked = true; ac() && A.ctx.resume && A.ctx.resume();
    const w = A.want; A.want = null; A.curKey = null; if (w) music(w);
    updateAmbient();
  }
  document.addEventListener("pointerdown", unlockAudio, true);
  document.addEventListener("keydown", unlockAudio, true);
  document.addEventListener("click", e => { const b = e.target.closest("button"); if (b && !b.closest(".keypad") && !b.classList.contains("gt")) sfx("click"); }, true);

  function sceneMusic() {
    const sc = G.s.scene;
    if (G.forceMusic) return G.forceMusic;
    if (sc === "village") return (G.s.ending || ["snowman", "workshop", "observatory", "factory"].filter(k => G.s.built[k]).length >= 2) ? "village_happy" : "village";
    return MUSIC[sc] ? sc : "village";
  }
  function updateAmbient() {
    const sc = G.s.scene, built = ["snowman", "workshop", "observatory", "factory"].some(k => G.s.built[k]);
    ambient(sc === "cave" ? "drip" : sc === "peak" ? "wind" : (sc === "village" && built) ? "fire" : null);
  }
  function updateAudio() { music(sceneMusic()); updateAmbient(); }
  G.updateAudio = updateAudio;

  /* ───── Масштаб сцены ───── */
  function fit() {
    const k = Math.min(window.innerWidth / 1920, window.innerHeight / 1080);
    $("#stage").style.transform = `scale(${k})`;
  }
  window.addEventListener("resize", fit);

  /* ───── API для data.js ───── */
  G.hasItem = id => G.s.inv.includes(id);
  G.giveItem = (id, opts = {}) => {
    if (!G.hasItem(id)) G.s.inv.push(id);
    if (GEAR_ITEMS.includes(id)) G.newGear = id;
    if (!opts.silent) { toast(`Получено: <b>${ITEMS[id].name}</b>`, ITEMS[id].icon); sfx("pickup"); }
    renderInventory(); save();
  };
  G.takeItem = id => {
    G.s.inv = G.s.inv.filter(x => x !== id);
    if (G.selected === id) select(null);
    renderInventory(); save();
  };
  /* Ёлочные игрушки: счётчик в шапке и всплывающее сообщение, как у ресурсов */
  G.giveToys = ids => {
    const fresh = ids.filter(id => TOYS[id] && !G.s.toys.includes(id));
    if (!fresh.length) return;
    fresh.forEach(id => G.s.toys.push(id));
    if (fresh.length === 1) toast(`+1 · Ёлочная игрушка: <b>${TOYS[fresh[0]].name}</b>`, TOYS[fresh[0]].icon);
    else toast(`+${fresh.length} · Ёлочные игрушки <span class="toy-strip">${fresh.map(id => `<img src="${TOYS[id].icon}" alt="">`).join("")}</span>`, TOY_ICON);
    sfx("glass"); renderResources("toys"); save();
  };
  G.addRes = (type, n) => {
    G.s.res[type] = (G.s.res[type] || 0) + n;
    toast(`${n > 0 ? "+" : ""}${n} · ${RESOURCES[type].name}`, RESOURCES[type].icon);
    sfx(type === "coin" ? "coin" : "sparkle");
    renderResources(type); save();
  };
  G.unlockAch = id => {
    if (G.s.ach[id]) return;
    G.s.ach[id] = Date.now();
    const a = ACHIEVEMENTS.find(x => x.id === id);
    if (a) { toast(`Достижение: <b>${a.name}</b>`, null, "ach"); sfxFile("bell"); }
    save();
  };
  G.toast = (text, icon) => toast(text, icon);
  G.refresh = () => { renderScene(false); renderResources(); renderInventory(); save(); };
  G.say = (lines, done) => say(lines, done);
  /* Вьюга: порыв метели по экрану + её реплика */
  G.queueVyuga = key => { if (!G.s.flags["vy_" + key]) G.pendingVyuga = key; };
  function vyugaMoment(key) {
    if (G.s.flags["vy_" + key] || !VYUGA_MOMENTS[key]) return;
    if (G.busy || !$("#modal").classList.contains("hidden")) { G.pendingVyuga = key; return; }
    G.s.flags["vy_" + key] = true; save();
    const gust = el("div", "gust" + (key === "cave" ? " dark" : "")); $("#stage").appendChild(gust);
    sfxFile("wind", 2.2);
    setTimeout(() => say(VYUGA_MOMENTS[key]), 1100);
    setTimeout(() => gust.remove(), 3400);
  }
  G.openIce = () => openIce();
  G.openLogic = () => openLogic();
  G.openGears = () => openGears();
  G.openTerminal = () => openTerminal();
  G.openMirrors = () => openMirrors();
  G.openAnswer = cfg => openAnswer(cfg);
  G.openConstellation = () => openConstellation();
  G.openShop = () => openShop();
  G.openFactoryHack = () => openFactoryHack();
  G.openDecorate = () => openDecorate();
  G.go = id => goTo(id);

  /* ───── Сцена ───── */
  function goTo(id) {
    G.s.scene = id;
    $("#tick-bubble").classList.add("hidden");
    if (id === "lake") G.s.flags.lakeVisited = true;
    select(null);
    renderScene(true);
    save();
    updateAudio();
    if (id === "cave" && !G.s.flags.vy_cave) setTimeout(() => { if (G.s.scene === "cave") vyugaMoment("cave"); }, 4200);
    if (!G.s.seen[id] && SCENE_INTRO[id]) { G.s.seen[id] = 1; setTimeout(() => { if (G.s.scene === id) tickSay(SCENE_INTRO[id]); }, 900); save(); }
    else if (id === "village") lampNews();
  }

  /* ───── Живая деревня ───── */
  const builtCount = () => ["snowman", "workshop", "observatory", "factory"].filter(k => G.s.built[k]).length;
  function lampNews() {
    const n = Math.min(builtCount(), VILLAGE_LAMPS.length);
    const was = G.s.flags.lampsSeen || 0;
    if (n > was && G.s.flags.tickFixed) {
      G.s.flags.lampsSeen = n; save();
      setTimeout(() => tickSay(LAMP_LINES[n - 1]), 1200);
    }
  }

  function villageLife(root) {
    const n = Math.min(builtCount(), VILLAGE_LAMPS.length);
    const warm = el("div", "village-warm"); warm.style.opacity = (builtCount() + (G.s.built.tree ? 2 : 0)) / 6 * 0.9;
    root.appendChild(warm);
    VILLAGE_LAMPS.forEach(([x, y], i) => {
      const pool = el("div", "lamp-pool" + (i < n ? " on" : ""));
      pool.style.left = x + "%"; pool.style.top = `calc(${y}% + 62px)`;
      root.appendChild(pool);
      const l = el("div", "lamp-glow" + (i < n ? " on" : ""));
      l.style.left = x + "%"; l.style.top = y + "%"; l.style.animationDelay = (-i * 1.3) + "s";
      root.appendChild(l);
    });
  }

  function smoke(sp, id) {
    const c = CHIMNEYS[id]; if (!c) return;
    const box = el("div", "smoke"); box.style.left = c[0] * 100 + "%"; box.style.top = c[1] * 100 + "%";
    for (let i = 0; i < 4; i++) { const p = el("span"); p.style.animationDelay = (i * 1.1) + "s"; box.appendChild(p); }
    sp.appendChild(box);
  }

  function stars(root) {
    const box = el("div", "stars");
    for (let i = 0; i < 26; i++) {
      const st = el("div", "twinkle");
      st.style.left = Math.random() * 100 + "%"; st.style.top = Math.random() * 30 + "%";
      st.style.animationDelay = (-Math.random() * 4) + "s"; st.style.animationDuration = (2.5 + Math.random() * 3) + "s";
      const z = 2 + Math.random() * 3; st.style.width = st.style.height = z + "px";
      box.appendChild(st);
    }
    root.appendChild(box);
  }

  /* Салют */
  let fwRun = null;
  function fireworks(ms) {
    stopFireworks();
    loopFile("fireworks", true);
    const cv = el("canvas", "fireworks"); cv.width = 1920; cv.height = 1080;
    $("#stage").appendChild(cv);
    const c = cv.getContext("2d");
    const cols = ["#ffd36e", "#ff8f6b", "#8fe3d6", "#f4ead6", "#ffb3c7", "#b9d8ff"];
    const rockets = [], sparks = [];
    let last = performance.now(), spawn = 0;
    const until = ms ? last + ms : Infinity;
    const tick = now => {
      const dt = Math.min(50, now - last) / 1000; last = now;
      spawn -= dt;
      if (now < until && spawn <= 0) {
        spawn = 0.45 + Math.random() * 0.7;
        rockets.push({ x: 300 + Math.random() * 1320, y: 1080, vx: (Math.random() - .5) * 120, vy: -(820 + Math.random() * 260), t: 0.9 + Math.random() * 0.5, col: cols[Math.floor(Math.random() * cols.length)] });
      }
      c.globalCompositeOperation = "destination-out";
      c.fillStyle = "rgba(0,0,0,.22)"; c.fillRect(0, 0, 1920, 1080);
      c.globalCompositeOperation = "lighter";
      for (let i = rockets.length - 1; i >= 0; i--) {
        const r = rockets[i]; r.t -= dt; r.x += r.vx * dt; r.y += r.vy * dt; r.vy += 380 * dt;
        c.fillStyle = "#ffe9b0"; c.beginPath(); c.arc(r.x, r.y, 2.5, 0, 7); c.fill();
        if (r.t <= 0) {
          const n = 70 + Math.floor(Math.random() * 40), sp = 220 + Math.random() * 160;
          for (let k = 0; k < n; k++) { const a = Math.random() * 6.283, v = sp * (0.4 + Math.random() * 0.6);
            sparks.push({ x: r.x, y: r.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1.4 + Math.random() * 0.8, max: 2.2, col: Math.random() < .8 ? r.col : "#fff" }); }
          rockets.splice(i, 1);
        }
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i]; p.life -= dt; if (p.life <= 0) { sparks.splice(i, 1); continue; }
        p.vx *= 0.985; p.vy = p.vy * 0.985 + 160 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        c.globalAlpha = Math.min(1, p.life / 0.8); c.fillStyle = p.col;
        c.beginPath(); c.arc(p.x, p.y, 2.2, 0, 7); c.fill();
      }
      c.globalAlpha = 1;
      if (now < until || rockets.length || sparks.length) fwRun = requestAnimationFrame(tick); else stopFireworks();
    };
    fwRun = requestAnimationFrame(tick);
  }
  function stopFireworks() { loopFile("fireworks", false); if (fwRun) cancelAnimationFrame(fwRun); fwRun = null; document.querySelectorAll("canvas.fireworks").forEach(c => c.remove()); }
  G.fireworks = fireworks;

  /* ───── Тик-напарник ───── */
  let bubbleTimer = null, idleTimer = null, lastAct = Date.now();
  function tickSay(text, ms = 6500) {
    if (!G.s.flags.tickFixed || !$("#title-screen").classList.contains("hidden")) return;
    const b = $("#tick-bubble");
    sfx("ticktock");
    b.textContent = text; b.classList.remove("hidden"); b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
    clearTimeout(bubbleTimer); bubbleTimer = setTimeout(() => b.classList.add("hidden"), ms);
  }
  G.tickSay = tickSay;
  function renderTick() {
    const on = !!G.s.flags.tickFixed && $("#title-screen").classList.contains("hidden");
    $("#tick-pal").classList.toggle("hidden", !on);
    if (!on) $("#tick-bubble").classList.add("hidden");
  }
  document.addEventListener("pointerdown", () => { lastAct = Date.now(); }, true);
  setInterval(() => {
    // таймер прохождения
    if ($("#title-screen").classList.contains("hidden") && !document.hidden && !G.s.finishedTime) {
      G.s.time = (G.s.time || 0) + 1000;
      if (G.s.time % 10000 === 0) save();
    }
    // напарник скучает
    if (G.s.flags.tickFixed && !G.busy && $("#modal").classList.contains("hidden") && Date.now() - lastAct > 80000 && !G.s.ending) {
      lastAct = Date.now();
      tickSay("Застрял? Нажми на меня — подскажу. Я, между прочим, очень умная сова.");
    }
  }, 1000);

  /* Позиции игрушек храним относительно картинки ёлки (0..1). Старые сохранения — относительно окна 760×900. */
  const TREE_AR = 814 / 1200, TB_H = 860, TB_W = TB_H * TREE_AR, TB_X = (760 - TB_W) / 2, TB_Y = 20;
  function normPlaced() {
    (G.s.placed || []).forEach(p => { if (!p.t) { p.x = (p.x * 760 - TB_X) / TB_W; p.y = (p.y * 900 - TB_Y) / TB_H; p.t = 1; } });
  }
  /* Гирлянда кодом: провисающие витки по конусу ёлки (координаты — доли картинки ёлки 814×1200) */
  const GARLAND_COLORS = { multi: ["#ffd36b", "#ff6b5a", "#7fd3ff", "#9cf08a", "#ff9fd0"], warm: ["#ffd98a", "#ffc061", "#ffe7b0"] };
  const garlandRows = () => {
    const hw = y => Math.max(0, 0.34 * (y - 0.05) / 0.71) * 0.86, rows = [];
    const ys = [0.17, 0.26, 0.36, 0.46, 0.56, 0.665];
    ys.forEach((y0, i) => {
      const y1 = y0 + 0.055, dir = i % 2 ? -1 : 1, sag = 0.028 + i * 0.004, pts = [];
      for (let k = 0; k <= 60; k++) {
        const t = k / 60, y = y0 + (y1 - y0) * t, yy = y + sag * 4 * t * (1 - t);
        pts.push([0.5 + hw(y) * (2 * t - 1) * dir, yy]);
      }
      rows.push(pts);
    });
    return rows;
  };
  const garlandBulbs = () => {
    const out = [], W = 814, H = 1200; let n = 0;
    garlandRows().forEach(pts => {
      let acc = 0;
      for (let k = 1; k < pts.length; k++) {
        const dx = (pts[k][0] - pts[k - 1][0]) * W, dy = (pts[k][1] - pts[k - 1][1]) * H; acc += Math.hypot(dx, dy);
        if (acc >= 34) { acc = 0; out.push({ x: pts[k][0], y: pts[k][1], i: n++ }); }
      }
    });
    return out;
  };
  function garlandSVG(mode) {
    if (!mode || mode === "off") return null;
    const W = 814, H = 1200, cols = GARLAND_COLORS[mode] || GARLAND_COLORS.multi, ns = "http://www.w3.org/2000/svg";
    const svg = document.createElementNS(ns, "svg"); svg.setAttribute("viewBox", `0 0 ${W} ${H}`); svg.setAttribute("class", "garland");
    let defs = `<defs>${cols.map((c, i) => `<radialGradient id="gb${mode}${i}"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${c}" stop-opacity=".0"/></radialGradient>`).join("")}</defs>`;
    let wires = garlandRows().map(pts => `<polyline points="${pts.map(p => (p[0] * W).toFixed(1) + "," + (p[1] * H).toFixed(1)).join(" ")}" fill="none" stroke="#1d241c" stroke-width="2.6" stroke-opacity=".85"/>`).join("");
    let bulbs = garlandBulbs().map(b => { const ci = b.i % cols.length, x = (b.x * W).toFixed(1), y = (b.y * H).toFixed(1), d = ((b.i * 0.37) % 2.6).toFixed(2);
      return `<g class="bulb" style="animation-delay:-${d}s"><circle cx="${x}" cy="${y}" r="24" fill="url(#gb${mode}${ci})" opacity=".55"/><circle cx="${x}" cy="${y}" r="7.5" fill="${cols[ci]}"/><circle cx="${(+x - 2.2).toFixed(1)}" cy="${(+y - 2.4).toFixed(1)}" r="2.4" fill="#fff" opacity=".8"/></g>`; }).join("");
    svg.innerHTML = defs + wires + bulbs;
    return svg;
  }
  function treeDecor(box, lit, withToys) {
    box.querySelectorAll(".garland").forEach(n => n.remove());
    if (lit) { const g = garlandSVG(G.s.garland || "multi"); if (g) box.insertBefore(g, box.querySelector("img").nextSibling); }
    const st = el("div", "tree-star" + (lit ? " lit" : "")); const si = el("img"); si.src = BUILDINGS.tree.star; si.alt = ""; st.appendChild(si); box.appendChild(st);
    if (withToys) { normPlaced(); G.s.placed.forEach(p => { const t = el("img", "tree-toy"); t.src = TOYS[p.id].icon; t.alt = ""; t.style.left = p.x * 100 + "%"; t.style.top = p.y * 100 + "%"; box.appendChild(t); }); }
  }

  function renderScene(fade) {
    const sc = SCENES[G.s.scene];
    const root = $("#scene");
    root.innerHTML = "";
    if (fade) { root.classList.remove("scene-fade"); void root.offsetWidth; root.classList.add("scene-fade"); }

    const bg = el("img", "scene-bg"); bg.src = sc.bg; bg.alt = ""; root.appendChild(bg);
    if (["village", "forest", "lake", "peak"].includes(G.s.scene)) stars(root);
    if (G.s.scene === "village") villageLife(root);

    // Широкие зоны у точек: весь предмет на картинке кликабелен, а не только кружок
    const areas = el("div", "hs-areas"); root.appendChild(areas);

    // Здания (сортируем по y, чтобы ближние перекрывали дальние)
    (sc.buildings || []).map(id => [id, BUILDINGS[id]]).sort((a, b) => a[1].y - b[1].y).forEach(([id, b]) => {
      const done = !!G.s.built[id];
      const sp = el("div", "sprite");
      sp.style.left = b.x + "%"; sp.style.top = b.y + "%"; sp.style.height = b.h + "%";
      const img = el("img"); img.src = done ? b.fixed : b.broken; img.alt = b.name; sp.appendChild(img);
      fixRatio(sp, done ? b.fixed : b.broken);
      if (done) { sp.classList.add("lit"); smoke(sp, id); }
      if (id === "tree") treeDecor(sp, done, done);
      sp.dataset.label = b.name; sp.dataset.building = id;
      if (G.justBuilt === id) { sp.classList.add("pop"); }
      sp.addEventListener("click", () => clickBuilding(id));
      hover(sp);
      root.appendChild(sp);
    });
    G.justBuilt = null;

    // Активные точки
    sc.hotspots.forEach(hs => {
      if (hs.visible && !hs.visible(G)) return;
      let node;
      if (hs.sprite) {
        node = el("div", "sprite" + (hs.sprite.dim ? " dim" : hs.sprite.still ? "" : " alive"));
        node.style.left = hs.x + "%"; node.style.top = hs.y + "%"; node.style.height = hs.sprite.h + "%";
        const img = el("img"); img.src = hs.sprite.src; img.alt = ""; node.appendChild(img);
        fixRatio(node, hs.sprite.src);
      } else {
        node = el("div", "hotspot" + (hs.kind ? " " + hs.kind : ""));
        node.style.left = hs.x + "%"; node.style.top = hs.y + "%";
        if (hs.icon) { const ic = el("img", "hs-icon"); ic.src = hs.icon; ic.alt = ""; node.appendChild(ic); }
      }
      if (hs.deco) {
        const d = el("div", "deco deco-" + hs.deco);
        d.style.left = hs.x + "%"; d.style.top = hs.y + "%";
        if (hs.deco === "msg") d.innerHTML = `<span>${hs.msgText}</span>`;
        if (hs.deco === "eyes") d.innerHTML = `<i class="eye l"></i><i class="eye r"></i>`;
        if (hs.deco === "tracks") d.innerHTML = tracksSVG();
        root.appendChild(d);
      }
      if (hs.glint) {
        const fx = el("div", "glint-fx");
        fx.style.left = hs.x + "%"; fx.style.top = hs.y + "%";
        fx.innerHTML = [[-20, -6, 0, 1], [18, -14, .45, .8], [6, 12, .9, 1], [-14, 16, 1.35, .7], [28, 6, 1.75, .65]]
          .map(([dx, dy, d, k]) => `<i style="left:${dx}px;top:${dy}px;animation-delay:${d}s;--k:${k}"></i>`).join("");
        root.appendChild(fx);
      }
      node.dataset.label = hs.label;
      node.dataset.hs = hs.id;
      node.addEventListener("click", e => { e.stopPropagation(); clickHotspot(hs); });
      hover(node);
      root.appendChild(node);
      if (hs.area && !hs.sprite) {
        const [x0, y0, x1, y1] = hs.area, ring = node;
        const ar = el("div", "hs-area");
        ar.style.left = x0 + "%"; ar.style.top = y0 + "%"; ar.style.width = (x1 - x0) + "%"; ar.style.height = (y1 - y0) + "%";
        ar.dataset.label = hs.label; ar.dataset.hsArea = hs.id;
        ar.addEventListener("click", e => { e.stopPropagation(); clickHotspot(hs); });
        ar.addEventListener("mouseenter", () => ring.classList.add("hot"));
        ar.addEventListener("mouseleave", () => ring.classList.remove("hot"));
        hover(ar);
        areas.appendChild(ar);
      }
    });

    // Тайные снежинки
    SNOWFLAKES.filter(f => f.scene === G.s.scene && !G.s.flakes.includes(f.id)).forEach(f => {
      const node = el("div", "secret-flake");
      node.style.left = f.x + "%"; node.style.top = f.y + "%";
      node.style.setProperty("--d", (-Math.random() * 4).toFixed(2) + "s");
      node.innerHTML = FLAKE_SVG;
      node.dataset.label = "Странная снежинка"; node.dataset.flake = f.id;
      node.addEventListener("click", e => { e.stopPropagation(); catchFlake(f, node); });
      hover(node);
      root.appendChild(node);
    });

    const t = el("div", "scene-title", sc.title); if (G.s.hard) t.appendChild(el("span", "hc-tag", "хардкор")); root.appendChild(t);
    if (!(G.s.flags.noSnow && G.s.scene === "village")) root.appendChild(snow());
    renderCodexBadge();
  }

  function snow() {
    const box = el("div", "snow");
    for (let i = 0; i < 70; i++) {
      const f = el("div", "flake");
      const size = 2 + Math.random() * 5;
      f.style.width = f.style.height = size + "px";
      f.style.left = Math.random() * 100 + "%";
      f.style.opacity = (.35 + Math.random() * .5).toFixed(2);
      f.style.animationDuration = (9 + Math.random() * 12) + "s";
      f.style.animationDelay = (-Math.random() * 20) + "s";
      f.style.setProperty("--drift", (Math.random() * 160 - 80) + "px");
      box.appendChild(f);
    }
    return box;
  }

  function tracksSVG() {
    // три цепочки следов сходятся к ямке, где лежал кристалл: беличьи, сорочьи и ежиные
    const pr = [];
    const squirrel = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="-4" cy="0" rx="3.2" ry="4.5"/><ellipse cx="4" cy="0" rx="3.2" ry="4.5"/><ellipse cx="-5" cy="11" rx="2.2" ry="2.6"/><ellipse cx="5" cy="11" rx="2.2" ry="2.6"/></g>`;
    const bird = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><path d="M0 6 L0 -2 M0 -2 L-5 -8 M0 -2 L0 -10 M0 -2 L5 -8" /></g>`;
    const hog = (x, y, r) => `<g transform="translate(${x} ${y}) rotate(${r})"><ellipse cx="0" cy="0" rx="3.6" ry="4.4"/><circle cx="-3" cy="-6" r="1.3"/><circle cx="0" cy="-7" r="1.3"/><circle cx="3" cy="-6" r="1.3"/></g>`;
    for (let i = 0; i < 4; i++) pr.push(squirrel(-104 + i * 24, -22 + i * 4, 75));
    for (let i = 0; i < 4; i++) pr.push(bird(104 - i * 22 + (i % 2 ? 4 : -4), -28 + i * 6, -70));
    for (let i = 0; i < 5; i++) pr.push(hog(14 + (i % 2 ? 7 : -7), 60 - i * 10, -10));
    return `<svg viewBox="-170 -60 340 140" width="340" height="140"><g class="pr">${pr.join("")}</g><ellipse cx="0" cy="2" rx="22" ry="8" class="pit"/></svg>`;
  }

  function hover(node) {
    const tip = $("#tooltip");
    node.addEventListener("mouseenter", () => {
      let label = node.dataset.label;
      if (G.selected) label = `${ITEMS[G.selected].name} → ${label}`;
      tip.textContent = label; tip.classList.remove("hidden");
    });
    node.addEventListener("mousemove", e => {
      const r = $("#stage").getBoundingClientRect(), k = r.width / 1920;
      const w = tip.offsetWidth, x = (e.clientX - r.left) / k;
      tip.style.left = Math.max(w / 2 + 12, Math.min(1920 - w / 2 - 12, x)) + "px"; tip.style.top = (e.clientY - r.top) / k + "px";
    });
    node.addEventListener("mouseleave", () => tip.classList.add("hidden"));
  }

  function clickHotspot(hs) {
    if (G.busy) return;
    const sceneAtClick = G.s.scene;
    $("#tooltip").classList.add("hidden");
    if (G.selected) {
      const item = G.selected;
      if (hs.use && hs.use[item]) { select(null); hs.use[item](G); }
      else { select(null); say([{ who: G.s.flags.tickFixed ? "tick" : null, text: "Это здесь не поможет." }]); }
      return;
    }
    hs.click && hs.click(G);
    // подобранный предмет должен сразу исчезнуть со сцены (если не открылся диалог — тот обновит сцену сам)
    if (!G.busy && G.s.scene === sceneAtClick) renderScene();
  }

  function catchFlake(f, node) {
    if (G.busy || G.s.flakes.includes(f.id)) return;
    $("#tooltip").classList.add("hidden");
    if (G.selected) select(null);
    G.s.flakes.push(f.id); save();
    node.classList.add("caught"); node.style.pointerEvents = "none";
    sfx("sparkle");
    setTimeout(() => node.remove(), 900);
    onSnowflake(G, G.s.flakes.length);
  }

  function clickBuilding(id) {
    if (G.busy) return;
    $("#tooltip").classList.add("hidden");
    const b = BUILDINGS[id];
    if (G.selected === "key" && id === "factory" && !G.s.built.factory) {
      select(null); G.takeItem("key"); G.s.flags.factoryOpen = true;
      say([
        { who: null, text: "Ключ входит в обе скважины сразу. Щелчок, ещё щелчок — и цепи со звоном падают в снег." },
        { who: "tick", text: "Фабрика игрушек! Внутри темно, но главный терминал, кажется, ещё жив." },
      ], () => goTo("factory"));
      return;
    }
    if (G.selected) { select(null); say([{ who: G.s.flags.tickFixed ? "tick" : null, text: "Это здесь не поможет." }]); return; }
    if (!G.s.flags.tickFixed) {
      say([{ who: null, text: `${b.name}. Похоже, Вьюга постаралась. Одному тут не разобраться — нужен кто-то, кто знает деревню.` }]);
      return;
    }
    if (G.s.built[id]) {
      if (id === "observatory" && !G.hasItem("starmap")) { openConstellation(); return; }
      if (id === "tree") { openDecorate(); return; }
      say([{ who: "tick", text: `${b.name} в полном порядке.` }]);
      return;
    }
    if (id === "tree") {
      say([{ who: "tick", text: "Главная ёлка. Без звезды она не зажжётся, а звезду унесла Вьюга — куда-то на вершину." }]);
      return;
    }
    if (id === "factory") {
      if (G.s.flags.factoryOpen) { goTo("factory"); return; }
      say([{ who: "tick", text: G.hasItem("key") ? "Ключ у нас! Перетащи его из инвентаря на Фабрику." : "Фабрика игрушек. Двери в цепях, а на замке — две скважины. Ключ, видимо, разломан надвое — и половинки спрятаны где-то в округе." }]);
      return;
    }
    openRepair(id);
  }

  /* ───── Ресурсы и инвентарь ───── */
  function renderResources(bumped) {
    const box = $("#resources"); box.innerHTML = "";
    Object.entries(RESOURCES).forEach(([k, r]) => {
      const d = el("div", "res" + (k === bumped ? " bump" : ""));
      d.title = r.name;
      d.innerHTML = `<img src="${r.icon}" alt=""><span>${G.s.res[k] || 0}</span>`;
      box.appendChild(d);
    });
    const t = el("div", "res toys" + (bumped === "toys" ? " bump" : ""));
    t.title = "Ёлочные игрушки";
    t.innerHTML = `<img src="${TOY_ICON}" alt=""><span>${(G.s.toys || []).length}</span>`;
    box.appendChild(t);
  }

  function renderInventory() {
    const box = $("#inventory"); box.innerHTML = "";
    const usable = G.s.inv.filter(id => !GEAR_ITEMS.includes(id));
    if (!usable.length) box.appendChild(el("div", "inv-empty", "Инвентарь пуст"));
    usable.forEach(id => {
      const s = el("div", "slot" + (G.selected === id ? " selected" : ""));
      s.dataset.label = ITEMS[id].name; s.dataset.item = id;
      s.innerHTML = `<img src="${ITEMS[id].icon}" alt="">`;
      s.addEventListener("click", () => { if (G.dragJustEnded) return; clickItem(id); });
      s.addEventListener("pointerdown", e => startItemDrag(e, id, s));
      hover(s);
      box.appendChild(s);
    });
    renderGear();
  }

  /* Снаряжение: отдельная полочка, предметы работают сами */
  function renderGear() {
    const box = $("#gear"); if (!box) return;
    box.innerHTML = "";
    const have = GEAR_ITEMS.filter(id => G.s.inv.includes(id));
    box.classList.toggle("empty", !have.length);
    if (have.length) box.appendChild(el("div", "gear-title", "Снаряжение"));
    const row = el("div", "gear-row"); box.appendChild(row);
    have.forEach(id => {
      const g = el("div", "gear-slot" + (G.newGear === id ? " new" : ""));
      g.dataset.label = GEAR_DESC[id] || ITEMS[id].name; g.dataset.gear = id;
      g.innerHTML = `<img src="${ITEMS[id].icon}" alt="">`;
      g.addEventListener("click", () => toast(GEAR_DESC[id] || ITEMS[id].name, ITEMS[id].icon));
      hover(g);
      row.appendChild(g);
    });
    G.newGear = null;
  }

  /* Перетаскивание предмета из инвентаря на цель (наряду с кликом) */
  function dropTargets(item) {
    const out = [];
    const sc = SCENES[G.s.scene];
    $("#scene").querySelectorAll("[data-hs], [data-hs-area]").forEach(n => {
      const hs = sc.hotspots.find(h => h.id === (n.dataset.hs || n.dataset.hsArea));
      if (hs && hs.use && hs.use[item]) out.push(n);
    });
    if (item === "key" && !G.s.built.factory) $("#scene").querySelectorAll('[data-building="factory"]').forEach(n => out.push(n));
    $("#inventory").querySelectorAll(".slot[data-item]").forEach(n => {
      const o = n.dataset.item;
      if (o !== item && RECIPES.some(r => (r.a === item && r.b === o) || (r.a === o && r.b === item))) out.push(n);
    });
    return out;
  }
  function startItemDrag(e, id, slot) {
    if (G.busy || e.button !== 0) return;
    const sx = e.clientX, sy = e.clientY;
    let ghost = null, targets = [], over = null;
    const k = () => $("#stage").getBoundingClientRect().width / 1920;
    const move = ev => {
      if (!ghost) {
        if (Math.hypot(ev.clientX - sx, ev.clientY - sy) < 8) return;
        ghost = el("img", "drag-ghost"); ghost.src = ITEMS[id].icon;
        ghost.style.width = 78 * k() + "px"; document.body.appendChild(ghost);
        slot.classList.add("dragging"); document.body.classList.add("dragging-item");
        targets = dropTargets(id); targets.forEach(n => n.classList.add("drop-ok"));
        $("#tooltip").classList.add("hidden"); sfx("whoosh");
      }
      ghost.style.left = ev.clientX + "px"; ghost.style.top = ev.clientY + "px";
      ghost.style.visibility = "hidden";
      const under = document.elementFromPoint(ev.clientX, ev.clientY);
      ghost.style.visibility = "";
      const t = under && under.closest("[data-hs], [data-building], .slot[data-item]");
      if (over && over !== t) over.classList.remove("drop-hover");
      over = t; if (over) over.classList.add("drop-hover");
    };
    const up = ev => {
      window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
      if (!ghost) return;
      G.dragJustEnded = true; setTimeout(() => { G.dragJustEnded = false; }, 60);
      targets.forEach(n => n.classList.remove("drop-ok"));
      if (over) over.classList.remove("drop-hover");
      slot.classList.remove("dragging"); document.body.classList.remove("dragging-item");
      const done = () => ghost.remove();
      if (!over || over === slot) {
        const r = slot.getBoundingClientRect();
        ghost.classList.add("back"); ghost.style.left = r.left + r.width / 2 + "px"; ghost.style.top = r.top + r.height / 2 + "px";
        setTimeout(done, 260); return;
      }
      done();
      if (over.dataset.hs || over.dataset.hsArea) {
        const hs = SCENES[G.s.scene].hotspots.find(h => h.id === (over.dataset.hs || over.dataset.hsArea));
        if (hs) { G.selected = id; clickHotspot(hs); }
      } else if (over.dataset.building) {
        G.selected = id; clickBuilding(over.dataset.building);
      } else if (over.dataset.item) {
        G.selected = id; clickItem(over.dataset.item);
      }
    };
    window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
  }

  function select(id) {
    G.selected = id;
    document.body.classList.toggle("holding", !!id);
    renderInventory();
  }

  function clickItem(id) {
    if (G.busy) return;
    $("#tooltip").classList.add("hidden");
    if (!G.selected) { select(id); return; }
    if (G.selected === id) { select(null); return; }
    const a = G.selected, b = id;
    const r = RECIPES.find(x => (x.a === a && x.b === b) || (x.a === b && x.b === a));
    select(null);
    if (!r) { toast("Эти предметы не сочетаются"); return; }
    G.takeItem(r.a); G.takeItem(r.b);
    G.giveItem(r.result);
    say([{ who: G.s.flags.tickFixed ? "tick" : null, text: r.text }]);
  }

  /* ───── Диалоги ───── */
  function say(lines, done) {
    const queue = lines.slice();
    G.busy = true;
    document.body.classList.add("busy");
    select(null);
    const box = $("#dialogue");
    const next = () => {
      if (!queue.length) {
        box.classList.add("hidden");
        G.busy = false;
        document.body.classList.remove("busy");
        G.refresh();
        done && done();
        if (!G.busy && G.pendingVyuga && $("#modal").classList.contains("hidden")) { const k = G.pendingVyuga; G.pendingVyuga = null; setTimeout(() => vyugaMoment(k), 700); }
        return;
      }
      const ln = queue.shift();
      const sp = ln.who ? SPEAKERS[ln.who] : null;
      const portrait = box.querySelector(".dlg-portrait");
      if (sp && sp.img) { $("#dlg-img").src = sp.img; portrait.classList.remove("empty"); $("#dlg-img").style.display = ""; }
      else { portrait.classList.add("empty"); $("#dlg-img").style.display = "none"; }
      $("#dlg-name").textContent = sp ? sp.name : "";
      if (ln.html) $("#dlg-text").innerHTML = ln.html; else $("#dlg-text").textContent = ln.text;
      const ch = $("#dlg-choices"); ch.innerHTML = "";
      if (ln.choices) {
        ln.choices.forEach(c => {
          const b = el("button", "choice", c.text);
          b.addEventListener("click", () => {
            box.classList.add("hidden"); G.busy = false; document.body.classList.remove("busy");
            c.then(G);
          });
          ch.appendChild(b);
        });
        G.advance = null;
      } else {
        const b = el("button", "choice next", queue.length ? "Далее ›" : "Закрыть");
        b.addEventListener("click", next);
        ch.appendChild(b);
        G.advance = next;
      }
      box.classList.remove("hidden");
    };
    next();
  }

  document.addEventListener("keydown", e => {
    if ((e.key === " " || e.key === "Enter") && G.advance && !$("#dialogue").classList.contains("hidden")) {
      e.preventDefault(); const f = G.advance; G.advance = null; f();
    }
    if (e.key === "Escape") { if (!$("#modal").classList.contains("hidden")) closeModal(); else select(null); }
    if (!$("#modal").classList.contains("hidden") && G.iceKey) G.iceKey(e);
  });

  /* ───── Уведомления ───── */
  function toast(html, icon, cls) {
    const t = el("div", "toast" + (cls ? " " + cls : ""));
    t.innerHTML = (icon ? `<img src="${icon}" alt="">` : cls === "ach" ? `<span style="font-size:34px;color:var(--gold)">★</span>` : cls === "codex" ? `<span style="font-size:32px;color:var(--gold)">✎</span>` : "") + `<span>${html}</span>`;
    const box = $("#toasts");
    box.appendChild(t);
    while (box.children.length > 4) box.firstChild.remove();
    setTimeout(() => t.remove(), 3500);
  }

  /* ───── Модальные окна ───── */
  function openModal(html, onClose) {
    const box = $("#modal-box");
    box.className = "";
    $("#modal").classList.remove("soft");
    box.innerHTML = html + `<button class="modal-close" title="Закрыть">×</button>`;
    box.querySelector(".modal-close").addEventListener("click", closeModal);
    $("#modal").classList.remove("hidden");
    G.onModalClose = onClose || null;
    return box;
  }
  function closeModal() {
    $("#modal").classList.add("hidden");
    G.iceKey = null;
    const f = G.onModalClose; G.onModalClose = null;
    f && f();
  }
  $("#modal").addEventListener("click", e => { if (e.target.id === "modal") closeModal(); });

  /* Карта */
  function openMap() {
    if (G.busy) return;
    const pins = ZONES.map(z => {
      const open = !z.need || z.need(G), cur = z.id === G.s.scene, p = MAP_PINS[z.id];
      const note = cur ? "Вы здесь" : open ? "Отправиться" : z.lockNote;
      return `<button class="pin${open ? "" : " locked"}${cur ? " current" : ""}" data-zone="${z.id}" ${open && !cur ? "" : "disabled"} style="left:${p[0]}%;top:${p[1]}%">
        <span class="pin-dot">${open ? "" : "🔒"}</span><span class="pin-label"><b>${z.name}</b><i>${note}</i></span></button>`;
    }).join("");
    const lead = G.s.ending ? "Новость дня: Деревня Огонёк провозгласила независимость от Вьюги. Соседи признали её с радостью." : "Новые места открываются, когда у вас появляется нужное снаряжение.";
    const box = openModal(`<h2>Карта окрестностей</h2><p class="lead">${lead}</p><div class="map-art"><img src="assets/bg/map.webp" alt="">${pins}</div>`);
    box.classList.add("wide");
    box.querySelectorAll(".pin:not(.locked):not(.current)").forEach(b => b.addEventListener("click", () => {
      const id = b.dataset.zone; closeModal(); goTo(id);
    }));
  }

  /* Дневник экспедиции: записи Тика + достижения */
  const codexText = e => (typeof e.text === "function" ? e.text(G) : e.text);
  function checkCodex() {
    if (!G.s || !G.s.codex) return;
    const fresh = CODEX.filter(e => !G.s.codex.includes(e.id) && e.when(G));
    if (!fresh.length) { if (G.s.codexSync) delete G.s.codexSync; return; }
    fresh.forEach(e => { G.s.codex.push(e.id); G.s.codexNew.push(e.id); });
    if (!G.s.codexSync) {
      if (fresh.length === 1) toast(`Новая запись в дневнике: <b>${fresh[0].title}</b>`, null, "codex");
      else toast(`Новые записи в дневнике: <b>${fresh.length}</b>`, null, "codex");
    }
    delete G.s.codexSync;
    renderCodexBadge();
  }
  function renderCodexBadge() {
    const b = $("#btn-codex"); if (!b) return;
    b.classList.toggle("has-new", !!(G.s.codexNew && G.s.codexNew.length));
  }
  G.checkCodex = () => { checkCodex(); };

  function codexThumb(e, cls) {
    if (cls === "codex-pic" && (e.pic || e.pics)) return `<div class="${cls}">${(e.pics || [e.pic]).map(src => `<img src="${src}" alt="">`).join("")}</div>`;
    if (e.img) return `<div class="${cls}${e.wide ? " wide" : ""}"><img src="${e.img}" alt=""></div>`;
    return `<div class="${cls} glyph"><span>${e.glyph || "?"}</span></div>`;
  }
  function achHTML() {
    const got = ACHIEVEMENTS.filter(a => G.s.ach[a.id]).length;
    const items = ACHIEVEMENTS.map(a => {
      const has = !!G.s.ach[a.id];
      return `<div class="ach-item${has ? " got" : ""}"><div class="ach-star">★</div><div><div class="ach-name">${has ? a.name : "???"}</div><div class="ach-desc">${has ? a.desc : "Пока секрет"}</div></div></div>`;
    }).join("");
    return `<p class="lead codex-lead">Достижения: <b>${got} из ${ACHIEVEMENTS.length}</b>. Некоторые взаимоисключающие — придётся выбирать.</p>${G.s.flakes.length ? `<p class="flake-count"><img src="${FLAKE_ICON}" alt="">Тайные снежинки: <b>${G.s.flakes.length} из ${SNOWFLAKES.length}</b></p>` : ""}<div class="ach-list">${items}</div>`;
  }

  function openCodex(tab) {
    if (G.busy) return;
    checkCodex();
    const firstNew = G.s.codexNew.length ? CODEX.find(e => e.id === G.s.codexNew[G.s.codexNew.length - 1]) : null;
    let cat = tab || (firstNew ? firstNew.cat : "folk"), sel = firstNew && firstNew.cat === cat ? firstNew.id : null;
    const opened = CODEX.filter(e => G.s.codex.includes(e.id)).length;
    const box = openModal(`<div class="codex">
      <h2>Дневник экспедиции</h2>
      <div class="codex-tabs"></div>
      <div class="codex-body"></div></div>`);
    box.classList.add("codex-box");
    const tabs = box.querySelector(".codex-tabs"), body = box.querySelector(".codex-body");
    const allTabs = CODEX_CATS.concat([{ id: "ach", name: "Достижения" }]);
    function drawTabs() {
      tabs.innerHTML = allTabs.map(t => {
        const n = t.id === "ach" ? 0 : CODEX.filter(e => e.cat === t.id && G.s.codexNew.includes(e.id)).length;
        return `<button class="codex-tab${t.id === cat ? " on" : ""}" data-tab="${t.id}">${t.name}${n ? `<i class="new-dot"></i>` : ""}</button>`;
      }).join("") + `<span class="codex-count">Записей: ${opened} из ${CODEX.length}</span>`;
      tabs.querySelectorAll(".codex-tab").forEach(b => b.addEventListener("click", () => { cat = b.dataset.tab; sel = null; draw(); }));
    }
    function draw() {
      drawTabs();
      if (cat === "ach") { body.className = "codex-body ach-mode"; body.innerHTML = achHTML(); return; }
      body.className = "codex-body";
      const list = CODEX.filter(e => e.cat === cat);
      const open = list.filter(e => G.s.codex.includes(e.id));
      if (!sel || !open.find(e => e.id === sel)) sel = open.length ? open[0].id : null;
      if (sel) G.s.codexNew = G.s.codexNew.filter(id => id !== sel);
      const items = list.map(e => {
        const has = G.s.codex.includes(e.id);
        if (!has) return `<div class="codex-item locked">${codexThumb({ glyph: "?" }, "codex-thumb")}<span>???</span></div>`;
        return `<button class="codex-item${e.id === sel ? " on" : ""}" data-id="${e.id}">${codexThumb(e, "codex-thumb")}<span>${e.title}</span>${G.s.codexNew.includes(e.id) ? `<i class="new-dot"></i>` : ""}</button>`;
      }).join("");
      const e = sel && CODEX.find(x => x.id === sel);
      const page = e ? `${codexThumb(e, "codex-pic")}<h3>${e.title}</h3>${codexText(e).split("\n\n").map(p => `<p>${p}</p>`).join("")}<div class="codex-sign">— Т.</div>`
        : `<p class="codex-empty">Тут пока пусто. Тик записывает всё, что встречается в пути, — открывай новые места и знакомься с жителями.</p>`;
      body.innerHTML = `<div class="codex-list">${items}</div><div class="codex-page">${page}</div>`;
      body.querySelectorAll("button.codex-item").forEach(b => b.addEventListener("click", () => { sel = b.dataset.id; sfx("pickup"); draw(); }));
      save(); renderCodexBadge();
    }
    draw();
  }
  function openAch() { openCodex("ach"); }

  /* Меню */
  function openMenu() {
    if (G.busy) return;
    const box = openModal(`<h2>Меню</h2><p class="lead">Прогресс сохраняется автоматически в этом браузере.</p>
      <div class="vol"><label>Музыка</label><input type="range" min="0" max="100" id="v-music" value="${Math.round(A.set.music * 100)}"></div>
      <div class="vol"><label>Звуки</label><input type="range" min="0" max="100" id="v-sfx" value="${Math.round(A.set.sfx * 100)}"></div>
      <div class="row" style="margin-top:26px"><button class="btn secondary" id="m-full">Во весь экран</button><button class="btn secondary" id="m-title">На титульный экран</button><button class="btn secondary" id="m-reset">Начать заново</button></div>`);
    box.querySelector("#v-music").addEventListener("input", e => { A.set.music = e.target.value / 100; A.set.muted = false; saveAudio(); applyVolumes(); });
    box.querySelector("#v-sfx").addEventListener("input", e => { A.set.sfx = e.target.value / 100; A.set.muted = false; saveAudio(); applyVolumes(); });
    box.querySelector("#v-sfx").addEventListener("change", () => sfx("pickup"));
    box.querySelector("#m-full").addEventListener("click", () => { const d = document.documentElement; if (document.fullscreenElement) document.exitFullscreen(); else if (d.requestFullscreen) d.requestFullscreen().catch(() => {}); });
    box.querySelector("#m-title").addEventListener("click", () => { closeModal(); showTitle(); });
    box.querySelector("#m-reset").addEventListener("click", () => {
      const b2 = openModal(`<h2>Начать заново?</h2><p class="lead">Весь прогресс и достижения будут стёрты.</p>
        <div class="row"><button class="btn" id="m-yes">Да, начать заново</button><button class="btn secondary" id="m-no">Отмена</button></div>`);
      b2.querySelector("#m-no").addEventListener("click", closeModal);
      b2.querySelector("#m-yes").addEventListener("click", () => { closeModal(); chooseMode(); });
    });
  }

  /* Починка здания */
  function openRepair(id) {
    const b = BUILDINGS[id], r = RESOURCES[b.res], have = G.s.res[b.res] || 0, ok = have >= b.cost;
    const box = openModal(`<h2>${b.name}</h2>
      <div class="repair"><img class="preview" src="${b.broken}" alt="">
      <div><p class="lead">Чтобы починить, нужно:</p>
      <div class="need"><img src="${r.icon}" alt=""><span>${r.name}: <span class="${ok ? "ok" : "no"}">${have} / ${b.cost}</span></span></div>
      <button class="btn" id="do-repair" ${ok ? "" : "disabled"}>Починить</button></div></div>`);
    box.querySelector("#do-repair").addEventListener("click", () => {
      G.s.res[b.res] -= b.cost;
      G.s.built[id] = true;
      sfxFile("bell"); sfx("sparkle");
      G.justBuilt = id;
      const first = Object.keys(G.s.built).length === 1;
      closeModal();
      renderResources(b.res);
      renderScene(false);
      save();
      if (first) G.unlockAch("first_build");
      setTimeout(() => { onBuilt(G, id); updateAudio(); }, 650);
    });
  }

  const HARD = (normal, hard) => (G.s.hard ? hard : normal);

  /* Ледяная тропа */
  function openIce() {
    const LV = HARD(ICE_LEVEL, ICE_LEVEL_HARD), BEST = HARD(ICE_BEST, ICE_BEST_HARD);
    const H = LV.length, W = LV[0].length, CELL = 96, GAP = 6, PAD = 14;
    let start, goal;
    LV.forEach((row, y) => [...row].forEach((c, x) => { if (c === "S") start = [x, y]; if (c === "C") goal = [x, y]; }));
    let pos = start.slice(), moves = 0, done = false;
    const rock = (x, y) => LV[y][x] === "#";
    let cells = "";
    LV.forEach((row, y) => [...row].forEach((c, x) => {
      cells += `<div class="ice-cell${c === "#" ? " rock" : ""}">${c === "C" ? `<img src="${RESOURCES.crystal.icon}" alt="" id="ice-goal">` : ""}</div>`;
    }));
    const box = openModal(`<h2>Ледяная тропа</h2>
      <div class="ice-wrap">
        <div class="ice-grid" style="grid-template-columns:repeat(${W},${CELL}px);position:relative">${cells}
          <div class="ice-token" id="ice-token"><div class="puck"></div></div></div>
        <div class="ice-side">
          <p>Ручей замёрз, и лёд скользкий: шагнёшь — поедешь, пока не упрёшься в сугроб или край. Доберись до кристалла.</p>
          <div class="arrows">
            <button class="blank"></button><button data-d="U">↑</button><button class="blank"></button>
            <button data-d="L">←</button><button data-d="D">↓</button><button data-d="R">→</button>
          </div>
          <p>Ходов: <b id="ice-moves">0</b> · можно стрелками на клавиатуре</p>
          <button class="btn secondary" id="ice-reset">Начать сначала</button>
        </div>
      </div>`);
    const token = box.querySelector("#ice-token");
    const place = () => { token.style.left = (PAD + pos[0] * (CELL + GAP)) + "px"; token.style.top = (PAD + pos[1] * (CELL + GAP)) + "px"; };
    place();
    const step = d => {
      if (done) return;
      const [dx, dy] = { U: [0, -1], D: [0, 1], L: [-1, 0], R: [1, 0] }[d];
      let [x, y] = pos, moved = false;
      while (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H && !rock(x + dx, y + dy)) {
        x += dx; y += dy; moved = true;
        if (x === goal[0] && y === goal[1]) break;
      }
      if (!moved) return;
      pos = [x, y]; moves++; place(); sfx("whoosh");
      if (!(x === goal[0] && y === goal[1])) setTimeout(() => sfxFile("ice", .35), 220);
      box.querySelector("#ice-moves").textContent = moves;
      if (x === goal[0] && y === goal[1]) {
        done = true; setTimeout(() => sfx("success"), 250);
        setTimeout(() => {
          closeModal();
          G.s.flags.iceSolved = true;
          G.addRes("crystal", 1);
          G.refresh();
          say([{ who: "tick", text: moves <= BEST ? `${moves} ходов — быстрее не бывает. Я впечатлён, а меня трудно впечатлить: я из латуни.` : `Есть кристалл! ${moves} ходов. Говорят, можно и за ${BEST} — но кто считает.` }]);
        }, 450);
      }
    };
    box.querySelectorAll(".arrows [data-d]").forEach(b => b.addEventListener("click", () => step(b.dataset.d)));
    box.querySelector("#ice-reset").addEventListener("click", () => { pos = start.slice(); moves = 0; box.querySelector("#ice-moves").textContent = 0; place(); });
    G.iceKey = e => {
      const m = { ArrowUp: "U", ArrowDown: "D", ArrowLeft: "L", ArrowRight: "R" }[e.key];
      if (m) { e.preventDefault(); step(m); }
    };
  }

  /* Следы на снегу */
  function openLogic() {
    const L = HARD(LOGIC, LOGIC_HARD);
    const st = L.statements.map(s => `<div class="statement suspect"><img src="${s.img}" alt=""><div><b>${s.who}</b><span>${s.text}</span></div></div>`).join("");
    const opts = L.statements.map(s => `<button class="choice suspect-btn" data-o="${s.who}"><img src="${s.img}" alt="">${s.who}</button>`).join("");
    const box = openModal(`<h2>${L.title}</h2><p class="lead">${L.lead}</p><div class="statements">${st}</div>
      <p style="font-size:24px;margin:0 0 18px">${L.rule}</p><div class="row" id="logic-opts">${opts}</div>
      <p id="logic-msg" style="font-size:22px;color:var(--ink-dim);min-height:34px;margin:18px 0 0"></p>`);
    box.querySelectorAll("#logic-opts .choice").forEach(b => b.addEventListener("click", () => {
      const o = b.dataset.o;
      if (o !== L.answer) { box.querySelector("#logic-msg").textContent = "Тик: " + L.wrong[o]; sfx("error"); return; }
      sfx("success");
      closeModal();
      G.s.flags.tracksSolved = true;
      G.unlockAch("detective");
      G.addRes("crystal", 1);
      say(L.after);
    }));
  }

  /* Механизм на озере: поворот валов */
  function openGears() {
    const L = HARD(GEAR_LEVEL, GEAR_LEVEL_HARD), N = 1, E = 2, S = 4, W = 8;
    const BASE = { I: N | S, L: N | E, T: N | E | S };
    const rotm = (m, r) => { for (let i = 0; i < r; i++) m = ((m << 1) | (m >> 3)) & 15; return m; };
    const rots = L.tiles.map(t => t[1]);
    const mask = i => rotm(BASE[L.tiles[i][0]], rots[i]);
    const idx = (x, y) => y * L.w + x;
    let solved = false;
    const shaft = { [N]: "M42 0h16v50h-16z", [E]: "M50 42h50v16h-50z", [S]: "M42 50h16v50h-16z", [W]: "M0 42h50v16h-50z" };
    const tileSvg = i => {
      const base = BASE[L.tiles[i][0]];
      const paths = [N, E, S, W].filter(d => base & d).map(d => `<path d="${shaft[d]}"/>`).join("");
      return `<svg viewBox="0 0 100 100" class="gt-svg" style="transform:rotate(${rots[i] * 90}deg)"><g class="gt-shafts">${paths}</g>
        <circle cx="50" cy="50" r="24" class="gt-teeth"/><circle cx="50" cy="50" r="19" class="gt-gear"/><circle cx="50" cy="50" r="6" class="gt-hub"/></svg>`;
    };
    let cells = "";
    for (let y = 0; y < L.h; y++) for (let x = 0; x < L.w; x++) cells += `<button class="gt" data-i="${idx(x, y)}">${tileSvg(idx(x, y))}</button>`;
    const box = openModal(`<h2>Вмёрзший механизм</h2>
      <p class="lead">Поворачивай валы щелчком, чтобы вращение от рукояти слева дошло до большого колеса справа. Подключённые валы загораются.</p>
      <div class="gears-wrap">
        <div class="g-end g-src" style="top:${14 + L.src.y * 122 + 61}px">⟳</div>
        <div class="gears-grid" style="grid-template-columns:repeat(${L.w},116px)">${cells}</div>
        <div class="g-end g-dst" id="g-dst" style="top:${14 + L.dst.y * 122 + 61}px">⚙</div>
      </div>`);
    const btns = [...box.querySelectorAll(".gt")];
    const power = () => {
      const on = new Set();
      const start = idx(L.src.x, L.src.y);
      if (!(mask(start) & W)) return { on, done: false };
      const q = [[L.src.x, L.src.y]]; on.add(start);
      const dirs = [[N, 0, -1, S], [E, 1, 0, W], [S, 0, 1, N], [W, -1, 0, E]];
      while (q.length) {
        const [x, y] = q.shift(), m = mask(idx(x, y));
        for (const [d, dx, dy, back] of dirs) {
          if (!(m & d)) continue;
          const nx = x + dx, ny = y + dy;
          if (nx < 0 || ny < 0 || nx >= L.w || ny >= L.h) continue;
          const j = idx(nx, ny);
          if (on.has(j) || !(mask(j) & back)) continue;
          on.add(j); q.push([nx, ny]);
        }
      }
      const end = idx(L.dst.x, L.dst.y);
      return { on, done: on.has(end) && !!(mask(end) & E) };
    };
    const paint = () => {
      const { on, done } = power();
      btns.forEach((b, i) => b.classList.toggle("on", on.has(i)));
      box.querySelector("#g-dst").classList.toggle("on", done);
      return done;
    };
    btns.forEach(b => b.addEventListener("click", () => {
      if (solved) return;
      const i = +b.dataset.i;
      rots[i] = rots[i] + 1; sfxFile("gears", .7);
      b.querySelector(".gt-svg").style.transform = `rotate(${rots[i] * 90}deg)`;
      rots[i] = rots[i]; // угол копится, чтобы анимация шла всегда по часовой
      if (paint()) {
        solved = true; sfxFile("gears", 1.6); setTimeout(() => sfx("success"), 300);
        box.querySelector("#g-dst").classList.add("spin");
        setTimeout(() => { closeModal(); onLakeReward(G, "gears"); }, 1300);
      }
    }));
    paint();
  }

  /* Терминал шлюза: ввод кода или взлом */
  function openTerminal() {
    let mode = "code", entry = "", secret = "", tries = 0, log = [];
    const MAXT = HARD(HACK_TRIES, HACK_TRIES_HARD), CODE = HARD(SLUICE_CODE, SLUICE_CODE_HARD), SCR = HARD(SCRAPS, SCRAPS_HARD);
    const newSecret = () => {
      const d = [..."0123456789"]; let r = "";
      while (r.length < 3) { const k = d.splice(Math.floor(Math.random() * d.length), 1)[0]; r += k; }
      if (r === CODE) return newSecret();
      secret = r; tries = 0; log = [];
    };
    newSecret();
    const clues = () => ["scrap1", "scrap2", "scrap3"].filter(k => G.s.picked[k]).flatMap(k => SCR[k]);
    const box = openModal(`<div class="term">
      <div class="term-head">ШЛЮЗ ОГОНЁК-3 · ТЕРМИНАЛ УПРАВЛЕНИЯ</div>
      <div class="term-tabs"><button data-m="code" class="on">Ввести код</button><button data-m="hack">Взломать</button></div>
      <div class="term-body">
        <div class="term-left">
          <div class="term-display" id="t-disp"></div>
          <div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join("")}
            <button data-k="del">⌫</button><button data-k="0">0</button><button data-k="ok">OK</button></div>
        </div>
        <div class="term-right" id="t-info"></div>
      </div></div>`);
    const disp = box.querySelector("#t-disp"), info = box.querySelector("#t-info");
    const render = () => {
      disp.textContent = (entry + "___").slice(0, 3).split("").join(" ");
      box.querySelectorAll(".term-tabs button").forEach(b => b.classList.toggle("on", b.dataset.m === mode));
      if (mode === "code") {
        const c = clues();
        info.innerHTML = `<div class="term-title">&gt; ТРЕБУЕТСЯ КОД ДОСТУПА (3 ЦИФРЫ)</div>` +
          (c.length ? `<div class="term-sub">Найденные подсказки:</div>` + c.map(x => `<div class="term-line">· ${x}</div>`).join("")
                    : `<div class="term-line dim">Подсказок нет. Говорят, обрывки с ними разбросаны по озеру.</div>`) +
          `<div class="term-line" id="t-msg"></div>`;
      } else {
        info.innerHTML = `<div class="term-title">&gt; РЕЖИМ ВЗЛОМА · попыток: ${MAXT - tries}</div>
          <div class="term-sub">Угадай 3 разные цифры. Терминал отвечает: ● — цифра на своём месте, ○ — цифра есть, но не там.</div>` +
          log.map(l => `<div class="term-line">${l}</div>`).join("") + `<div class="term-line" id="t-msg"></div>`;
      }
    };
    const msg = (t, cls) => { const m = info.querySelector("#t-msg"); if (m) { m.textContent = t; m.className = "term-line " + (cls || ""); } };
    const win = kind => {
      G.unlockAch(kind === "hack" ? "hacker" : "cryptograph");
      disp.classList.add("ok");
      setTimeout(() => { closeModal(); onLakeReward(G, kind); }, 900);
    };
    const submit = () => {
      if (entry.length < 3) return;
      if (mode === "code") {
        if (entry === CODE) { msg("ДОСТУП РАЗРЕШЁН", "good"); sfx("success"); win("code"); }
        else { msg("НЕВЕРНЫЙ КОД", "bad"); sfx("error"); entry = ""; disp.textContent = "_ _ _"; }
        return;
      }
      if (new Set(entry).size < 3) { msg("Цифры не должны повторяться", "bad"); return; }
      tries++;
      let b = 0, c = 0;
      [...entry].forEach((d, i) => { if (secret[i] === d) b++; else if (secret.includes(d)) c++; });
      log.push(`${entry} → ${"●".repeat(b)}${"○".repeat(c)}${b + c === 0 ? "—" : ""}`);
      entry = "";
      if (b === 3) { render(); msg("ЗАЩИТА ОТКЛЮЧЕНА", "good"); sfx("success"); win("hack"); return; }
      if (tries >= MAXT) { newSecret(); render(); msg("ТРЕВОГА. Терминал перезагружен, код сменился.", "bad"); sfx("error"); return; }
      sfx("beep"); render();
    };
    box.querySelectorAll(".keypad button").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (k === "del") entry = entry.slice(0, -1);
      else if (k === "ok") return submit();
      else if (entry.length < 3) entry += k;
      sfx("beep");
      disp.textContent = (entry + "___").slice(0, 3).split("").join(" ");
    }));
    box.querySelectorAll(".term-tabs button").forEach(b => b.addEventListener("click", () => { mode = b.dataset.m; entry = ""; render(); }));
    G.iceKey = e => {
      if (/^[0-9]$/.test(e.key) && entry.length < 3) { entry += e.key; disp.textContent = (entry + "___").slice(0, 3).split("").join(" "); }
      else if (e.key === "Backspace") { entry = entry.slice(0, -1); disp.textContent = (entry + "___").slice(0, 3).split("").join(" "); }
      else if (e.key === "Enter") { e.preventDefault(); submit(); }
    };
    render();
  }

  /* Ледяные зеркала */
  function openMirrors() {
    const L = HARD(MIRROR_LEVEL, MIRROR_LEVEL_HARD), H = L.grid.length, W = L.grid[0].length, C = 104;
    const mir = Object.assign({}, L.start);
    let target, solved = false;
    L.grid.forEach((row, y) => [...row].forEach((c, x) => { if (c === "T") target = [x, y]; }));
    const trace = () => {
      let x = -1, y = L.srcRow, dx = 1, dy = 0; const pts = [[-0.5, y]]; const seen = new Set();
      while (true) {
        x += dx; y += dy;
        if (x < 0 || y < 0 || x >= W || y >= H) { pts.push([x - dx * 0.5, y - dy * 0.5]); return { pts, hit: false }; }
        const key = `${x},${y},${dx},${dy}`; if (seen.has(key)) return { pts, hit: false }; seen.add(key);
        const c = L.grid[y][x];
        if (c === "#") { pts.push([x - dx * 0.5, y - dy * 0.5]); return { pts, hit: false }; }
        if (x === target[0] && y === target[1]) { pts.push([x, y]); return { pts, hit: true }; }
        const m = mir[`${x},${y}`];
        if (m) { pts.push([x, y]); if (m === "/") [dx, dy] = [-dy, -dx]; else [dx, dy] = [dy, dx]; }
      }
    };
    const Wpx = W * C, Hpx = H * C;
    const box = openModal(`<h2>Ледяные зеркала</h2>
      <p class="lead">Свет фонаря входит слева. Поворачивай зеркала щелчком, чтобы луч добрался до кристалла на постаменте.</p>
      <div class="mirror-wrap"><svg id="mir-svg" width="${Wpx + 60}" height="${Hpx}" viewBox="-60 0 ${Wpx + 60} ${Hpx}"></svg></div>`);
    const svg = box.querySelector("#mir-svg");
    const render = () => {
      const { pts, hit } = trace();
      let h = `<defs><radialGradient id="lg"><stop offset="0" stop-color="#ffe9b0"/><stop offset="1" stop-color="#ffe9b0" stop-opacity="0"/></radialGradient></defs>`;
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
        const c = L.grid[y][x];
        h += `<rect x="${x * C + 3}" y="${y * C + 3}" width="${C - 6}" height="${C - 6}" rx="10" class="${c === "#" ? "m-ice" : "m-floor"}"/>`;
      }
      // фонарь
      h += `<circle cx="-30" cy="${L.srcRow * C + C / 2}" r="34" fill="url(#lg)"/><image href="${ITEMS.lantern.icon}" x="-56" y="${L.srcRow * C + C / 2 - 30}" width="52" height="60"/>`;
      // луч
      const poly = pts.map(([x, y]) => `${x * C + C / 2},${y * C + C / 2}`).join(" ");
      h += `<polyline points="${poly}" class="m-beam-glow"/><polyline points="${poly}" class="m-beam"/>`;
      // кристалл
      h += `<image href="${RESOURCES.crystal.icon}" x="${target[0] * C + 14}" y="${target[1] * C + 14}" width="${C - 28}" height="${C - 28}" class="${hit ? "m-hit" : ""}"/>`;
      // зеркала
      Object.entries(mir).forEach(([k, m]) => {
        const [x, y] = k.split(",").map(Number), cx = x * C + C / 2, cy = y * C + C / 2, r = C * 0.36;
        const [x1, y1, x2, y2] = m === "/" ? [cx - r, cy + r, cx + r, cy - r] : [cx - r, cy - r, cx + r, cy + r];
        h += `<g class="m-mirror" data-k="${k}"><rect x="${x * C + 3}" y="${y * C + 3}" width="${C - 6}" height="${C - 6}" rx="10" class="m-hit-area"/>
          <line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="m-frame"/><line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="m-glass"/></g>`;
      });
      svg.innerHTML = h;
      svg.querySelectorAll(".m-mirror").forEach(g => g.addEventListener("click", () => {
        if (solved) return;
        const k = g.dataset.k; mir[k] = mir[k] === "/" ? "\\" : "/"; sfx("glass"); render();
      }));
      if (hit && !solved) {
        solved = true; sfx("sparkle"); setTimeout(() => sfx("success"), 300);
        setTimeout(() => { closeModal(); onMirrorsSolved(G); }, 1200);
      }
    };
    render();
  }

  /* Загадка с текстовым ответом (шифр, Эхо) */
  function openAnswer(cfg) {
    const norm = t => t.trim().toLowerCase().replace(/ё/g, "е").replace(/[^а-яa-z]/g, "");
    const box = openModal(`<h2>${cfg.title}</h2><p class="lead">${cfg.lead}</p>${cfg.html}
      <div class="answer-row"><label>${cfg.prompt}</label><input id="ans" type="text" autocomplete="off" spellcheck="false"><button class="btn" id="ans-ok">Ответить</button></div>
      <p id="ans-msg" class="ans-msg"></p>`);
    const inp = box.querySelector("#ans");
    setTimeout(() => inp.focus(), 50);
    const check = () => {
      const v = norm(inp.value);
      if (!v) return;
      if (cfg.answers.map(norm).includes(v)) {
        sfx("success");
        closeModal();
        G.s.flags[cfg.flag] = true;
        if (cfg.ach) G.unlockAch(cfg.ach);
        cfg.reward(G);
      } else {
        box.querySelector("#ans-msg").textContent = cfg.wrong; sfx("error");
        inp.select();
      }
    };
    box.querySelector("#ans-ok").addEventListener("click", check);
    inp.addEventListener("keydown", e => { if (e.key === "Enter") { e.preventDefault(); e.stopPropagation(); check(); } });
  }

  /* Созвездие */
  function openConstellation() {
    const C = HARD(CONSTELLATION, CONSTELLATION_HARD), target = new Set(C.edges.map(([a, b]) => a < b ? `${a}-${b}` : `${b}-${a}`));
    const edges = new Set(); let sel = null, solved = false;
    const box = openModal(`<h2>Телескоп</h2>
      <p class="lead">На старой карте нарисовано созвездие Путеводной Звезды. Найди его на небе — оно могло повернуться, небо ведь вращается — и соедини звёзды линиями: щёлкни по одной звезде, потом по другой. Щелчок по линии её стирает.</p>
      <div class="sky-wrap"><svg id="sky" viewBox="0 0 1000 600" width="1000" height="600"></svg>
      <div class="sky-side"><div class="sky-ref-title">На карте:</div>
        <svg viewBox="-60 -60 120 120" width="200" height="200" class="sky-ref"><polygon points="${[0,2,4,1,3].map(i => { const a = -Math.PI / 2 + i * 2 * Math.PI / 5; return `${(50 * Math.cos(a)).toFixed(1)},${(50 * Math.sin(a)).toFixed(1)}`; }).join(" ")}"/></svg>
        <button class="btn secondary" id="sky-reset">Стереть линии</button></div></div>`);
    const svg = box.querySelector("#sky");
    const render = () => {
      let h = "";
      edges.forEach(e => { const [a, b] = e.split("-").map(Number); const [x1, y1] = C.stars[a], [x2, y2] = C.stars[b];
        h += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" class="sky-line${solved ? " done" : ""}" data-e="${e}"/>`; });
      C.stars.forEach(([x, y], i) => {
        h += `<g class="sky-star${sel === i ? " sel" : ""}" data-i="${i}"><circle cx="${x}" cy="${y}" r="26" class="sky-hit"/><circle cx="${x}" cy="${y}" r="${5 + (i * 7) % 3}" class="sky-dot"/></g>`;
      });
      svg.innerHTML = h;
      svg.querySelectorAll(".sky-star").forEach(g => g.addEventListener("click", () => {
        if (solved) return;
        const i = +g.dataset.i;
        if (sel === null) { sel = i; render(); return; }
        if (sel === i) { sel = null; render(); return; }
        const e = sel < i ? `${sel}-${i}` : `${i}-${sel}`;
        edges.has(e) ? edges.delete(e) : edges.add(e);
        sfx("twinkle"); sel = null; check(); render();
      }));
      svg.querySelectorAll(".sky-line").forEach(l => l.addEventListener("click", () => { if (solved) return; edges.delete(l.dataset.e); sel = null; check(); render(); }));
    };
    const check = () => {
      if (edges.size === target.size && [...target].every(e => edges.has(e))) {
        solved = true; sfx("sparkle"); setTimeout(() => sfx("success"), 300);
        setTimeout(() => { closeModal(); onConstellationSolved(G); }, 1300);
      }
    };
    box.querySelector("#sky-reset").addEventListener("click", () => { if (!solved) { edges.clear(); sel = null; render(); } });
    render();
  }

  /* Лавка Лиса */
  function openShop() {
    const render = () => {
      const items = Object.entries(TOYS).filter(([, t]) => t.from === "shop").map(([id, t]) => {
        const own = G.s.toys.includes(id), can = (G.s.res.coin || 0) >= t.price;
        return `<div class="shop-item${own ? " own" : ""}"><img src="${t.icon}" alt=""><div class="shop-name">${t.name}</div>
          ${own ? `<div class="shop-own">Ваша</div>` : `<button class="btn" data-buy="${id}" ${can ? "" : "disabled"}><img src="${RESOURCES.coin.icon}" alt=""> ${t.price}</button>`}</div>`;
      }).join("");
      const extra = `<div class="shop-item odd" data-odd="orb"><img src="assets/icons/orb.webp" alt="" class="orb"><div class="shop-name">Сфера возвышения</div><div class="shop-own">Не продаётся</div></div>
        <div class="shop-item odd${G.s.flags.egg_kcd ? " own" : ""}" data-odd="schnapps"><img src="${RESOURCES.dust.icon}" alt="" class="schnapps"><div class="shop-name">Шнапс-спаситель</div>
          ${G.s.flags.egg_kcd ? `<div class="shop-own">Выпит</div>` : `<button class="btn secondary" data-drink>Бесплатно</button>`}</div>`;
      const box = openModal(`<h2>Лавка Лиса</h2><p class="lead">Редкие игрушки для главной ёлки. У вас монет: <b>${G.s.res.coin || 0}</b>. Монеты прячутся в тайниках — ищите внимательнее.</p><div class="shop-grid">${items}${extra}</div><p class="shop-msg" id="shop-msg"></p>`);
      const smsg = t => { const m = box.querySelector("#shop-msg"); m.innerHTML = t; };
      box.querySelector('[data-odd="orb"]').addEventListener("click", () => {
        G.s.flags.egg_poe = true; save(); checkEggs(G); sfx("sparkle");
        smsg("Лис: «Сфера возвышения? Не продаётся. Даже я не настолько богат»."); });
      const drink = box.querySelector("[data-drink]");
      if (drink) drink.addEventListener("click", e => {
        e.stopPropagation(); G.s.flags.egg_kcd = true; save(); checkEggs(G); sfx("success");
        toast("Игра сохранена. Можно спать спокойно.", RESOURCES.dust.icon);
        render(); setTimeout(() => { const m = document.querySelector("#shop-msg"); if (m) m.innerHTML = "Лис: «За счёт заведения. Вообще-то тут всё сохраняется само, но со шнапсом как-то спокойнее»."; }, 0);
      });
      box.querySelectorAll("[data-buy]").forEach(b => b.addEventListener("click", () => {
        const id = b.dataset.buy, t = TOYS[id];
        if ((G.s.res.coin || 0) < t.price) return;
        G.s.res.coin -= t.price; G.s.toys.push(id); renderResources("toys"); save(); sfx("coin"); sfx("glass");
        toast(`Куплено: <b>${t.name}</b> · −${t.price} <img src="${RESOURCES.coin.icon}" alt="" class="toast-coin">`, t.icon);
        render();
      }));
    };
    render();
  }

  /* Фабрика: сложный взлом */
  function openFactoryHack() {
    const D = 4, MAXT = HARD(FACTORY_TRIES, FACTORY_TRIES_HARD);
    let secret = "", tries = 0, log = [], entry = "", done = false;
    const newSecret = () => { const d = [..."0123456789"]; secret = ""; while (secret.length < D) secret += d.splice(Math.floor(Math.random() * d.length), 1)[0]; tries = 0; log = []; };
    newSecret();
    const box = openModal(`<div class="term">
      <div class="term-head">ФАБРИКА ИГРУШЕК · ГЛАВНЫЙ ТЕРМИНАЛ · УРОВЕНЬ ЗАЩИТЫ: ВЫСОКИЙ</div>
      <div class="term-body">
        <div class="term-left"><div class="term-display" id="t-disp"></div>
          <div class="keypad">${[1,2,3,4,5,6,7,8,9].map(n => `<button data-k="${n}">${n}</button>`).join("")}
            <button data-k="del">⌫</button><button data-k="0">0</button><button data-k="ok">OK</button></div></div>
        <div class="term-right" id="t-info"></div>
      </div></div>`);
    const disp = box.querySelector("#t-disp"), info = box.querySelector("#t-info");
    const show = () => { disp.textContent = (entry + "____").slice(0, D).split("").join(" "); };
    const render = (m, cls) => {
      info.innerHTML = `<div class="term-title">&gt; ВЗЛОМ · попыток: ${MAXT - tries}</div>
        <div class="term-sub">Код из 4 разных цифр. ● — цифра на своём месте, ○ — цифра есть, но не там.</div>` +
        log.map(l => `<div class="term-line">${l}</div>`).join("") + (m ? `<div class="term-line ${cls || ""}">${m}</div>` : "");
      show();
    };
    const submit = () => {
      if (done || entry.length < D) return;
      if (entry === "1234") { entry = ""; G.s.flags.egg_rust = true; save(); checkEggs(G); sfx("error"); render("1234? Классический код от двери. Здесь не сработает. Попытка не засчитана.", "bad"); return; }
      if (new Set(entry).size < D) { render("Цифры не должны повторяться", "bad"); return; }
      tries++;
      let b = 0, c = 0; [...entry].forEach((d, i) => { if (secret[i] === d) b++; else if (secret.includes(d)) c++; });
      log.push(`${entry} → ${"●".repeat(b)}${"○".repeat(c)}${b + c === 0 ? "—" : ""}`);
      entry = "";
      if (b === D) {
        done = true; render("ЗАЩИТА ОТКЛЮЧЕНА. КОНВЕЙЕРЫ ЗАПУЩЕНЫ.", "good"); disp.classList.add("ok"); sfx("success"); sfxFile("gears", 1.6);
        G.unlockAch("hacker");
        setTimeout(() => { closeModal(); onFactorySolved(G); }, 1100);
        return;
      }
      if (tries >= MAXT) { newSecret(); render("ТРЕВОГА. Терминал перезагружен, код сменился.", "bad"); sfx("error"); return; }
      sfx("beep"); render();
    };
    box.querySelectorAll(".keypad button").forEach(b => b.addEventListener("click", () => {
      const k = b.dataset.k;
      if (k === "del") entry = entry.slice(0, -1); else if (k === "ok") return submit(); else if (entry.length < D) entry += k;
      sfx("beep"); show();
    }));
    G.iceKey = e => {
      if (/^[0-9]$/.test(e.key) && entry.length < D) { entry += e.key; show(); }
      else if (e.key === "Backspace") { entry = entry.slice(0, -1); show(); }
      else if (e.key === "Enter") { e.preventDefault(); submit(); }
    };
    render();
  }

  /* Украшение ёлки */
  // силуэт ёлки (tree_bare.webp): для каждой из 40 полос по высоте — левый и правый край веток, доли ширины
  const TREE_ROWS = [[.494,.506],[.491,.509],[.464,.534],[.48,.525],[.419,.577],[.429,.564],[.364,.635],[.385,.614],[.432,.569],[.36,.638],
    [.393,.596],[.327,.686],[.303,.687],[.362,.63],[.37,.638],[.271,.749],[.254,.732],[.317,.679],[.321,.673],[.296,.794],
    [.195,.79],[.219,.705],[.292,.751],[.256,.762],[.219,.756],[.154,.832],[.14,.865],[.224,.833],[.249,.751],[.181,.849],
    [.113,.878],[.14,.845],[.177,.843],[.111,.892],[.113,.888],[.101,.902],[.063,.951],[.101,.919],[.16,.898],[.232,.74]];

  function openDecorate() {
    const TOY_H = 81;
    const box = openModal(`<div class="decor">
      <div class="decor-tree" id="d-area"><div class="decor-treebox" id="d-tb"><img src="${BUILDINGS.tree.fixed}" alt="" class="decor-tree-img"></div></div>
      <div class="decor-side">
        <h2>Украсим ёлку</h2>
        <p class="lead">Перетаскивай игрушки на ёлку. Чтобы снять игрушку — утащи её обратно сюда.</p>
        <div class="decor-tray" id="d-tray"></div>
        <div class="garland-pick"><span>Гирлянда:</span><button class="gp" data-g="multi">Разноцветная</button><button class="gp" data-g="warm">Тёплая</button><button class="gp" data-g="off">Без гирлянды</button></div>
        <p class="decor-msg" id="d-msg"></p>
        <div class="row"><button class="btn" id="d-card">Сохранить открытку</button><button class="btn secondary" id="d-done">Готово</button></div>
      </div></div>`, () => renderScene());
    box.classList.add("wide");
    const area = box.querySelector("#d-area"), tray = box.querySelector("#d-tray"), tb = box.querySelector("#d-tb");
    normPlaced(); treeDecor(tb, true, false);
    const markG = () => box.querySelectorAll(".gp").forEach(b => b.classList.toggle("on", b.dataset.g === (G.s.garland || "multi")));
    box.querySelectorAll(".gp").forEach(b => b.addEventListener("click", () => {
      G.s.garland = b.dataset.g; save(); markG();
      tb.querySelectorAll(".garland").forEach(n => n.remove());
      const g = garlandSVG(G.s.garland); if (g) tb.insertBefore(g, tb.querySelector("img").nextSibling);
      if (G.s.garland !== "off") sfx("twinkle");
    }));
    markG();
    const k = () => $("#stage").getBoundingClientRect().width / 1920;
    const renderAll = () => {
      tb.querySelectorAll(".decor-toy").forEach(n => n.remove());
      G.s.placed.forEach((p, i) => {
        const im = el("img", "decor-toy"); im.src = TOYS[p.id].icon; im.alt = "";
        im.style.left = p.x * 100 + "%"; im.style.top = p.y * 100 + "%";
        im.addEventListener("pointerdown", e => startDrag(e, p.id, i));
        tb.appendChild(im);
      });
      const placed = new Set(G.s.placed.map(p => p.id));
      tray.innerHTML = "";
      G.s.toys.filter(id => !placed.has(id)).forEach(id => {
        const d = el("div", "tray-toy"); d.title = TOYS[id].name;
        d.innerHTML = `<img src="${TOYS[id].icon}" alt="">`;
        d.addEventListener("pointerdown", e => startDrag(e, id, -1));
        tray.appendChild(d);
      });
      if (!tray.children.length) tray.appendChild(el("div", "tray-empty", "Все игрушки на ёлке!"));
    };
    const onTree = (xn, yn) => {
      const n = TREE_ROWS.length, row = Math.floor(yn * n);
      if (row < 3 || row > n - 3 || xn < 0 || xn > 1) return false;
      const near = [row - 1, row, row + 1].map(i => TREE_ROWS[i]);
      return xn >= Math.min(...near.map(r => r[0])) - 0.02 && xn <= Math.max(...near.map(r => r[1])) + 0.02;
    };
    const inRect = (ev, r) => ev.clientX >= r.left && ev.clientX <= r.right && ev.clientY >= r.top && ev.clientY <= r.bottom;
    const startDrag = (e, id, idx) => {
      e.preventDefault();
      const from = e.currentTarget.getBoundingClientRect(), old = idx >= 0 ? G.s.placed[idx] : null;
      const ghost = el("img", "decor-ghost"); ghost.src = TOYS[id].icon; ghost.style.height = TOY_H + "px";
      $("#stage").appendChild(ghost);
      const move = ev => {
        const r = $("#stage").getBoundingClientRect(), s = k();
        ghost.style.left = (ev.clientX - r.left) / s + "px"; ghost.style.top = (ev.clientY - r.top) / s + "px";
      };
      move(e);
      if (idx >= 0) { G.s.placed.splice(idx, 1); renderAll(); }
      const msg = box.querySelector("#d-msg");
      const up = ev => {
        window.removeEventListener("pointermove", move); window.removeEventListener("pointerup", up);
        const tr = tb.getBoundingClientRect(), xn = (ev.clientX - tr.left) / tr.width, yn = (ev.clientY - tr.top) / tr.height;
        if (inRect(ev, area.getBoundingClientRect()) && onTree(xn, yn)) {
          // повесили на ветку: игрушка качается
          ghost.remove();
          G.s.placed.push({ id, x: xn, y: yn, t: 1 }); sfx("glass"); msg.textContent = "";
          save(); renderAll();
          const last = tb.querySelectorAll(".decor-toy"); if (last.length) last[last.length - 1].classList.add("swing");
          return;
        }
        if (old && inRect(ev, box.querySelector(".decor-side").getBoundingClientRect())) {
          // сняли с ёлки и унесли в коробку
          ghost.remove(); msg.textContent = ""; save(); renderAll(); return;
        }
        // мимо ёлки: игрушка возвращается туда, откуда её взяли
        const sr = $("#stage").getBoundingClientRect(), s = k();
        const tx = old ? tr.left + old.x * tr.width : from.left + from.width / 2, ty = old ? tr.top + old.y * tr.height : from.top + from.height / 2;
        ghost.classList.add("back");
        ghost.style.left = (tx - sr.left) / s + "px"; ghost.style.top = (ty - sr.top) / s + "px";
        msg.textContent = "Игрушку можно повесить только на ветки ёлки.";
        setTimeout(() => {
          ghost.remove();
          if (old) { G.s.placed.splice(Math.min(idx, G.s.placed.length), 0, old); save(); }
          renderAll();
        }, 280);
      };
      window.addEventListener("pointermove", move); window.addEventListener("pointerup", up);
    };
    box.querySelector("#d-done").addEventListener("click", () => { closeModal(); showEnding(); });
    box.querySelector("#d-card").addEventListener("click", () => makePostcard(box.querySelector("#d-msg")));
    renderAll();
  }

  function loadImg(src) { return new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = src; }); }

  async function makePostcard(msgEl) {
    const W = 1600, H = 1000, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    try {
      const bg = await loadImg(SCENES.village.bg), tree = await loadImg(BUILDINGS.tree.fixed);
      c.drawImage(bg, 0, 0, W, H);
      const grd = c.createRadialGradient(W / 2, H / 2, 200, W / 2, H / 2, 900);
      grd.addColorStop(0, "rgba(8,15,26,.35)"); grd.addColorStop(1, "rgba(8,15,26,.85)");
      c.fillStyle = grd; c.fillRect(0, 0, W, H);
      // ёлка, звезда и игрушки (позиции — доли картинки ёлки)
      normPlaced();
      const th = 800, tw = th * tree.width / tree.height, tx = W / 2 - tw / 2, ty = 150;
      c.drawImage(tree, tx, ty, tw, th);
      const gm = G.s.garland || "multi";
      if (gm !== "off") {
        const cols = GARLAND_COLORS[gm] || GARLAND_COLORS.multi, s0 = th / 1200;
        c.strokeStyle = "rgba(29,36,28,.85)"; c.lineWidth = 2.6 * s0;
        garlandRows().forEach(pts => { c.beginPath(); pts.forEach((p, k) => k ? c.lineTo(tx + p[0] * tw, ty + p[1] * th) : c.moveTo(tx + p[0] * tw, ty + p[1] * th)); c.stroke(); });
        garlandBulbs().forEach(b => {
          const col = cols[b.i % cols.length], x = tx + b.x * tw, y = ty + b.y * th;
          const gr = c.createRadialGradient(x, y, 0, x, y, 24 * s0); gr.addColorStop(0, "rgba(255,255,255,.6)"); gr.addColorStop(.35, col + "99"); gr.addColorStop(1, col + "00");
          c.fillStyle = gr; c.beginPath(); c.arc(x, y, 24 * s0, 0, Math.PI * 2); c.fill();
          c.fillStyle = col; c.beginPath(); c.arc(x, y, 7.5 * s0, 0, Math.PI * 2); c.fill();
          c.fillStyle = "rgba(255,255,255,.8)"; c.beginPath(); c.arc(x - 2.2 * s0, y - 2.4 * s0, 2.4 * s0, 0, Math.PI * 2); c.fill();
        });
      }
      const star = await loadImg(BUILDINGS.tree.star);
      const sh = th * 0.12, sw = sh * star.width / star.height, sx = tx + tw * 0.499 - sw / 2, sy = ty - th * 0.08;
      const glow = c.createRadialGradient(sx + sw / 2, sy + sh / 2, 0, sx + sw / 2, sy + sh / 2, sh * 1.6);
      glow.addColorStop(0, "rgba(255,236,170,.9)"); glow.addColorStop(.3, "rgba(255,200,100,.45)"); glow.addColorStop(1, "rgba(255,170,60,0)");
      c.fillStyle = glow; c.beginPath(); c.arc(sx + sw / 2, sy + sh / 2, sh * 1.6, 0, Math.PI * 2); c.fill();
      c.save(); c.shadowColor = "rgba(255,220,140,.95)"; c.shadowBlur = 30; c.drawImage(star, sx, sy, sw, sh); c.restore();
      for (const p of G.s.placed) {
        const im = await loadImg(TOYS[p.id].icon);
        const h = th * 0.1023, w = h * im.width / im.height;
        c.drawImage(im, tx + p.x * tw - w / 2, ty + p.y * th - h / 2, w, h);
      }
      c.textAlign = "center"; c.fillStyle = "#e3b45c";
      c.font = "700 84px Philosopher, Georgia, serif"; c.shadowColor = "rgba(0,0,0,.6)"; c.shadowBlur = 18;
      c.fillText("С Новым годом!", W / 2, 96);
      c.font = "400 34px Philosopher, Georgia, serif"; c.fillStyle = "#f4ead6";
      c.fillText("Деревня Огонёк · Новогодняя экспедиция", W / 2, H - 34);
      const url = cv.toDataURL("image/png");
      const a = document.createElement("a"); a.href = url; a.download = "otkrytka-ogonek.png"; document.body.appendChild(a); a.click(); a.remove();
      msgEl.textContent = "Открытка сохранена!"; msgEl.className = "decor-msg good";
    } catch (e) {
      msgEl.textContent = "Браузер не даёт сохранить картинку из локального файла. Когда игра открыта с сайта (например, GitHub Pages), открытка сохраняется.";
      msgEl.className = "decor-msg bad";
    }
  }

  /* Финальный экран */
  const fmtTime = ms => { const t = Math.round((ms || 0) / 1000), h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60), sec = t % 60;
    return (h ? h + ":" + String(m).padStart(2, "0") : m) + ":" + String(sec).padStart(2, "0"); };
  const secretsFound = () => [G.s.flags.normandy, G.s.picked.hollow, G.s.picked.chest, G.s.picked.passage, G.s.built.factory].filter(Boolean).length;

  function showEnding() {
    if (!G.s.finishedTime) G.s.finishedTime = G.s.time || 0;
    if (G.s.hints === 0) G.unlockAch("nohints");
    if (G.s.hard) G.unlockAch("hardcore");
    checkPerfect(G);
    save();
    const E = ENDINGS[G.s.ending] || ENDINGS.friend;
    const got = ACHIEVEMENTS.filter(a => G.s.ach[a.id]).length;
    const factory = G.s.built.factory ? `<p class="end-text">А Фабрика игрушек в ту ночь сделала ещё одну вещь: маленькую механическую сову — для каждого, кто помогал деревне. Говорят, они до сих пор тикают.</p>` : "";
    const box = openModal(`<div class="ending">
      <div class="title-kicker">Конец${G.s.hard ? " · хардкор" : ""}</div><h2>С Новым годом!</h2>
      <p class="end-text">${E.final}</p>${factory}
      <div class="end-grid">
        <div><span>Время</span><b>${fmtTime(G.s.finishedTime)}</b></div>
        <div><span>Концовка</span><b>${ENDING_NAMES[G.s.ending] || "—"}</b></div>
        <div><span>Достижения</span><b>${got} из ${ACHIEVEMENTS.length}</b></div>
        <div><span>Тайники</span><b>${secretsFound()} из 5</b></div>
        <div><span>Подсказки Тика</span><b>${G.s.hints}</b></div>
        <div><span>Тайные снежинки</span><b>${G.s.flakes.length} из ${SNOWFLAKES.length}</b></div>
      </div>
      <p class="end-thanks">Спасибо, что прошли «Новогоднюю экспедицию»!</p>
      <p class="decor-msg" id="e-msg" style="min-height:0;margin:0 0 12px"></p>
      <div class="row" style="justify-content:center"><button class="btn" id="e-card">Карточка результата</button><button class="btn secondary" id="e-tree">К ёлке</button><button class="btn secondary" id="e-ach">Достижения</button><button class="btn secondary" id="e-close">Закрыть</button></div></div>`,
      () => { stopFireworks(); G.forceMusic = null; updateAudio(); });
    $("#modal").classList.add("soft");
    if (!document.querySelector("canvas.fireworks")) fireworks(0);
    box.querySelector("#e-card").addEventListener("click", () => resultCard(box.querySelector("#e-msg")));
    box.querySelector("#e-tree").addEventListener("click", () => { closeModal(); openDecorate(); });
    box.querySelector("#e-ach").addEventListener("click", () => { closeModal(); openAch(); });
    box.querySelector("#e-close").addEventListener("click", closeModal);
  }

  async function resultCard(msgEl) {
    const W = 1200, H = 675, cv = document.createElement("canvas"); cv.width = W; cv.height = H;
    const c = cv.getContext("2d");
    try {
      const bg = await loadImg(SCENES.peak.bg), tick = await loadImg(SPEAKERS.tick.img);
      c.drawImage(bg, 0, 0, W, H);
      c.fillStyle = "rgba(8,15,26,.72)"; c.fillRect(0, 0, W, H);
      c.strokeStyle = "rgba(227,180,92,.6)"; c.lineWidth = 3; c.strokeRect(24, 24, W - 48, H - 48);
      const th = 330, tw = th * tick.width / tick.height; c.drawImage(tick, W - tw - 50, H - th - 46, tw, th);
      c.textAlign = "left"; c.fillStyle = "#e3b45c"; c.font = "400 30px Philosopher, Georgia, serif";
      c.fillText("НОВОГОДНЯЯ ЭКСПЕДИЦИЯ" + (G.s.hard ? " · ХАРДКОР" : ""), 70, 92);
      c.fillStyle = "#f4ead6"; c.font = "700 50px Philosopher, Georgia, serif"; c.fillText("Вот как ты встретил", 70, 150); c.fillText("Новый год", 70, 205);
      const rows = [["Время", fmtTime(G.s.finishedTime || G.s.time)], ["Концовка", ENDING_NAMES[G.s.ending] || "—"],
        ["Достижения", `${ACHIEVEMENTS.filter(a => G.s.ach[a.id]).length} из ${ACHIEVEMENTS.length}`], ["Тайники", `${secretsFound()} из 5`], ["Снежинки", `${G.s.flakes.length} из ${SNOWFLAKES.length}`], ["Подсказки Тика", String(G.s.hints)]];
      rows.forEach(([k, v], i) => {
        const y = 262 + i * 60;
        c.font = "400 30px 'PT Sans', sans-serif"; c.fillStyle = "#c9bfa8"; c.fillText(k, 70, y);
        c.font = "700 38px 'PT Sans', sans-serif"; c.fillStyle = "#f4ead6"; c.fillText(v, 340, y);
      });
      const a = document.createElement("a"); a.href = cv.toDataURL("image/png"); a.download = "rezultat-ekspeditsii.png";
      document.body.appendChild(a); a.click(); a.remove();
      msgEl.textContent = "Карточка сохранена — можно сравнить результаты!"; msgEl.className = "decor-msg good";
    } catch (e) {
      msgEl.textContent = "Из локального файла браузер не даёт сохранить картинку. С сайта (GitHub Pages) всё сработает.";
      msgEl.className = "decor-msg bad";
    }
  }

  /* Подсказка */
  function hint() {
    if (G.busy) return;
    if (G.s.hard) { say([{ who: G.s.flags.tickFixed ? "tick" : null, text: G.s.flags.tickFixed ? HARD_NO_HINT[Math.floor(Math.random() * HARD_NO_HINT.length)] : "В хардкоре подсказок нет. Осмотрись сам." }]); return; }
    G.s.hints++;
    const text = getHint(G);
    say([{ who: G.s.flags.tickFixed ? "tick" : null, text }]);
  }

  /* ───── Старт ───── */
  function showTitle() {
    $("#title-screen").classList.remove("hidden");
    $("#hud").classList.add("hidden"); $("#inventory").classList.add("hidden"); $("#gear").classList.add("hidden");
    stopFireworks(); renderTick();
    music("title"); ambient(null);
    const tb = $("#title-buttons"); tb.innerHTML = "";
    const saved = load();
    if (saved) {
      const c = el("button", "btn", "Продолжить");
      c.addEventListener("click", () => { G.s = saved; enter(); });
      tb.appendChild(c);
    }
    const n = el("button", saved ? "btn secondary" : "btn", "Новая игра");
    n.addEventListener("click", () => {
      if (!saved) { chooseMode(); return; }
      const b = openModal(`<h2>Начать новую игру?</h2><p class="lead">Сохранённый прогресс будет стёрт.</p>
        <div class="row"><button class="btn" id="t-yes">Начать заново</button><button class="btn secondary" id="t-no">Отмена</button></div>`);
      b.querySelector("#t-no").addEventListener("click", closeModal);
      b.querySelector("#t-yes").addEventListener("click", () => { closeModal(); chooseMode(); });
    });
    tb.appendChild(n);
  }

  function chooseMode() {
    const b = openModal(`<h2>Выбери экспедицию</h2>
      <div class="modes">
        <button class="mode-card" data-mode="normal"><div class="mode-name">Обычная</div>
          <div class="mode-desc">Для первого знакомства с Огоньком. Тик подсказывает, если застрянешь, а всё важное подсвечено золотыми кругами.</div></button>
        <button class="mode-card hard" data-mode="hard"><div class="mode-name">Хардкор</div>
          <div class="mode-desc">Лучше всего — для второго прохождения. Подсказок нет, круги видны только под курсором, а у всех головоломок другие условия и ответы: замёрзший ручей, механизм, шлюз, зеркала, надпись, Эхо, звёзды, следы на снегу. Терминалы дают меньше попыток.</div>
          <div class="mode-note">Сюжет, жители и шутки — те же. Любишь, когда трудно? Можно рискнуть и начать сразу с хардкора.</div></button>
      </div>`);
    b.querySelectorAll(".mode-card").forEach(c => c.addEventListener("click", () => {
      closeModal(); wipe(); G.s = fresh(); G.s.hard = c.dataset.mode === "hard"; startNew();
    }));
  }

  function enter() {
    document.body.classList.toggle("hard", !!G.s.hard);
    $("#tick-pal").title = G.s.hard ? "Тик" : "Тик — нажми, чтобы получить подсказку";
    $("#title-screen").classList.add("hidden");
    $("#hud").classList.remove("hidden"); $("#inventory").classList.remove("hidden"); $("#gear").classList.remove("hidden");
    renderScene(true); renderResources(); renderInventory();
    $("#btn-map").disabled = !G.s.flags.tickFixed;
    renderTick();
    updateAudio(); applyVolumes();
  }

  function startNew() {
    enter(); save();
    say([
      { who: null, text: "Тридцать первое декабря. Ваша экспедиция добралась до деревни Огонёк — места, где, говорят, рождается новогоднее волшебство." },
      { who: null, text: "Но ночью над деревней пронеслась Вьюга. Дома разрушены, главная ёлка погасла, а звезда с её макушки исчезла." },
      { who: null, text: "До полуночи нужно вернуть деревне праздник. Осмотритесь — кажется, в снегу что-то блестит." },
    ]);
  }

  $("#btn-map").addEventListener("click", openMap);
  $("#btn-codex").addEventListener("click", () => openCodex());
  $("#btn-hint").addEventListener("click", hint);
  $("#tick-pal").addEventListener("click", () => { $("#tick-bubble").classList.add("hidden"); hint(); });
  $("#btn-menu").addEventListener("click", openMenu);
  $("#btn-sound").addEventListener("click", () => { A.set.muted = !A.set.muted; saveAudio(); applyVolumes(); });
  $("#scene").addEventListener("click", () => { if (G.selected) select(null); });

  // Карта доступна только после починки Тика
  const _refresh = G.refresh;
  G.refresh = () => { _refresh(); $("#btn-map").disabled = !G.s.flags.tickFixed; renderTick(); if (G.s.scene === "village") lampNews(); };

  /* Предзагрузка: все картинки до старта, музыка — фоном */
  // пропорции картинок: спрайт сразу получает свою ширину и не «съезжает», пока картинка декодируется
  const IMG_SIZE = {};
  const fixRatio = (node, src) => { if (IMG_SIZE[src]) node.style.aspectRatio = IMG_SIZE[src]; };

  function preload() {
    const urls = new Set();
    const add = u => { if (typeof u === "string" && /\.(webp|png|jpe?g)$/.test(u)) urls.add(u); };
    Object.values(SCENES).forEach(sc => { add(sc.bg); (sc.hotspots || []).forEach(h => { add(h.icon); if (h.sprite) add(h.sprite.src); }); });
    Object.values(BUILDINGS).forEach(b => { add(b.broken); add(b.fixed); add(b.star); });
    [SPEAKERS, ITEMS, RESOURCES, TOYS].forEach(o => Object.values(o).forEach(v => { add(v.img); add(v.icon); }));
    ZONES.forEach(z => add(z.img)); add("assets/chars/tick_full.webp"); add("assets/bg/map.webp"); add("assets/icons/orb.webp");
    const list = [...urls], tb = $("#title-buttons");
    tb.innerHTML = `<div class="loading"><div class="load-bar"><i id="load-fill"></i></div><div class="load-text" id="load-text">Собираем экспедицию…</div></div>`;
    let done = 0;
    const step = () => { done++; const f = $("#load-fill"); if (f) f.style.width = Math.round(done / list.length * 100) + "%"; };
    const one = u => new Promise(r => { const i = new Image(); i.onload = i.onerror = () => { step(); if (i.naturalWidth) IMG_SIZE[u] = i.naturalWidth / i.naturalHeight; (i.decode ? i.decode().catch(() => {}) : Promise.resolve()).then(r); }; i.src = u; });
    const timeout = new Promise(r => setTimeout(r, 20000));
    Promise.race([Promise.all(list.map(one)), timeout]).then(() => {
      showTitle();
      // музыку подтягиваем в кэш браузера по очереди, начиная с деревни
      const order = ["village", "forest", "lake", "cave", "village_happy", "factory", "peak", "finale"];
      (async () => { for (const k of order) { try { await fetch(MUSIC[k].src); } catch (e) {} } })();
    });
  }

  fit();
  preload();
  // для отладки в консоли
  window.__game = G;
})();
