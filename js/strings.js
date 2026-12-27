/* خطوط الشعار أوتار: المؤشر يعزفها. وصوت الريح ويا سرعة الرحلة */
let ac, wind, master; export const sound = {on:false};
export function toggleSound() {
  sound.on = !sound.on;
  if (!ac) { ac = new (window.AudioContext || window.webkitAudioContext)(); master = ac.createGain(); master.connect(ac.destination); const b = ac.createBuffer(1, ac.sampleRate * 3, ac.sampleRate), d = b.getChannelData(0); let l = 0; for (let i = 0; i < d.length; i++) d[i] = (l = (l + .02 * (Math.random() * 2 - 1)) / 1.02) * 3.2;
    const n = ac.createBufferSource(); n.buffer = b; n.loop = true; const f = ac.createBiquadFilter(); f.type = "bandpass"; f.frequency.value = 340; f.Q.value = .6; const g = ac.createGain(); g.gain.value = 0; n.connect(f).connect(g).connect(master); n.start(); wind = {f, g}; }
  ac.resume(); master.gain.setTargetAtTime(sound.on ? .8 : 0, ac.currentTime, .15); if (sound.on) [0, 2, 4, 7].forEach((n, i) => setTimeout(() => pluck(n), i * 130)); return sound.on; }
export function setWind(v) { if (!sound.on) return; const k = Math.min(1, Math.abs(v) * 7); wind.g.gain.setTargetAtTime(.1 + k * .55, ac.currentTime, .25); wind.f.frequency.setTargetAtTime(260 + k * 900, ac.currentTime, .3); }
export function hush() { if (ac) wind.g.gain.setTargetAtTime(0, ac.currentTime, .4); }
/* وتر عود (Karplus–Strong) على مقام البيات */
const BAYATI = [0, 1.5, 3, 5, 7, 8, 10, 12], cache = {};
export function pluck(n) { if (!sound.on) return; const st = BAYATI[(n % 8 + 8) % 8], fr = 146.8 * 2 ** (st / 12), sr = ac.sampleRate; const b = cache[n] ||= (() => { const N = Math.round(sr / fr), len = sr * 2.2 | 0, b = ac.createBuffer(1, len, sr), d = b.getChannelData(0), r = new Float32Array(N); let p = 0; for (let i = 0; i < N; i++) r[i] = p = .5 * p + .5 * (Math.random() * 2 - 1); for (let i = 0; i < len; i++) { const j = i % N; d[i] = r[j]; r[j] = .4975 * (r[j] + r[(j + 1) % N]); } return b; })();
  const s = ac.createBufferSource(), g = ac.createGain(); s.buffer = b; g.gain.value = .5; s.connect(g).connect(master); s.start(); }
export function strings(host) {
  const svg = host.querySelector(".word"), ps = [...svg.querySelectorAll(".str")], p2 = [...svg.querySelectorAll(".str2")], S = [[363.3, 433.58, 1580], [513.14, 583.33, 1650], [667.42, 744, 1720]].map(([a, b, x], i) => ({a, b, x, amp:0, ph:i, el:ps[i], e2:p2[i]})); let vis = false, py = null, t0 = 0;
  const LEN = 9500, N = 72;
  const draw = now => { if (!vis) return; requestAnimationFrame(draw); const dt = Math.min((now - t0) / 1000, .1), t = now / 1000; t0 = now;
    S.forEach((s, i) => { s.amp *= Math.exp(-dt * 1.7); const top = [], bot = []; for (let k = 0; k <= N; k++) { const u = k / N, x = s.x - u * LEN, env = Math.min(1, u * 6), y = env * (s.amp * Math.sin(u * 34 - t * 46 + i) * Math.sin(u * 9 + 1) + 9 * Math.sin(u * 13 + t * 1.5 + i * 1.3)); top.push(`${x.toFixed(0)} ${(s.a + y).toFixed(1)}`); bot.unshift(`${x.toFixed(0)} ${(s.b + y).toFixed(1)}`); } const d = "M" + top.join("L") + "L" + bot.join("L"); s.el.setAttribute("d", d); s.e2.setAttribute("d", d); }); };
  new IntersectionObserver(([e]) => { const w = vis; vis = e.isIntersecting; if (vis && !w) requestAnimationFrame(draw); }).observe(host);
  addEventListener("pointermove", e => { if (!vis) return; const r = svg.getBoundingClientRect(), y = 100 + (e.clientY - r.top) / r.height * 842; if (e.clientX > r.right) { py = null; return; } if (py !== null) S.forEach((s, i) => { const m = (s.a + s.b) / 2; if ((py - m) * (y - m) < 0) { s.amp = Math.min(44, 16 + Math.abs(y - py) * .3); pluck(Math.floor((1 - e.clientX / innerWidth) * 6) + (2 - i)); } }); py = y; }, {passive:true});
}
