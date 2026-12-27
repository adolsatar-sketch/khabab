/* خبّاب التركي — مانغا تتحوّل لأنمي */
{
const $ = id => document.getElementById(id);

/* الفيديوهات والصور الكاملة ثقيلة وما موجودة بالمستودع، فتنسحب من الموقع المنشور.
   إذا رفعت مجلد assets كامل ويا هاي النسخة، خلّي القيمة "" */
const MEDIA = "https://khbab-alturky.pages.dev/";

const calm = matchMedia("(prefers-reduced-motion:reduce)").matches;
const touch = matchMedia("(hover:none)").matches;
let lang = "ar";
try { if (localStorage.lang === "en") lang = "en"; } catch {}
const T = (ar, en) => lang === "en" ? en : ar;

/* ---- اللوحات: كل لوحة = مضلّع بالنسب المئوية (d كمبيوتر، m موبايل) ---- */
const FEAT = [
  {k:"shamal",   ar:"رحلة شمال العراق",       en:"Northern Iraq trip", d:[[38,0],[100,0],[100,31],[33,35]],   m:[[0,0],[100,0],[100,19],[0,22]]},
  {k:"baghdad",  ar:"بغداد",                  en:"Baghdad",            d:[[0,0],[38,0],[33,35],[0,37]],       m:[[54,20.4],[100,19],[100,38],[47,40.1]], cap:"--cr:7.5%;"},
  {k:"time",     ar:"TIME", x:"png",          en:"TIME",               d:[[0,37],[100,31],[100,54],[0,60]],   m:[[0,42],[100,38],[100,54],[0,51]], p:"50% 42%", cap:"--cb:9%;--cbm:3%;"},
  {k:"istiqbal", ar:"استقبال المنتخب العراقي", en:"Welcoming the Iraqi team", d:[[58,56.5],[100,54],[100,100],[62,100]], m:[[0,51],[100,54],[100,73],[0,77]]},
  {k:"ghyoum",   ar:"غيوم بغداد",             en:"Baghdad clouds",     d:[[0,60],[58,56.5],[60,77],[0,79]],   m:[[0,22],[54,20.4],[47,40.1],[0,42]], cap:"--crm:11%;"},
  {k:"waqi",     ar:"الواقع",                 en:"Reality",            d:[[0,79],[60,77],[62,100],[0,100]],   m:[[0,77],[100,73],[100,100],[0,100]]}
];
const HERO = [
  {flat:"var(--sky)", rays:1, d:[[52,0],[100,0],[100,61],[47,56]], m:[[0,0],[100,0],[100,43],[0,47]]},
  {k:"time",    v:1, d:[[0,0],[52,0],[49.6,27],[0,22]],    m:[[0,47],[100,43],[100,60],[0,58.5]], p:"60% 40%"},
  {k:"river",        d:[[0,22],[49.6,27],[47,56],[0,60]],  m:[[0,58.5],[50,59.3],[45,77.6],[0,80]], p:"50% 40%"},
  {k:"shamal",  v:1, d:[[0,60],[25,57.9],[22,100],[0,100]], desk:1, p:"40% 60%"},
  {k:"baghdad", v:1, d:[[25,57.9],[47,56],[43,100],[22,100]], m:[[50,59.3],[100,60],[100,75],[45,77.6]], p:"50% 30%"},
  {flat:"var(--fire)", d:[[47,56],[100,61],[100,100],[43,100]], m:[[0,80],[100,75],[100,100],[0,100]]}
];
/* يقلّص المضلّع باتجاه مركزه بالبكسل، إلا عند حافة الشاشة إذا اللوحة تنزف للحافة */
const clip = (pts, px, bleed) => {
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length, cy = pts.reduce((s, p) => s + p[1], 0) / pts.length;
  const f = (v, c) => bleed && (v <= 0 || v >= 100) ? v + "%" : `calc(${v}% ${v < c ? "+" : "-"} ${px}px)`;
  return `polygon(${pts.map(([x, y]) => f(x, cx) + " " + f(y, cy)).join(",")})`;
};
const box = (pts, s) => {
  const X = pts.map(p => p[0]), Y = pts.map(p => p[1]), x = Math.min(...X), y = Math.min(...Y);
  return `--x${s}:${x}%;--y${s}:${y}%;--w${s}:${Math.max(...X) - x}%;--h${s}:${Math.max(...Y) - y}%;`;
};
const panel = (p, n, bleed) => {
  const m = p.m || p.d, tag = bleed ? "div" : "button";
  const css = `--o:${clip(p.d, 5, bleed)};--i:${clip(p.d, 9, bleed)};--om:${clip(m, 3.5, bleed)};--im:${clip(m, 6.5, bleed)};`
    + box(p.d, "") + box(m, "m") + (p.p ? `--p:${p.p};` : "") + (p.cap || "") + (p.flat ? `--c:${p.flat};` : "");
  const media = p.flat ? (p.rays ? `<i class="rays"></i>` : "") :
    `<img src="assets/ink/${p.k}.webp" alt=""${bleed ? "" : ' loading="lazy"'}><img class="col" src="assets/color/${p.k}.webp" alt="" loading="lazy">`
    + (!bleed || p.v ? `<video src="assets/loops/${p.k}.mp4" muted loop playsinline preload="none"></video>` : "");
  return `<${tag} class="pn${p.desk ? " desk" : ""}${p.flat ? "" : " alive"}" data-n="${n}" style="${css}"${bleed ? "" : ' type="button"'}>`
    + `<span class="in"><span class="bx">${media}</span>${bleed ? "" : `<span class="cap" data-en="${p.en}">${p.ar}</span>`}</span></${tag}>`;
};
$("heroPage").innerHTML = HERO.map((p, n) => panel(p, n, true)).join("");
$("workPage").innerHTML = FEAT.map((p, n) => panel(p, n, false)).join("");

/* ---- الأقسام ---- */
const SLUG = {"Doctors":"doctors","Restaurants":"restaurants","Construction":"construction","Pharma & Products":"pharma","Personal":"personal-vid"};
const CATS = [
  {k:"Doctors",           ar:"دكاترة",      en:"Doctors",      c:"doctors",      t:"#fff"},
  {k:"Restaurants",       ar:"مطاعم",       en:"Restaurants",  c:"restaurants",  t:"var(--fire)"},
  {k:"Construction",      ar:"بناء",        en:"Construction", c:"construction", t:"#fff"},
  {k:"Pharma & Products", ar:"صيدليات",     en:"Pharma",       c:"pharma",       t:"var(--fire)"},
  {k:"Photos",            ar:"صور",         en:"Photos",       c:"photos",       t:"#fff"},
  {k:"Personal",          ar:"أعمال شخصية", en:"Personal",     c:"personal",     t:"var(--fire)"}
];
const GROUPS = [{k:"nature", ar:"طبيعة", en:"Nature"}, {k:"personal", ar:"شوارع وناس", en:"Streets and people"}];
CATS.forEach(c => c.items = c.k === "Photos"
  ? GROUPS.flatMap(g => PEXELS_PHOTOS.filter(p => p[1] === g.k).map(([id, , w, h]) => ({g:g.k, w, h, img:`${MEDIA}assets/cats/${g.k}/p${id}.jpg`})))
  : (DRIVE_MEDIA[c.k] || []).map(([, id]) => ({id, img:`${MEDIA}assets/cats/${SLUG[c.k]}/${id}.jpg`,
      pre:`${MEDIA}assets/cats/${SLUG[c.k]}/${id}.mp4`, full:`${MEDIA}assets/full/${SLUG[c.k]}/${id}.mp4`})));
$("vidCount").textContent = CATS.filter(c => c.k !== "Photos").reduce((s, c) => s + c.items.length, 0);
$("year").textContent = new Date().getFullYear();

const drive = id => `https://drive.google.com/file/d/${id}/preview`;
const play = `<svg class="ic"><use href="#i-play"/></svg>`;

/* ---- الحبر يرجع ملوّن ويتحرك ---- */
const wake = (el, on) => {
  if (on === el.classList.contains("live")) return;
  el.classList.toggle("live", on);
  const v = el.querySelector("video");
  if (!v || calm) return;
  if (on) v.play().then(() => el.classList.contains("live") ? el.classList.add("run") : v.pause()).catch(() => {});
  else { el.classList.remove("run"); v.pause(); }
};
const near = new IntersectionObserver(es => es.forEach(e => wake(e.target.closest(".alive,.live-box"), e.isIntersecting)), {rootMargin:"-42% 0px -42% 0px"});
const alive = root => root.querySelectorAll(".alive,.live-box").forEach(el => {
  if (touch) { if (!el.closest("dialog")) near.observe(el.querySelector(".bx") || el); }
  else { el.addEventListener("pointerenter", () => wake(el, true)); el.addEventListener("pointerleave", () => wake(el, false)); }
  el.addEventListener("focus", () => el.matches(":focus-visible") && wake(el, true)); el.addEventListener("blur", () => wake(el, false));
});
document.querySelectorAll("#workPage,.reel,.about").forEach(alive);
let flying = 0;
/* لوحات الافتتاحية تصحى وحدة وحدة */
{
  const ps = [...$("heroPage").querySelectorAll(".alive")]; let i = -1, seen = true;
  new IntersectionObserver(([e]) => seen = e.isIntersecting).observe($("heroPage"));
  const next = () => { ps.forEach(p => wake(p, false)); if (!seen || flying > .06 || document.hidden || $("lb").open) return;
    do i = (i + 1) % ps.length; while (!ps[i].offsetParent); wake(ps[i], true); };
  if (!calm) { setTimeout(next, 1300); setInterval(next, 2400); }
}

/* ---- العارض: الحالة بالـhistory حتى زر الرجوع بالموبايل يشتغل ---- */
const lb = $("lb"), body = $("lbBody");
let st = null;
const list = s => s.feat !== undefined ? FEAT : CATS[s.c].items.filter(m => !s.g || m.g === s.g);
const go = (s, rep) => { history[rep ? "replaceState" : "pushState"]({lb:s}, ""); show(s); };
const video = (src, poster, id) => {
  body.innerHTML = `<video controls playsinline poster="${poster}" src="${src}"></video>`;
  const v = body.firstChild;
  if (id) v.addEventListener("error", () => body.innerHTML = `<iframe src="${drive(id)}" allow="autoplay; fullscreen" allowfullscreen title="Video"></iframe>`, {once:true});
  v.play().catch(e => { if (e.name === "NotAllowedError") { v.muted = true; v.play().catch(() => {}); } });
};
function show(s) {
  st = s; body.innerHTML = ""; body.scrollTop = 0;
  if (!s) { if (lb.open) lb.close(); document.documentElement.style.overflow = ""; return; }
  document.querySelectorAll(".live").forEach(e => wake(e, false));
  const one = s.n !== undefined || s.reel, tabs = !one && CATS[s.c].k === "Photos";
  $("lbTitle").textContent = s.reel ? T("الشوريل", "Showreel") : s.feat ? T(FEAT[s.n].ar, FEAT[s.n].en) : T(CATS[s.c].ar, CATS[s.c].en);
  const nav = one && !s.reel;
  $("lbPrev").hidden = $("lbNext").hidden = $("lbPos").hidden = !nav;
  $("lbPrev").textContent = T("السابق", "Previous"); $("lbNext").textContent = T("التالي", "Next");
  $("lbClose").lastChild.textContent = one && s.c !== undefined ? T("رجوع", "Back") : T("إغلاق", "Close");
  $("lbClose").setAttribute("aria-label", $("lbClose").lastChild.textContent);
  if (nav) $("lbPos").textContent = `${s.n + 1} / ${list(s).length}`;
  $("lbTabs").hidden = !tabs;
  $("lbTabs").innerHTML = tabs ? [{k:"", ar:"الكل", en:"All"}, ...GROUPS].map(g =>
    `<button type="button" data-g="${g.k}" aria-pressed="${g.k === (s.g || "")}">${T(g.ar, g.en)} ${list({c:s.c, g:g.k}).length}</button>`).join("") : "";
  body.className = one ? "body one" : "body";
  if (s.reel) body.innerHTML = `<iframe src="${drive(SHOWREEL_ID)}" allow="autoplay; fullscreen" allowfullscreen title="Showreel"></iframe>`;
  else if (one) {
    const m = list(s)[s.n];
    if (s.feat) video(`${MEDIA}assets/work/${m.k}.mp4`, `assets/color/${m.k}.webp`);
    else if (m.id) video(m.full, m.img, m.id);
    else body.innerHTML = `<img src="${m.img}" alt="">`;
  } else {
    const name = T(CATS[s.c].ar, CATS[s.c].en);
    body.innerHTML = tabs
      ? `<div class="mas">${list(s).map((m, n) => `<button type="button" data-n="${n}" aria-label="${name} ${n + 1}"><img src="${m.img}" width="${m.w}" height="${m.h}" loading="lazy" alt=""></button>`).join("")}</div>`
      : `<div class="grid">${list(s).map((m, n) => `<button type="button" class="live-box" data-n="${n}" aria-label="${name} ${n + 1}"><img src="${m.img}" loading="lazy" alt=""><video src="${m.pre}" muted loop playsinline preload="none"></video>${play}</button>`).join("")}</div>`;
    alive(body);
    if (s.at) body.querySelector(`[data-n="${s.at}"]`)?.scrollIntoView({block:"center"});
  }
  if (!lb.open) { lb.showModal(); document.documentElement.style.overflow = "hidden"; }
}
const step = d => { if (st?.n === undefined) return; const L = list(st).length; go({...st, n:(st.n + d + L) % L}, true); };
addEventListener("popstate", e => show(e.state?.lb || null));
if (history.state?.lb) history.replaceState(null, "");
$("lbClose").onclick = () => history.back();
lb.addEventListener("cancel", e => { e.preventDefault(); history.back(); });
$("lbPrev").onclick = () => step(-1); $("lbNext").onclick = () => step(1);
lb.addEventListener("keydown", e => {
  if (e.target.tagName === "VIDEO") return;
  const fwd = T("ArrowLeft", "ArrowRight"), back = T("ArrowRight", "ArrowLeft");
  if (e.key === fwd) step(1); if (e.key === back) step(-1);
});
$("lbTabs").onclick = e => { const b = e.target.closest("button"); if (b) go({c:st.c, g:b.dataset.g}, true); };
body.addEventListener("click", e => { const b = e.target.closest("button[data-n]"); if (!b) return;
  history.replaceState({lb:{...st, at:+b.dataset.n}}, ""); go({c:st.c, g:st.g, n:+b.dataset.n}); });
$("workPage").addEventListener("click", e => { const b = e.target.closest(".pn"); if (b) go({feat:1, n:+b.dataset.n}); });
$("reelBox").onclick = () => go({reel:1});
$("books").addEventListener("click", e => { const b = e.target.closest(".book"); if (b) go({c:+b.dataset.c}); });

/* ---- الشعارات: حزامين ما يوقفون، وسرعتهم من سرعة التمرير (l14 لقطة شاشة، مستثناة) ---- */
{
  const L = Array.from({length:27}, (_, i) => i + 1).filter(i => i !== 14).map(i => `<img src="assets/logos/norm/l${String(i).padStart(2, "0")}.png" width="200" height="70" alt="">`);
  $("logos").innerHTML = [L.slice(0, 13), L.slice(13)].map(r => `<div class="belt"><div>${(r.join("") + r.join(""))}</div></div>`).join("");
  const B = [...document.querySelectorAll(".belt>div")], x = [0, 0]; let vis = false, y = scrollY, last = 0, v = 0;
  const run = now => { if (!vis) return; requestAnimationFrame(run); const dt = Math.min((now - last) / 1000, .1); last = now; v += ((scrollY - y) / Math.max(dt, .008) - v) * .08; y = scrollY;
    B.forEach((b, i) => { const w = b.scrollWidth / 2; x[i] = (x[i] + dt * (60 + Math.abs(v) * .35)) % w; b.style.transform = `translate3d(${i ? x[i] - w : -x[i]}px,0,0) skewX(${Math.max(-14, Math.min(14, v * .008)) * (i ? 1 : -1)}deg)`; }); };
  if (!calm) new IntersectionObserver(([e]) => { const w = vis; vis = e.isIntersecting; if (vis && !w) { last = performance.now(); y = scrollY; requestAnimationFrame(run); } }).observe($("logos"));
}

/* ---- اللغة ---- */
let sndState = false, wallApi = null, cat = -1;
const sndText = () => { $("snd").textContent = sndState ? T("اكتم الصوت", "Mute") : T("شغّل الصوت", "Play sound"); $("snd").setAttribute("aria-pressed", sndState); };
const chips = () => { $("chips").innerHTML = [{ar:"الكل", en:"All", n:-1}, ...CATS.map((c, n) => ({...c, n}))].map(c => `<button type="button" data-c="${c.n}" aria-pressed="${c.n === cat}">${T(c.ar, c.en)}</button>`).join(""); };
$("chips").onclick = e => { const b = e.target.closest("button"); if (!b) return; cat = +b.dataset.c; wallApi?.filter(cat); chips(); };
const paint = () => {
  document.documentElement.lang = lang; document.documentElement.dir = T("rtl", "ltr");
  document.querySelectorAll("[data-en]").forEach(el => { el.dataset.ar ??= el.textContent; el.textContent = T(el.dataset.ar, el.dataset.en); });
  $("books").innerHTML = CATS.map((c, n) => `<button type="button" class="book" data-c="${n}" style="--t:${c.t}"><h3>${T(c.ar, c.en)}</h3>
    <span>${c.items.length} ${c.k === "Photos" ? T("صورة", "photos") : T(c.items.length < 11 ? "فيديوهات" : "فيديو", "videos")}</span>
    <img src="assets/covers/${c.c}.webp" width="640" height="960" loading="lazy" alt=""></button>`).join("");
  $("lang").textContent = T("English", "العربية"); $("lang").lang = T("en", "ar");
  sndText(); chips();
  $("copy").setAttribute("aria-label", T("نسخ الإيميل", "Copy email"));
};
$("lang").onclick = () => { lang = T("en", "ar"); try { localStorage.lang = lang; } catch {} paint(); };

/* ---- الرحلة ---- */
const SIGNS = [["shamal", .14, .2], ["waqi", .275, .345], ["ghyoum", .563, .612], ["baghdad", .655, .712], ["istiqbal", .775, .838], ["time", .9, .965]];
$("signs").innerHTML = SIGNS.map(([k]) => { const n = FEAT.findIndex(f => f.k === k); return `<button type="button" class="btn" data-n="${n}" hidden>${play}<span data-en="${FEAT[n].en}">${FEAT[n].ar}</span></button>`; }).join("");
$("signs").onclick = e => { const b = e.target.closest("button"); if (b) go({feat:1, n:+b.dataset.n}); };
paint();
const small = innerWidth < 800 || touch, stage = $("stage"), flight = $("home"), gl2 = () => { try { return !!document.createElement("canvas").getContext("webgl2"); } catch { return false; } };
const heroPs = [...$("heroPage").children];
const DIR = [[60, -90, 9], [-80, -90, -8], [-110, -10, -5], [-90, 90, 9], [10, 120, -6], [90, 90, 7]];
if (!calm && gl2()) {
  document.documentElement.classList.add("fly");
  const hero = $("hero"), say = hero.querySelector(".say"), str = hero.querySelector(".strokes"), chs = [...document.querySelectorAll(".ch")].map(el => ({el, a:+el.dataset.a, b:+el.dataset.b, on:null})), sg = [...$("signs").children].map((el, i) => ({el, a:SIGNS[i][1], b:SIGNS[i][2], on:null}));
  const tall = innerWidth < innerHeight ? .035 : 0; let dot, S;
  const target = () => Math.min(1, Math.max(0, (scrollY - flight.offsetTop + document.querySelector(".nav").offsetHeight) / (flight.offsetHeight - stage.offsetHeight)));
  const onFrame = (p, t, vel) => {
    flying = p; const e = Math.min(1, p / .055), q = e * e; hero.hidden = e >= 1;
    if (e < 1) { hero.style.background = e > .004 ? "transparent" : ""; heroPs.forEach((el, i) => { const [x, y, r] = DIR[i]; el.style.transform = e ? `translate3d(${x * q * 1.5}%,${y * q * 1.5}%,0) rotate(${r * q * 3}deg) scale(${1 + q * .5})` : ""; }); say.style.transform = e ? `translate3d(${70 * q}%,${-110 * q}%,0) rotate(${8 * q}deg)` : ""; say.style.opacity = 1 - e * 5; str.style.transform = e ? `translate3d(${-130 * q}%,0,0)` : ""; $("cue").style.opacity = 1 - e * 8; }
    for (const c of chs) { const on = p > c.a && p < c.b; if (on !== c.on) { c.on = on; c.el.classList.toggle("on", on); } if (on) c.el.style.setProperty("--k", ((p - c.a) / (c.b - c.a) - .5).toFixed(3)); }
    for (const c of sg) { const on = p > c.a - tall && p < c.b - tall * .7; if (on !== c.on) { c.on = on; c.el.hidden = !on; } }
    $("fade").style.opacity = Math.max(0, (p - .972) / .024); stage.classList.toggle("air", p > .05 && p < .97);
    dot?.setAttribute("transform", `translate(${mx(p)},${8 + p * 284})`); S?.setWind(vel + .02);
  };
  const mx = p => 30 + (150 * Math.sin((.012 + p * .984) * 9) + 70 * Math.sin((.012 + p * .984) * 21 + 1)) * .1;
  { let d = "M"; for (let i = 0; i <= 80; i++) d += `${mx(i / 80).toFixed(1)} ${(8 + i / 80 * 284).toFixed(1)}L`; $("map").innerHTML = `<path d="${d.slice(0, -1)}"/>` + SIGNS.map(s => `<rect x="${mx(s[2]) - 3}" y="${8 + s[2] * 284 - 3}" width="6" height="6" transform="rotate(45 ${mx(s[2])} ${8 + s[2] * 284})"/>`).join("") + `<g id="dot"><path d="M0 8L-6 -5L0 -2L6 -5Z"/></g>`; dot = document.getElementById("dot"); }
  Promise.all([import("./js/flight.js"), import("./js/strings.js")]).then(async ([F, St]) => {
    S = St; const order = ["shamal", "waqi", "ghyoum", "baghdad", "istiqbal"];
    const f = await F.start({canvas:$("sky"), works:order.map(k => ({k})), lens:"time", small, onFrame}); window.__flight = f; f.jump(target()); stage.classList.add("ready");
    addEventListener("scroll", () => f.target = target(), {passive:true}); addEventListener("resize", () => f.target = target());
    new IntersectionObserver(([e]) => { f.active = e.isIntersecting; if (!f.active) S.hush(); }).observe(stage);
    setInterval(() => { const o = $("lb").open; if (o !== f.held) { f.held = o; f.active = !o && stage.getBoundingClientRect().bottom > 0; } }, 200);
    const loc = e => { const r = stage.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
    stage.addEventListener("pointermove", e => { const [x, y] = loc(e); f.pointer(x, y, 1); if (!touch) stage.style.cursor = f.p > .06 && f.pick(x, y) >= 0 ? "pointer" : ""; }); stage.addEventListener("pointerleave", () => f.pointer(0, 0, 0)); stage.addEventListener("pointerup", e => e.pointerType !== "mouse" && f.pointer(0, 0, 0));
    stage.addEventListener("click", e => { if (e.target.closest("button,a") || f.p < .06) return; const i = f.pick(...loc(e)); if (i >= 0) go({feat:1, n:FEAT.findIndex(x => x.k === [...order, "time"][i])}); });
    f.cut = k => { const c = $("cut"); c.style.setProperty("--c", ["#10141a", "#ff6b1a", "#1bb1c9"][k % 3]); c.getAnimations().forEach(a => a.cancel()); c.animate([{transform:"translateX(-130%) skewX(-14deg)"}, {transform:"translateX(130%) skewX(-14deg)"}], {duration:330, easing:"linear"}); if (S.sound.on) S.pluck(k); };
  }).catch(e => { console.error(e); document.documentElement.classList.remove("fly"); $("fade").style.opacity = 0; });
  import("./js/strings.js").then(St => { document.querySelectorAll(".strokes").forEach(St.strings); $("snd").onclick = () => { sndState = St.toggleSound(); sndText(); }; });
  /* الباقي ينبني لمّا نقترب منه */
  const lazy = (el, fn) => { const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, {rootMargin:"900px"}); o.observe(el); };
  lazy($("wall"), () => import("./js/wall.js").then(m => m.wall({canvas:$("wall"), small, open:(c, n) => go({c, n})})).then(w => { wallApi = w; window.__wall = w; if (cat >= 0) w.filter(cat); }).catch(e => { console.error(e); $("all").hidden = true; }));
  document.querySelectorAll(".reel .live-box,.shot").forEach(b => lazy(b, () => import("./js/paint.js").then(m => m.paint({canvas:b.querySelector("canvas"), src:b.querySelector("video") || b.querySelector(".col"), small}))));
  document.addEventListener("click", e => { const l = e.target.closest('a[href^="#"]'); if (!l || e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); const h = l.getAttribute("href");
    $("wipe").animate([{transform:"translateX(-135%) skewX(-14deg)"}, {transform:"translateX(0) skewX(-14deg)", offset:.45}, {transform:"translateX(0) skewX(-14deg)", offset:.6}, {transform:"translateX(135%) skewX(-14deg)"}], {duration:520, easing:"linear"});
    setTimeout(() => { if (location.hash === h) document.querySelector(h).scrollIntoView(); else location.hash = h; }, 250); });
  /* كل شي يميل ويا المؤشر */
  if (!touch) { document.addEventListener("pointermove", e => { const b = e.target.closest?.(".book"); if (b) { const r = b.getBoundingClientRect(); b.style.setProperty("--ry", ((e.clientX - r.left) / r.width - .5) * 34 + "deg"); b.style.setProperty("--rx", (.5 - (e.clientY - r.top) / r.height) * 18 + "deg"); } }, {passive:true}); $("books").addEventListener("pointerout", e => { const b = e.target.closest(".book"); if (b && !b.contains(e.relatedTarget)) { b.style.removeProperty("--rx"); b.style.removeProperty("--ry"); } }); }
} else { document.documentElement.classList.add("still"); $("snd").parentElement.hidden = true; $("all").hidden = true; }

/* ---- القائمة، النسخ، زر الواتساب ---- */
const nav = document.querySelector(".nav"), menu = on => { nav.classList.toggle("open", on); $("burger").setAttribute("aria-expanded", on); };
$("burger").onclick = () => menu(!nav.classList.contains("open"));
$("menu").onclick = e => e.target.closest("a") && menu(false);
addEventListener("keydown", e => e.key === "Escape" && menu(false));
let tm;
$("copy").onclick = async () => {
  let ok = true; try { await navigator.clipboard.writeText("tr3iw9sh@gmail.com"); } catch { ok = false; }
  $("toast").textContent = ok ? T("انتسخ الإيميل", "Email copied") : "tr3iw9sh@gmail.com";
  $("toast").classList.add("on"); clearTimeout(tm); tm = setTimeout(() => $("toast").classList.remove("on"), 2200);
};
const cover = new Set();
const waObs = new IntersectionObserver(es => { es.forEach(e => cover[e.isIntersecting ? "add" : "delete"](e.target)); $("wa").classList.toggle("on", !cover.size); });
[$("hero"), $("contact")].forEach(e => waObs.observe(e));
}
