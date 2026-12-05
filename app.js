"use strict";
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const stage = $("#stage"), aud = $("#aud"), Q = location.search;
const themeMeta = $('meta[name="theme-color"]');
const ORDER = ["s0", "s1", "s2", "sh", "s4", "st1", "st2", "st3", "st4", "st5", "st6", "ssum"];
const THEME = { cover: "#2a1409", bokeh: "#7a3a10", grace: "#1a0c06", night: "#120a1f" };
let cur = -1, started = false, quietT = 0, picks = {}, daySel = "";
const quiet = (ms = 450) => { quietT = Math.max(quietT, performance.now() + ms); };

/* ---------- in-app browser escape ---------- */
(function () {
  const UA = navigator.userAgent, AND = /Android/i.test(UA);
  if (!(/Instagram|FBAN|FBAV|FB_IAB|Line\/|Snapchat|Twitter/i.test(UA) && !/[?&]stay\b/.test(Q))) return;
  const here = location.host + location.pathname + Q, out = $("#eOut");
  out.href = AND ? `intent://${here}#Intent;scheme=https;package=com.android.chrome;S.browser_fallback_url=${encodeURIComponent(`https://${here}${Q ? "&" : "?"}stay`)};end` : `x-safari-https://${here}`;
  out.textContent = AND ? "Open in Chrome ›" : "Open in Safari ›";
  $("#eIos").innerHTML = AND ? "If nothing happens, tap <b>⋮</b> at the top right, then <b>Open in Chrome</b>." : "If nothing happens, tap <b>•••</b> at the top right, then <b>Open in external browser</b>.";
  $("#escape").hidden = false;
  $("#eStay").addEventListener("click", () => { $("#escape").hidden = true; quiet(); });
  setTimeout(() => out.click(), 250);
})();

/* ---------- taps: read from touches, forgivingly ---------- */
document.addEventListener("click", (e) => {
  if (performance.now() < quietT) { e.stopImmediatePropagation(); e.preventDefault(); }
}, true);
let tp = null;
const TAPSEL = "button, a, [data-tap]";
document.addEventListener("touchstart", (e) => {
  const t = e.touches[0], el = e.target.closest(TAPSEL);
  tp = e.touches.length === 1 && el ? { el, x: t.clientX, y: t.clientY, t: performance.now() } : null;
}, { passive: true });
document.addEventListener("touchend", (e) => {
  if (!tp) return;
  const t = e.changedTouches[0], d = Math.hypot(t.clientX - tp.x, t.clientY - tp.y), dt = performance.now() - tp.t, el = tp.el;
  tp = null;
  if (d < 30 && dt < 2000 && el.tagName !== "A") { e.preventDefault(); if (performance.now() >= quietT) el.click(); }
}, { passive: false });

/* ---------- falling leaves ---------- */
(function () {
  const box = $("#leaves"), E = ["🍂", "🍁", "🍂", "🍃", "🍁"];
  for (let i = 0; i < 12; i++) {
    const l = document.createElement("i");
    l.textContent = E[i % E.length];
    l.style.cssText = `left:${Math.random() * 100}%;font-size:${16 + Math.random() * 16}px;--dx:${(Math.random() - .5) * 120}px;animation-duration:${9 + Math.random() * 9}s;animation-delay:${-Math.random() * 14}s`;
    box.appendChild(l);
  }
})();

/* ---------- screens ---------- */
function reveal(sec) {
  $$(".fade", sec).forEach((el) => { el.classList.remove("on"); setTimeout(() => el.classList.add("on"), +el.dataset.d || 200); });
}
function show(i, push = true) {
  if (i === cur || i < 0 || i >= ORDER.length) return;
  const sec = $("#" + ORDER[i]);
  $$(".s.on").forEach((s) => s.classList.remove("on"));
  sec.classList.add("on");
  const bg = sec.dataset.bg;
  $$(".pic").forEach((p) => p.classList.toggle("on", p.dataset.k === bg));
  themeMeta.setAttribute("content", THEME[bg] || "#2a1409");
  $("#leaves").style.opacity = bg === "night" ? 0 : 1;
  const idx = ORDER[i].startsWith("st") ? +ORDER[i].slice(2) - 1 : -1;
  if (idx >= 0) $$(".prog", sec).forEach((p) => { p.innerHTML = Array.from({ length: 6 }, (_, k) => `<i class="${k <= idx ? "on" : ""}"></i>`).join(""); });
  if (ORDER[i] === "ssum") buildSummary();
  cur = i; quiet(); sec.scrollTop = 0;
  if (push) history.pushState({ i }, "");
  reveal(sec);
  if (ORDER[i] !== "sh") stopShow();
  else { stopShow(); $("#shbar").innerHTML = '<button class="btn" id="shgo"><span class="h">👉</span> Look up</button>'; $("#cap").classList.remove("on"); }
}
const next = () => show(cur + 1);
addEventListener("popstate", () => { if (cur > 0) show(cur - 1, false); else history.back(); });
history.replaceState({ i: 0 }, "");
cur = 0; reveal($("#s0"));

document.addEventListener("click", (e) => {
  const g = e.target.closest("[data-go]");
  if (g) { startAudio(); show(+g.dataset.go); return; }
  if (e.target.closest("[data-next]")) { next(); return; }
  const chip = e.target.closest(".chip");
  if (chip) {
    const grp = chip.parentElement, k = grp.dataset.k;
    if (grp.dataset.one) { $$(".chip", grp).forEach((c) => c.classList.toggle("on", c === chip && !chip.classList.contains("on"))); }
    else chip.classList.toggle("on");
    if (k) picks[k] = $$(".chip.on", grp).map((c) => c.textContent.trim());
  }
});

/* ---------- audio ---------- */
function startAudio() {
  if (started || /[?&]mute\b/.test(Q)) return; started = true;
  aud.volume = 0; aud.play().then(() => { $("#mute").hidden = false; let v = 0; const f = setInterval(() => { v = Math.min(.5, v + .02); aud.volume = v; if (v >= .5) clearInterval(f); }, 120); }).catch(() => {});
}
$("#mute").addEventListener("click", () => { aud.muted = !aud.muted; $("#mute").textContent = aud.muted ? "🔇" : "🔊"; });

/* ---------- step 1: gratitude basket ---------- */
const GR = [
  ["🍎", 30, 54, "Thank you for your time, even when your plate was already full."],
  ["🌽", 82, 60, "Thank you for your kindness, which never makes a show of itself."],
  ["🎃", 128, 54, "Thank you for your strength: a runner, a dancer and a black belt, all in one person."],
  ["🍐", 176, 60, "Thank you for the lightness you carry into any room."],
  ["🌾", 104, 92, "And thank you for being exactly who you are."]
];
let gi = 0;
$("#gbtn").addEventListener("click", () => {
  if (gi < GR.length) {
    const [e, x, b, line] = GR[gi], it = document.createElement("div");
    it.className = "it"; it.textContent = e; it.style.cssText = `left:${x}px;bottom:${b}px`;
    $("#basket").appendChild(it); requestAnimationFrame(() => requestAnimationFrame(() => it.classList.add("on")));
    const t = $("#gtxt"); t.style.opacity = 0;
    setTimeout(() => { t.textContent = line; t.style.transition = "opacity .6s"; t.style.opacity = 1; }, 250);
    gi++; quiet(500);
    $("#gbl").textContent = gi < GR.length ? "Another one" : "One more thing";
    if (gi === GR.length) $("#gbl").textContent = "One more thing";
  } else if (gi === GR.length) {
    gi++; const t = $("#gtxt"); t.style.opacity = 0;
    setTimeout(() => { t.innerHTML = "You have meant more to me than I've managed to say. <em>This year was better with you in it.</em>"; t.style.opacity = 1; }, 250);
    $("#gbl").textContent = "Continue"; quiet(500);
  } else next();
});

/* ---------- step 2: grace ---------- */
function lightCandle() {
  const c = $("#candle"); if (c.classList.contains("on")) return;
  c.classList.add("on"); $("#gcue").style.display = "none"; $("#cbtn").hidden = true;
  $("#graceBody").style.display = "block";
  setTimeout(() => $("#v1").classList.add("on"), 400);
  setTimeout(() => $("#v2").classList.add("on"), 3800);
  setTimeout(() => { const b = $("#cbtn"); b.innerHTML = '<span class="h">👉</span> Amen'; b.hidden = false; b.dataset.amen = 1; quiet(300); }, 7800);
}
$("#candle").setAttribute("data-tap", "1");
$("#candle").addEventListener("click", lightCandle);
$("#cbtn").addEventListener("click", () => { if ($("#cbtn").dataset.amen) next(); else lightCandle(); });

/* ---------- step 3: drone show ---------- */
let SH = null;
const shEl = $("#show"), cap = $("#cap");
document.addEventListener("click", (e) => { if (e.target.closest("#shgo")) { e.target.closest("#shgo").hidden = true; startShow(); } });
function stopShow() { if (SH) { cancelAnimationFrame(SH.raf); SH = null; } $("#sh").classList.remove("on-show"); }

function sampleShape(W, H, draw, maxN) {
  const cv = document.createElement("canvas"); cv.width = W; cv.height = H;
  const c = cv.getContext("2d", { willReadFrequently: true }); draw(c);
  const d = c.getImageData(0, 0, W, H).data;
  const at = (s) => {
    const out = [], dy = s * 0.866;
    for (let r = 0, y = dy / 2; y < H; y += dy, r++) for (let x = (r % 2 ? s / 2 : 0) + s / 2; x < W; x += s) {
      const i = ((y | 0) * W + (x | 0)) * 4;
      if (d[i + 3] > 130) out.push([x, y, Math.min(255, d[i] * 1.18 + 14), Math.min(255, d[i + 1] * 1.18 + 14), Math.min(255, d[i + 2] * 1.18 + 14)]);
    }
    return out;
  };
  let lo = 2.5, hi = 40, best = at(hi);
  for (let k = 0; k < 12; k++) { const m = (lo + hi) / 2, p = at(m); if (p.length > maxN) lo = m; else { hi = m; best = p; } }
  return best;
}
async function startShow() {
  const sec = $("#sh"), W = stage.clientWidth, H = stage.clientHeight, dpr = Math.min(2, devicePixelRatio || 1);
  shEl.width = W * dpr; shEl.height = H * dpr; sec.classList.add("on-show");
  const ctx = shEl.getContext("2d"); ctx.scale(dpr, dpr);
  const face = await fetch("face.json").then((r) => r.json());
  try { await document.fonts.load("700 80px Caveat"); } catch (e) {}
  const N = Math.min(face.p.length, innerWidth < 500 ? 1300 : 1700);
  const fp = face.p.slice(0, N);
  // formations
  const EM = '"Apple Color Emoji","Noto Color Emoji","Segoe UI Emoji",sans-serif';
  const emoji = (ch, sz, cy) => sampleShape(W, H, (c) => { c.font = `${sz}px ${EM}`; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText(ch, W / 2, cy); }, N);
  const es = Math.min(W * 0.78, H * 0.42);
  const hb = Math.min(H * 0.6, (W * 0.94) / face.aspect), wb = hb * face.aspect, fx = (W - wb) / 2, fy = H * 0.14;
  const faceShape = fp.map(([x, y, r, g, b]) => [fx + x * wb, fy + y * hb, r, g, b]);
  const txt = sampleShape(W, H, (c) => {
    let fs = 130; c.font = `700 ${fs}px Caveat, "Segoe Script", cursive`;
    fs = Math.min(fs, fs * (W * 0.84) / c.measureText("Thanks,").width);
    c.font = `700 ${fs}px Caveat, "Segoe Script", cursive`; c.textAlign = "center"; c.textBaseline = "middle";
    const g = c.createLinearGradient(0, H * .3, 0, H * .6); g.addColorStop(0, "#ffe9a8"); g.addColorStop(1, "#ffb25a"); c.fillStyle = g;
    c.fillText("Thanks,", W / 2, H * 0.38); c.fillText("Jess", W / 2, H * 0.38 + fs * 0.95);
  }, N);
  const forms = [
    { pts: emoji("🍁", es, H * 0.42), cap: "Every Thanksgiving starts with a falling leaf.", hold: 2.4 },
    { pts: emoji("🦃", es, H * 0.42), cap: "A turkey, because it is tradition.", hold: 2.4 },
    { pts: emoji("🥧", es, H * 0.42), cap: "A pie, because that is tradition too.", hold: 2.4 },
    { pts: faceShape, cap: "And the reason for all of it.", hold: 5.8 },
    { pts: txt, cap: "", hold: 1e9 }
  ];
  forms.forEach((f) => { if (f.pts.length < N * 0.12) f.pts = faceShape; });
  // drones
  const D = [];
  for (let i = 0; i < N; i++) {
    const row = i % 3, x = ((i / 3 | 0) / (N / 3)) * W;
    D.push({ x, y: H * (0.9 + row * 0.022), fx: 0, fy: 0, tx: 0, ty: 0, cr: 90, cg: 60, cb: 25, fr: 90, fg: 60, fb: 25, tr: 90, tg: 60, tb: 25, dl: Math.random() * 1.0, sw: (Math.random() - .5) * 70, ph: Math.random() * 6.28 });
  }
  const MOVE = 3.0;
  const S = SH = { t0: performance.now(), fi: -1, ft: 0, raf: 0, burst: [], spark: [], doneShown: false, last: performance.now() };
  function assign(f) {
    const tgt = f.pts.slice(); while (tgt.length < N) { const p = tgt[(Math.random() * f.pts.length) | 0]; tgt.push([p[0] + (Math.random() - .5) * 3, p[1] + (Math.random() - .5) * 3, p[2], p[3], p[4]]); }
    if (tgt.length > N) tgt.length = N;
    const order = D.map((d, i) => i).sort((a, b) => D[a].y - D[b].y || D[a].x - D[b].x);
    tgt.sort((a, b) => a[1] - b[1] || a[0] - b[0]);
    order.forEach((di, k) => { const d = D[di], t = tgt[k]; d.fx = d.x; d.fy = d.y; d.fr = d.cr; d.fg = d.cg; d.fb = d.cb; d.tx = t[0]; d.ty = t[1]; d.tr = t[2]; d.tg = t[3]; d.tb = t[4]; d.dl = Math.random() * 1.1; });
  }
  const ease = (p) => p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2;
  const halo = document.createElement("canvas"); halo.width = halo.height = 32;
  { const h = halo.getContext("2d"), g = h.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, "rgba(255,230,170,.9)"); g.addColorStop(.35, "rgba(255,190,100,.28)"); g.addColorStop(1, "rgba(255,160,60,0)"); h.fillStyle = g; h.fillRect(0, 0, 32, 32); }
  function setForm(i) {
    S.fi = i; S.ft = performance.now(); assign(forms[i]);
    cap.classList.remove("on");
    setTimeout(() => { if (SH === S && S.fi === i) { cap.textContent = forms[i].cap; if (forms[i].cap) cap.classList.add("on"); } }, (MOVE + 0.3) * 1000);
  }
  function finish() {
    if (S.doneShown) return; S.doneShown = true;
    const bar = $("#shbar"); bar.innerHTML = '<button class="btn" id="shnext"><span class="h">👉</span> Continue</button>';
    $("#shnext").addEventListener("click", () => { cap.classList.remove("on"); next(); }); quiet(300);
  }
  const skip = document.createElement("button"); skip.className = "btn ghost"; skip.textContent = "Skip ›"; skip.style.marginTop = "0";
  $("#shbar").innerHTML = ""; $("#shbar").appendChild(skip);
  skip.addEventListener("click", () => { skip.remove(); setForm(forms.length - 1); S.skipped = true; });
  setForm(0);
  function frame(now) {
    if (SH !== S) return;
    S.raf = requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - S.last) / 1000); S.last = now;
    const el = (now - S.ft) / 1000, f = forms[S.fi];
    if (S.fi < forms.length - 1 && el > MOVE + 1.1 + f.hold) setForm(S.fi + 1);
    if (S.fi === forms.length - 1) {
      if (el > MOVE + 3.2) finish();
      if (el > MOVE && Math.random() < dt * 1.3) {
        const bx = W * (0.15 + Math.random() * 0.7), by = H * (0.1 + Math.random() * 0.35), hue = [30, 42, 18, 50][(Math.random() * 4) | 0];
        for (let k = 0; k < 34; k++) { const a = Math.random() * 6.28, v = 40 + Math.random() * 90; S.burst.push({ x: bx, y: by, vx: Math.cos(a) * v, vy: Math.sin(a) * v, l: 1.3, h: hue }); }
      }
    }
    ctx.globalCompositeOperation = "source-over"; ctx.clearRect(0, 0, W, H);
    ctx.globalCompositeOperation = "lighter";
    const tw = now / 1000;
    for (let i = 0; i < N; i++) {
      const d = D[i], p = Math.max(0, Math.min(1, (el - d.dl) / MOVE)), e = ease(p);
      const sw = Math.sin(Math.PI * e) * d.sw;
      d.x = d.fx + (d.tx - d.fx) * e + sw * 0.6; d.y = d.fy + (d.ty - d.fy) * e + sw * 0.35;
      d.cr = d.fr + (d.tr - d.fr) * e; d.cg = d.fg + (d.tg - d.fg) * e; d.cb = d.fb + (d.tb - d.fb) * e;
      const b = 0.82 + 0.18 * Math.sin(tw * 3 + d.ph), hv = p >= 1 ? Math.sin(tw * 1.7 + d.ph) * 0.7 : 0;
      ctx.globalAlpha = 0.34 * b; ctx.drawImage(halo, d.x + hv - 7, d.y - 7 + hv, 14, 14);
      ctx.globalAlpha = Math.min(1, 0.95 * b);
      ctx.fillStyle = `rgb(${d.cr | 0},${d.cg | 0},${d.cb | 0})`;
      ctx.fillRect(d.x + hv - 1.1, d.y + hv - 1.1, 2.3, 2.3);
    }
    for (let k = S.burst.length - 1; k >= 0; k--) {
      const q = S.burst[k]; q.l -= dt; if (q.l <= 0) { S.burst.splice(k, 1); continue; }
      q.x += q.vx * dt; q.y += q.vy * dt; q.vy += 60 * dt; q.vx *= .985;
      ctx.globalAlpha = Math.min(1, q.l); ctx.fillStyle = `hsl(${q.h},100%,68%)`; ctx.fillRect(q.x, q.y, 2.4, 2.4);
    }
    ctx.globalAlpha = 1;
  }
  S.raf = requestAnimationFrame(frame);
}

/* ---------- days ---------- */
(function () {
  const box = $("#c-day"), M = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"], W = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const d = new Date(); d.setDate(d.getDate() + 1); let n = 0;
  while (n < 4) { if (d.getDay() === 6 || d.getDay() === 0) { const b = document.createElement("button"); b.className = "chip"; b.textContent = `${W[d.getDay()]} ${d.getDate()} ${M[d.getMonth()]}`; box.appendChild(b); n++; } d.setDate(d.getDate() + 1); }
  const o = document.createElement("button"); o.className = "chip"; o.textContent = "Another day, I'll tell you"; box.appendChild(o);
  box.dataset.k = "day"; box.dataset.one = "1";
})();

/* ---------- summary ---------- */
const val = (k, def = "Your call") => (picks[k] && picks[k].length ? picks[k].join(", ") : def);
function lines() {
  return [
    ["The day", `${val("day")} · ${val("time", "any time")}`],
    ["The table", val("where")],
    ["The feast", `${val("main", "Surprise")} · spice: ${val("spice", "your call").toLowerCase()}`],
    ["Sides", val("sides", "Your call")],
    ["The sweet end", val("dessert")],
    ["To drink", val("drink")],
    ["Grace by", val("grace")],
    ["The hymn", val("hymn")],
    ["Thankful round", val("round")],
    ["To avoid", val("avoid", "Nothing")],
    ["After dinner", val("after")]
  ];
}
function buildSummary() {
  const L = lines();
  $("#menu").innerHTML = `<div class="mk">Reserved for</div><div class="mt">Jess</div><div class="mk" style="color:#8a6a3a;letter-spacing:.14em">Thanksgiving · a table for two</div><hr>` +
    L.map(([a, b]) => `<div class="row"><small>${a}</small>${b.replace(/&/g, "&amp;")}</div>`).join("") + `<hr><div class="mk" style="letter-spacing:.14em">With thanks, always 🍂</div>`;
  const text = "Jess's Thanksgiving 🍂\n" + L.map(([a, b]) => `${a}: ${b}`).join("\n");
  $("#wa").href = "https://wa.me/?text=" + encodeURIComponent(text);
}
$("#redo").addEventListener("click", () => show(5));
