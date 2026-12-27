/* جدار لا نهائي بكل الأعمال: ينسحب، يطوف لوحده، والحبر يتلوّن حوالين المؤشر */
import * as T from "three";
export async function wall({canvas, small, open}) {
  const base = new URL("../assets/world/", import.meta.url), A = await (await fetch(new URL("atlas.json", base))).json();
  const tex = await new Promise((ok, no) => new T.TextureLoader().load(new URL(small ? "atlas-s.webp" : "atlas.webp", base).href, ok, null, no)); tex.minFilter = T.LinearFilter; tex.generateMipmaps = false;
  const R = new T.WebGLRenderer({canvas, antialias:true}); R.outputColorSpace = T.LinearSRGBColorSpace; const dpr = Math.min(devicePixelRatio, 1.6); R.setPixelRatio(dpr);
  /* أعمدة، وكل عمود يلف على ارتفاعه الخاص */
  const cw = small ? 132 : 212, gap = small ? 9 : 14, NC = 24, N = A.t.length, P = new Float32Array(N * 4), Q = new Float32Array(N * 4), C = new Float32Array(N * 3); let tiles = [];
  const build = cat => { let s = 5; const rnd = () => (s = s * 16807 % 2147483647) / 2147483647, src = A.t.filter(e => cat < 0 || e[0] === cat), cols = Array.from({length:NC}, () => []), hs = Array(NC).fill(0); let bag = [], n = 0; tiles = [];
    while (n < N) { if (!bag.length) bag = src.map(e => [rnd(), e]).sort((a, b) => a[0] - b[0]).map(e => e[1]); const e = bag.pop(), k = hs.indexOf(Math.min(...hs)), h = e[4] / A.cw * cw; cols[k].push([e, hs[k], h]); hs[k] += h + gap; n++; }
    n = 0; cols.forEach((c, k) => c.forEach(([[cat, idx, ax, ay, ah], y, h]) => { P.set([k * (cw + gap), y + h / 2, h, hs[k]], n * 4); Q.set([(ax + 1) / A.w, 1 - (ay + ah - 1) / A.h, (A.cw - 2) / A.w, (ah - 2) / A.h], n * 4); C.set([cat, n * .731 % 1, 0], n * 3); tiles.push({x:k * (cw + gap), y:y + h / 2, h, H:hs[k], cat, idx}); n++; })); };
  build(-1);
  const g = new T.InstancedBufferGeometry(), pl = new T.PlaneGeometry(1, 1, 6, 6); g.index = pl.index; g.setAttribute("position", pl.attributes.position); g.setAttribute("uv", pl.attributes.uv);
  const aP = new T.InstancedBufferAttribute(P, 4), aQ = new T.InstancedBufferAttribute(Q, 4); g.setAttribute("aP", aP); g.setAttribute("aQ", aQ); const aC = new T.InstancedBufferAttribute(C, 3); g.setAttribute("aC", aC); g.instanceCount = N;
  const W = NC * (cw + gap), u = {uTex:{value:tex}, uOff:{value:new T.Vector2()}, uRes:{value:new T.Vector2()}, uPtr:{value:new T.Vector3()}, uTime:{value:0}, uV:{value:new T.Vector2()}, uDpr:{value:dpr}};
  const m = new T.ShaderMaterial({uniforms:u, vertexShader:`attribute vec4 aP,aQ; attribute vec3 aC; uniform vec2 uOff,uRes,uV; uniform float uTime; varying vec2 vU,vS; varying vec4 vQ; varying vec3 vC; varying vec2 vP;
    void main(){ vec2 c=vec2(mod(aP.x+uOff.x+${(W / 2).toFixed(1)},${W.toFixed(1)})-${(W / 2).toFixed(1)},mod(aP.y+uOff.y+aP.w*.5,aP.w)-aP.w*.5); vec2 sz=vec2(${cw.toFixed(1)},aP.z)*(1.+aC.z*.07);
      vec2 p=c+position.xy*sz; vec2 q=p/uRes.y; float r=dot(q,q); p*=1.+r*.17; p+=vec2(sin(q.y*4.+uTime*.7),cos(q.x*3.+uTime*.6))*5.; p-=uV*r*42.;
      vU=uv; vS=sz; vQ=aQ; vC=aC; vP=p; gl_Position=vec4(p/(uRes*.5),-aC.z*.1,1.); }`,
    fragmentShader:`precision highp float; uniform sampler2D uTex; uniform vec3 uPtr; uniform float uTime,uDpr; varying vec2 vU,vS; varying vec4 vQ; varying vec3 vC; varying vec2 vP;
    const vec3 INK=vec3(.063,.078,.102); float L(vec2 u){ return dot(texture2D(uTex,vQ.xy+clamp(u,0.,1.)*vQ.zw).rgb,vec3(.3,.59,.11)); }
    void main(){ vec2 e=min(vU,1.-vU)*vS; float b=min(e.x,e.y); if(b<${small ? "2.4" : "3.6"}){ gl_FragColor=vec4(INK,1.); return; }
      vec2 px=1.5/vS; float c=L(vU), a=(L(vU+vec2(px.x,0.))+L(vU-vec2(px.x,0.))+L(vU+vec2(0.,px.y))+L(vU-vec2(0.,px.y)))*.25; vec2 k=26./vS; float m=(L(vU+k)+L(vU-k)+L(vU+vec2(k.x,-k.y))+L(vU+vec2(-k.x,k.y)))*.25;
      float t=.5+(a-.4)*1.35+(a-m)*.9; vec2 g=gl_FragCoord.xy; float D=${small ? "4.4" : "5.4"}*uDpr, s=(cos((g.x+g.y)*3.14159/D)+cos((g.x-g.y)*3.14159/D))*.25+.5; float i=t<.2?0.:(t>.78?1.:clamp((t-(.16+.62*s))*6.+.5,0.,1.)); if(c-a<-.03) i=0.;
      vec3 col=texture2D(uTex,vQ.xy+vU*vQ.zw).rgb, ink=mix(INK,vec3(1.),i); vec2 q=vP-uPtr.xy; float an=atan(q.y,q.x), r=uPtr.z*(1.+.09*sin(an*5.+uTime*2.)+.05*sin(an*9.-uTime*3.));
      float l=1.-smoothstep(r-2.,r,length(q)); float br=sin(uTime*.33+vC.y*6.283*3.), z=smoothstep(.0,.012,br*1.5-.62-length((vU-.5)*vec2(1.,vS.y/vS.x))*.9+.04*sin(vU.x*21.+uTime)); float on=max(max(l,z),vC.z);
      vec3 o=mix(ink,col,on); gl_FragColor=vec4(o,1.); }`});
  const scene = new T.Scene(), mesh = new T.Mesh(g, m); mesh.frustumCulled = false; scene.add(mesh); const cam = new T.Camera();
  let w = 1, h = 1; const size = () => { w = canvas.clientWidth; h = canvas.clientHeight; R.setSize(w, h, false); u.uRes.value.set(w, h); }; size(); new ResizeObserver(size).observe(canvas); R.setClearColor("#ffffff");
  const off = u.uOff.value, v = {x:0, y:0}, P2 = {x:0, y:0, on:0}; let drag = null, moved = 0, hov = -1, vis = false, t = 0, last = 0;
  const pick = (x, y) => { const X = x - w / 2, Y = h / 2 - y; let qx = X, qy = Y; for (let i = 0; i < 4; i++) { const r = (qx * qx + qy * qy) / h / h, k = 1 + r * .17; qx = X / k; qy = Y / k; }
    const mod = (a, b) => (a % b + b) % b; return tiles.findIndex(e => Math.abs(mod(e.x + off.x + W / 2, W) - W / 2 - qx) < cw / 2 && Math.abs(mod(e.y + off.y + e.H / 2, e.H) - e.H / 2 - qy) < e.h / 2); };
  const at = e => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
  canvas.addEventListener("pointerdown", e => { drag = at(e); moved = 0; if (e.pointerType === "mouse") canvas.setPointerCapture(e.pointerId); });
  canvas.addEventListener("pointermove", e => { const [x, y] = at(e); P2.x = x - w / 2; P2.y = h / 2 - y; P2.on = 1; if (drag) { const dx = x - drag[0], dy = y - drag[1]; moved += Math.abs(dx) + Math.abs(dy); off.x += dx; off.y -= e.pointerType === "mouse" ? dy : 0; v.x = dx; v.y = -dy; drag = [x, y]; } });
  const up = e => { if (drag && e.type === "pointerup" && moved < 8) { const i = pick(...at(e)); if (i >= 0) open(tiles[i].cat, tiles[i].idx); } drag = null; if (e.pointerType !== "mouse") P2.on = 0; };
  ["pointerup", "pointercancel"].forEach(k => canvas.addEventListener(k, up)); canvas.addEventListener("pointerleave", () => { P2.on = 0; });
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !vis) { vis = true; last = performance.now(); requestAnimationFrame(loop); } vis = e.isIntersecting; }).observe(canvas);
  function loop(now) { if (!vis) return; requestAnimationFrame(loop); if (document.querySelector("dialog[open]")) return; const dt = Math.min((now - last) / 1000, .1); last = now; t += dt;
    if (!drag) { v.x *= .95; v.y *= .95; off.x += v.x + dt * 26; off.y += v.y + dt * 15; } u.uTime.value = t; u.uV.value.lerp(new T.Vector2(v.x, v.y).multiplyScalar(.05), .2);
    const p = u.uPtr.value; if (P2.on) { p.x += (P2.x - p.x) * .2; p.y += (P2.y - p.y) * .2; } p.z += ((P2.on ? Math.min(w, h) * .19 : 0) - p.z) * .1;
    hov = P2.on && !drag ? pick(P2.x + w / 2, h / 2 - P2.y) : -1; for (let i = 0; i < N; i++) C[i * 3 + 2] += ((i === hov ? 1 : 0) - C[i * 3 + 2]) * .16; aC.needsUpdate = true; canvas.style.cursor = drag ? "grabbing" : hov >= 0 ? "pointer" : "grab"; R.render(scene, cam); }
  return {filter(c) { build(c); aP.needsUpdate = aQ.needsUpdate = aC.needsUpdate = true; v.x = 46; v.y = 14; }, pick, get tiles() { return tiles; }};
}
