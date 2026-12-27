/* الرحلة: عالم حبر ثلاثي الأبعاد، التمرير يطيّر الدرون من الجبال لبغداد */
import * as T from "three";
const W = 1800, L = 5400, V3 = T.Vector3;
const path = s => 150 * Math.sin(s * 9) + 70 * Math.sin(s * 21 + 1);          // مطابق لـ tools/terrain.py
const cl = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const sm = (a, b, x) => { const t = cl((x - a) / (b - a)); return t * t * (3 - 2 * t); };
const keys = (k, p) => { let i = 0; while (i < k.length - 2 && p > k[i + 1][0]) i++; const [a, u] = k[i], [b, v] = k[i + 1]; return u + (v - u) * sm(a, b, p); };
let seed = 7; const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647, rr = (a, b) => a + rnd() * (b - a);

/* ---- لغة الحبر المشتركة بين كل المجسّمات ---- */
const COMMON = `precision highp float;
uniform vec3 uLight; uniform vec3 uFront; uniform vec4 uPtr; uniform float uTime, uDot;
const vec3 INK=vec3(.063,.078,.102), PAPER=vec3(1.), FIRE=vec3(1.,.42,.1), SKY=vec3(.105,.694,.788), HAZE=vec3(1.,.89,.75);
float dots(){ vec2 p=gl_FragCoord.xy; float u=(p.x+p.y)*3.14159/uDot, v=(p.x-p.y)*3.14159/uDot; return (cos(u)+cos(v))*.25+.5; }
float inkTone(float t){ float d=clamp((t-(.16+.62*dots()))*6.+.5,0.,1.); return t<.2?0.:(t>.78?1.:d); }
/* مقدار اللون: موجة التصحيح + عدسة المؤشر (تعكس الحالة اللي جوّاها) */
vec2 colorAt(vec3 w){
  float d=distance(w.xz,uFront.xy), n=sin(w.x*.021+w.z*.013)*34.+sin(w.x*.061-w.z*.047+uTime)*13.+sin(w.y*.05)*16.;
  float e=uFront.z-d+n, f=smoothstep(0.,5.,e), edge=smoothstep(-34.,0.,e)*(1.-smoothstep(10.,60.,e))*step(1.,uFront.z); edge=step(dots()*.92+.04,edge);
  vec2 q=gl_FragCoord.xy-uPtr.xy; float a=atan(q.y,q.x), r=uPtr.z*(1.+.09*sin(a*5.+uTime*2.)+.06*sin(a*9.-uTime*3.1));
  float l=r>1.?1.-smoothstep(r-2.,r,length(q)):0.;
  return vec2(abs(f-l),edge*(1.-l)); }
vec3 cel(float t, vec3 b){ vec3 s=mix(b*.72,vec3(.36,.27,.6),.3); return t<.3?s:(t<.56?mix(s,b,.55):(t<.86?b:mix(b,vec3(1.,.97,.9),.55))); }
vec3 finish(float t, vec3 base, float fog, vec3 w){
  vec2 c=colorAt(w); vec3 i=mix(INK,PAPER,inkTone(mix(t,1.06,fog)));
  vec3 k=mix(cel(t,base),HAZE,fog*.94); return mix(mix(i,k,c.x),FIRE,c.y); }
`;
const U = { uLight:{value:new V3(.5, .6, .4)}, uFront:{value:new V3(0, 0, 0)}, uPtr:{value:new T.Vector4(0, 0, 0, 0)}, uTime:{value:0}, uDot:{value:6}, uFog:{value:new T.Vector2(420, 1500)} };
const FOG = `uniform vec2 uFog; float fogAt(vec3 w){ return smoothstep(uFog.x,uFog.y,distance(w,cameraPosition)); }`;

const mat = (def = {}, o = {}) => new T.ShaderMaterial({ defines:def, side:o.side ?? T.FrontSide, uniforms:{...U, uCol:{value:new T.Color(o.color ?? "#e8c48c").convertLinearToSRGB()}, uK:{value:o.k ?? 1}, ...o.u},
  vertexShader:`uniform float uTime, uK; varying vec3 vN, vW, vO, vS; varying vec3 vC;
  void main(){ vec3 p=position; mat4 m=modelMatrix; vC=vec3(1.);
  #ifdef USE_INSTANCING
    m=modelMatrix*instanceMatrix;
  #endif
  #ifdef USE_INSTANCING_COLOR
    vC=instanceColor;
  #endif
  vS=vec3(length(m[0].xyz),length(m[1].xyz),length(m[2].xyz)); vO=p; float ph=m[3].x*.37+m[3].z*.21;
  #ifdef BIRD
    float a=uTime*(.22+.1*sin(ph))+ph*3., R=26.+18.*sin(ph*2.); p*=vS.x; p.y+=abs(p.x)*sin(uTime*9.+ph*5.)*.75;
    vec3 rad=vec3(cos(a),0.,sin(a)), tan_=vec3(-sin(a),0.,cos(a)); vec3 w=m[3].xyz+rad*(R+p.x)+tan_*p.z+vec3(0.,p.y+sin(uTime*.7+ph)*5.,0.); vN=vec3(0.,1.,0.);
  #else
    vec3 w=(m*vec4(p,1.)).xyz; vN=normalize(mat3(m)*(normal/(vS*vS)));
  #endif
  #ifdef SWAY
    float k=max(p.y,0.); w.x+=sin(uTime*1.6+ph)*k*k*uK; w.z+=cos(uTime*1.2+ph)*k*k*uK*.6;
  #endif
  #ifdef FLAG
    w.y+=sin(p.x*5.-uTime*7.+ph)*p.x*vS.y*.22; w.z+=cos(p.x*4.-uTime*6.+ph)*p.x*vS.y*.3;
  #endif
  #ifdef PUFF
    w+=vN*sin(uTime*.9+p.x*4.+ph)*vS.x*.05;
  #endif
  #ifdef HULL
    float d=distance(w,cameraPosition); w+=vN*min(d*.0021+.12,1.7);
  #endif
  vW=w; gl_Position=projectionMatrix*viewMatrix*vec4(w,1.); }`,
  fragmentShader:COMMON + FOG + `uniform vec3 uCol; varying vec3 vN, vW, vO, vS, vC;
  void main(){ float f=fogAt(vW);
  #ifdef HULL
    vec2 c=colorAt(vW); gl_FragColor=vec4(mix(INK,mix(PAPER,HAZE,c.x),f*.96),1.); if(f>.97) discard; return;
  #endif
  vec3 n=normalize(vN); if(!gl_FrontFacing) n=-n; vec3 b=uCol*vC; float t=.34+.62*dot(n,uLight);
  #ifdef PUFF
    t=.62+.5*dot(n,uLight); f*=.35; b=vec3(1.,.985,.96);
  #endif
  #ifdef FLAT
    t=FLAT;
  #endif
  #ifdef WIN
    if(abs(n.y)<.5){ vec2 q=abs(n.x)>.5?vec2(vO.z*vS.z,(vO.y+.5)*vS.y):vec2(vO.x*vS.x,(vO.y+.5)*vS.y); vec2 g=q/vec2(5.2,6.4), c=fract(g), id=floor(g);
      float h=fract(sin(dot(id,vec2(12.9,78.2))+floor(vS.y*9.))*43758.5), w=step(.26,c.x)*step(c.x,.74)*step(.3,c.y)*step(c.y,.76)*step(.22,h)*step(5.,q.y);
      float near=1.-smoothstep(260.,700.,distance(vW,cameraPosition)); if(w>.5&&near>.02){ t=mix(t,.08,near); if(h>.8) b=mix(b,vec3(1.,.8,.3)*2.2,near); }
      if(c.y<.07) t-=.2*near; }
  #endif
  #ifdef SPOT
    gl_FragColor=vec4(mix(cel(t,b),HAZE,f*.5),1.); return;
  #endif
  gl_FragColor=vec4(finish(t,b,f,vW),1.); }` });

const merge = parts => { const P = [], N = []; parts.forEach(([g, m]) => { g = g.index ? g.toNonIndexed() : g.clone(); if (m) g.applyMatrix4(m); P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); });
  const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setAttribute("normal", new T.Float32BufferAttribute(N, 3)); return g; };
const M = (x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) => new T.Matrix4().compose(new V3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)), new V3(sx, sy, sz));

export async function start({canvas, works, lens, small, onFrame}) {
  const base = new URL("../assets/", import.meta.url);
  const load = u => new Promise((ok, no) => new T.TextureLoader().load(new URL(u, base).href, ok, null, no));
  const [buf, relief, ...shots] = await Promise.all([fetch(new URL("world/height.bin", base)).then(r => r.arrayBuffer()), load("world/relief.webp"), ...works.map(w => load(`color/${w.k}.webp`)), load(`color/${lens}.webp`)]);
  const HX = 257, HZ = 769, H = Float32Array.from(new Uint16Array(buf), v => v / 60 - 20);
  const hAt = (x, z) => { const u = cl((x / W + .5) * (HX - 1), 0, HX - 1.001), v = cl(-z / L * (HZ - 1), 0, HZ - 1.001), i = u | 0, j = v | 0, a = u - i, b = v - j, k = j * HX + i;
    return (H[k] * (1 - a) + H[k + 1] * a) * (1 - b) + (H[k + HX] * (1 - a) + H[k + HX + 1] * a) * b; };
  const at = (s, off = 0) => { const x = path(s) + off, z = -s * L; return new V3(x, hAt(x, z), z); };

  const R = new T.WebGLRenderer({canvas, antialias:true, powerPreference:"high-performance"});
  R.outputColorSpace = T.LinearSRGBColorSpace;
  let dpr = Math.min(devicePixelRatio, small ? 1.4 : 1.6);
  const scene = new T.Scene(), cam = new T.PerspectiveCamera(58, 1, 1, 9000), box = new T.BoxGeometry(), moving = [];
  const add = (g, m) => { const o = new T.Mesh(g, m); o.frustumCulled = false; scene.add(o); return o; };
  const inst = (g, m, list, hull = true) => { const mk = mm => { const o = new T.InstancedMesh(g, mm, list.length); list.forEach((e, i) => { o.setMatrixAt(i, e.m || e); if (e.c) o.setColorAt(i, new T.Color(e.c).convertLinearToSRGB()); }); o.frustumCulled = false; scene.add(o); return o; };
    const a = mk(m), r = [a]; if (hull) { const d = {...m.defines, HULL:1}; delete d.WIN; const h = mat(d, {side:T.BackSide, k:m.uniforms.uK.value}); r.push(mk(h)); } return r; };
  const solid = (g, color, m, def) => { const a = add(g, mat(def, {color, side:T.DoubleSide})), b = add(g, mat({...def, HULL:1}, {side:T.BackSide})); if (m) [a, b].forEach(o => o.applyMatrix4(m)); return [a, b]; };

  /* ---- السماء والشمس ---- */
  const sky = add(new T.SphereGeometry(7000, 32, 20), new T.ShaderMaterial({uniforms:U, side:T.BackSide, depthWrite:false,
    vertexShader:`varying vec3 vD; void main(){ vD=position; gl_Position=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); }`,
    fragmentShader:COMMON + `varying vec3 vD; void main(){ vec3 d=normalize(vD); vec2 c=colorAt(cameraPosition+d*1500.); float h=max(d.y,0.);
      vec3 l=normalize(uLight), rt=normalize(cross(l,vec3(0.,1.,0.))), up=cross(rt,l); vec2 q=vec2(dot(d,rt),dot(d,up)); float r=length(q)+step(dot(d,l),0.)*9., a=atan(q.y,q.x);
      float ray=smoothstep(.0,.05,sin(a*14.+uTime*.12)+.25*sin(a*5.-uTime*.2))*smoothstep(1.5,.12,r)*step(.105,r);
      float t=1.08-h*.95-.12*sin(d.x*5.+d.y*9.+uTime*.03); t=mix(t,1.2,ray*.55); vec3 i=mix(INK,PAPER,inkTone(t));
      vec3 k=mix(HAZE,SKY,smoothstep(.0,.34,h)); k=mix(k,vec3(.03,.42,.6),smoothstep(.34,.9,h)); k=mix(k,vec3(1.,.95,.8),ray*.34);
      float sun=1.-smoothstep(.088,.0895,r), rim=1.-smoothstep(.1,.1015,r); i=mix(mix(i,INK,rim),PAPER,sun); k=mix(mix(k,vec3(1.,.93,.7),rim),FIRE,sun);
      gl_FragColor=vec4(mix(mix(i,k,c.x),FIRE,c.y),1.); }`}));
  sky.renderOrder = -1;

  /* ---- الأرض ---- */
  { relief.minFilter = T.LinearMipmapLinearFilter; relief.anisotropy = small ? 2 : 8; relief.flipY = false; relief.needsUpdate = true;
    const st = small ? 2 : 1, nx = (HX - 1) / st, nz = (HZ - 1) / st, pos = new Float32Array((nx + 1) * (nz + 1) * 3), idx = [];
    for (let j = 0, n = 0; j <= nz; j++) for (let i = 0; i <= nx; i++) { pos[n++] = (i / nx - .5) * W; pos[n++] = H[j * st * HX + i * st]; pos[n++] = -j / nz * L; }
    for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) { const a = j * (nx + 1) + i, b = a + 1, c = a + nx + 1, d = c + 1; idx.push(a, b, c, b, d, c); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.BufferAttribute(pos, 3)); g.setIndex(idx);
    const m = new T.ShaderMaterial({uniforms:{...U, uRel:{value:relief}}, side:T.DoubleSide, vertexShader:`varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader:COMMON + FOG + `uniform sampler2D uRel; varying vec3 vW; void main(){ vec3 r=texture2D(uRel,vec2(vW.x/${W}.+.5,-vW.z/${L}.)).rgb; vec2 g=(r.rg*255.-128.)/52.;
        if(abs(vW.x)>899.||vW.z<-5399.) { g=vec2(0.); if(vW.z<-5399.&&abs(vW.x-(150.*sin(-vW.z/5400.*9.)+70.*sin(-vW.z/5400.*21.+1.)))<51.) discard; } float hi=vW.y, rk=smoothstep(14.,70.,hi)*step(-5399.,vW.z);
        if(rk>0.){ vec2 q=vec2(vW.x*.8+vW.y*.55,vW.z*.8-vW.y*.4); vec2 a=abs(fract(q/vec2(760.,900.))*2.-1.), b=abs(fract(q.yx/vec2(270.,310.)+.37)*2.-1.);
          g+=rk*((texture2D(uRel,vec2(.05+a.x*.9,.03+a.y*.3)).rg*255.-128.)/52.*.62+(texture2D(uRel,vec2(.08+b.x*.84,.06+b.y*.26)).gr*255.-128.)/52.*.5); }
        vec3 n=normalize(vec3(-g.x,1.,g.y)); float f=fogAt(vW), steep=1.-n.y; vec3 v=normalize(cameraPosition-vW);
        float snow=smoothstep(150.,300.,hi+40.*sin(vW.x*.03)*sin(vW.z*.027))*(1.-smoothstep(.3,.52,steep)), wet=1.-smoothstep(3.,17.,hi);
        float t=.2+.86*max(dot(n,uLight),0.)+.16*max(dot(n,normalize(vec3(-uLight.x,.35,-uLight.z))),0.)-steep*.2+snow*.34+wet*.12; t=mix(t,.0,(1.-smoothstep(.0,.16,dot(n,v)))*(1.-f)*step(20.,hi));
        float grass=smoothstep(.45,.6,sin(vW.x*.11+sin(vW.z*.07)*2.)*sin(vW.z*.13)*.5+.5)*(1.-smoothstep(12.,60.,hi))*(1.-smoothstep(200.,620.,distance(vW,cameraPosition))); t-=grass*.13;
        vec3 b=mix(vec3(.93,.74,.47),vec3(.8,.5,.31),smoothstep(.12,.45,steep)); b=mix(b,vec3(.45,.65,.33),max(wet*.75,grass*.55)); b=mix(b,vec3(.97,.98,1.),snow);
        float bank=smoothstep(.8,1.6,hi)*(1.-smoothstep(1.6,2.6,hi)); t=mix(t,0.,bank*(1.-f)); gl_FragColor=vec4(finish(t,b,f,vW),1.); }`});
    add(g, m); [[0, -L - 2000, 9000, 4000], [-W / 2 - 1500, -L / 2, 3000, L + 200], [W / 2 + 1500, -L / 2, 3000, L + 200]].forEach(([x, z, w, l]) => { const p = new T.PlaneGeometry(w, l); p.rotateX(-Math.PI / 2); p.translate(x, 3.4, z); add(p, m); }); }

  /* ---- النهر ---- */
  { const n = 400, P = [], ix = []; for (let i = 0; i <= n; i++) { const s = i / n * 1.36; for (const o of [-110, 110]) P.push(path(s) + o, .4, -s * L); if (i < n) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); } }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.setIndex(ix);
    add(g, new T.ShaderMaterial({uniforms:U, side:T.DoubleSide, vertexShader:`varying vec3 vW; void main(){ vW=position; gl_Position=projectionMatrix*viewMatrix*vec4(position,1.); }`,
      fragmentShader:COMMON + FOG + `varying vec3 vW; float w(vec2 p,float k){ return sin(p.y*k+sin(p.x*k*.31+uTime*.7)*2.1+uTime*1.3)*sin(p.x*k*.17-uTime*.5+sin(p.y*k*.23)*1.7); }
      void main(){ float s=-vW.z/${L}., x=vW.x-(150.*sin(s*9.)+70.*sin(s*21.+1.)), f=fogAt(vW), d=distance(vW,cameraPosition); vec2 p=vec2(x,vW.z);
        float a=max(w(p,.55)*(1.-smoothstep(120.,420.,d)),max(w(p+7.,.24),w(p*.6+31.,.14)*.96)), lw=.86-.1*smoothstep(60.,600.,d); float line=smoothstep(lw,lw+.03,a);
        vec3 V=normalize(vW-cameraPosition); float gl=pow(max(dot(normalize(V.xz),normalize(uLight.xz)),0.),26.)*step(.25,w(p*vec2(.5,1.),.9)+.5*w(p,.4));
        vec2 c=colorAt(vW); float t=mix(.92-.3*step(.3,w(p*.5,.1)),0.,line*(1.-f)); t=max(t,gl); vec3 i=mix(INK,PAPER,inkTone(mix(t,1.06,f)));
        vec3 k=mix(SKY,vec3(.03,.5,.62),step(.2,w(p*.5,.12))); k=mix(k,vec3(.86,.98,1.),line); k=mix(k,vec3(1.,.8,.5),gl*.9); k=mix(k,HAZE,f*.94); gl_FragColor=vec4(mix(mix(i,k,c.x),FIRE,c.y),1.); }`})); }

  /* ---- بغداد ---- */
  const LM = [[.6, 175, 110], [.735, 165, 85], [.8, -175, 130], [.615, -125, 70], [.71, -125, 70], [.835, 135, 75]];
  const free = (s, o) => !LM.some(([a, b, r]) => Math.hypot((s - a) * L, o - b) < r);
  { const C = ["#efd3a0", "#e6bd84", "#f6e7c8", "#d99a63", "#efc9a8", "#c9d8cf", "#e9b48e"], B = [], tank = [], dens = small ? .55 : 1;
    for (let s = .645; s < 1.2; s += 40 / L) for (const d of [-1, 1]) for (let r = 0; r < 15; r++) { if (r % 4 === 3 || rnd() > dens * .93) continue; const o = d * (88 + r * 43 + rr(-6, 6)); if (!free(s, o)) continue;
      const p = at(s + rr(-6, 6) / L, o); if (s > .99) p.y = 3; if (Math.abs(p.x) > 890) continue; const h = 10 + rnd() ** 3 * 44 + (rnd() > .975 ? 75 : 0) - (r < 2 ? 4 : 0), w = rr(22, 35), l = rr(22, 34);
      B.push({m:M(p.x, p.y + h / 2 - 1, p.z, w, h, l), c:C[rnd() * C.length | 0]});
      if (rnd() > .45) tank.push(M(p.x + rr(-7, 7), p.y + h + 1.2, p.z + rr(-7, 7), rr(4, 8), rr(3, 6), rr(4, 8))); }
    inst(box, mat({WIN:1}, {color:"#fff"}), B); inst(box, mat({}, {color:"#f3efe6"}), tank, !small); }
  /* نخيل */
  { const leaf = i => { const g = new T.PlaneGeometry(1.5, 9, 1, 4), p = g.attributes.position; for (let k = 0; k < p.count; k++) { const y = (p.getY(k) + 4.5) / 9; p.setXYZ(k, p.getX(k) * (1.15 - y) * (y < .05 ? .4 : 1.3), 3.4 * Math.sin(y * 2.3) - y * y * 3.2, y * 7.6); } g.computeVertexNormals(); return [g, new T.Matrix4().makeRotationY(i / 9 * 6.283 + (i % 2) * .2).setPosition(0, 17 - (i % 2), 0)]; };
    const trunk = [new T.CylinderGeometry(.55, .95, 17, 6), M(0, 8.5, 0)], list = []; let n = small ? 270 : 680;
    while (n--) { const s = rr(.47, 1.12), hw = 50, o = (rnd() > .5 ? 1 : -1) * (rnd() > .35 ? rr(hw + 8, hw + 32) : rr(80, 520)); if (Math.abs(s - .7) < .004 || Math.abs(s - .82) < .004) continue; const p = at(s, o); if (s > .99) p.y = 3.4; if (p.y < 1.5 || p.y > 60) continue; const k = rr(.8, 1.5); list.push(M(p.x, p.y - .5, p.z, k, k * rr(.9, 1.25), k, 0, rr(0, 6))); }
    const fr = Array.from({length:9}, (_, i) => leaf(i)), crown = merge(fr), tr = merge([trunk]);
    inst(tr, mat({SWAY:1}, {color:"#b07a4a", k:.0035}), list); inst(crown, mat({SWAY:1}, {color:"#3f9b57", side:T.DoubleSide, k:.0035}), list, false); }
  /* الملوية */
  { const P = [], th = 6.283 * 5.4, pit = 17, N = 260, rad = a => 40 * (1 - Math.min(a, th) / th * .8), pt = (a, r, y) => [Math.cos(a) * r, y, Math.sin(a) * r], q = (a, b, c, d) => P.push(...a, ...b, ...c, ...b, ...d, ...c);
    for (let i = 0; i < N; i++) { const a = i / N * th, b = (i + 1) / N * th, y0 = a / 6.283 * pit, y1 = b / 6.283 * pit;
      q(pt(a, rad(a), y0 - pit), pt(b, rad(b), y1 - pit), pt(a, rad(a), y0), pt(b, rad(b), y1)); q(pt(a, rad(a), y0), pt(b, rad(b), y1), pt(a, rad(a + 6.283) * .98, y0), pt(b, rad(b + 6.283) * .98, y1)); }
    const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); const top = th / 6.283 * pit;
    const all = merge([[g], [new T.CylinderGeometry(8.4, 9.2, 13, 20), M(0, top + 4, 0)], [box, M(0, 1, 0, 104, 8, 104)]]), p = at(.6, 175); solid(all, "#dba465", M(p.x, p.y + 3, p.z, 1)); }
  /* نصب الشهيد: نصفين قبة متباعدين */
  { const pr = [[0, 0], [44, 0], [45, 8], [46, 22], [43, 40], [34, 58], [20, 74], [7, 88], [0, 100]].map(a => new T.Vector2(...a)), c = new T.SplineCurve(pr).getPoints(40); c.forEach(v => v.x = Math.max(v.x, 0)); const half = new T.LatheGeometry(c, 28, 0, Math.PI), p = at(.8, -175);
    solid(merge([[half, M(4, 6, 21)], [half, M(-4, 6, -21, 1, 1, 1, 0, Math.PI)]]), "#19a9c4", M(p.x, p.y, p.z, 1.05, 1.05, 1.05, 0, .5)); solid(new T.CylinderGeometry(88, 92, 7, 48), "#f4ead6", M(p.x, p.y + 1, p.z)); }
  /* جامع: قبة ومنارتين */
  { const on = (r, h) => new T.LatheGeometry(new T.SplineCurve([[r * .92, 0], [r * 1.08, h * .28], [r * .86, h * .6], [r * .3, h * .88], [.01, h]].map(a => new T.Vector2(...a))).getPoints(18), 24), p = at(.735, 165), m = M(p.x, p.y, p.z, 1.15);
    solid(merge([[box, M(0, 13, 0, 78, 26, 60)], [box, M(-40, 17, 0, 7, 34, 26)], ...[-22, 22].flatMap(z => [[new T.CylinderGeometry(3.6, 4.6, 82, 14), M(-36, 41, z * 1.25)], [new T.CylinderGeometry(6.2, 4, 5, 14), M(-36, 62, z * 1.25)], [new T.CylinderGeometry(6, 3.8, 5, 14), M(-36, 80, z * 1.25)]])]), "#f3dcae", m);
    solid(merge([[new T.CylinderGeometry(19, 20, 10, 24), M(4, 30, 0)], [on(20, 34), M(4, 34, 0)], ...[-22, 22].map(z => [on(4.6, 14), M(-36, 82, z * 1.25)])]), "#f0a02c", m); }
  /* جسور + سيارات */
  const BR = [.7, .82, .9]; const cars = [];
  { const parts = []; BR.forEach(s => { const x = path(s), z = -s * L; parts.push([box, M(x, 17, z, 250, 3, 17)], [box, M(x, 19.6, z - 8.2, 250, 2.2, .8)], [box, M(x, 19.6, z + 8.2, 250, 2.2, .8)]); for (let i = -4; i <= 4; i++) parts.push([box, M(x + i * 27, 7, z, 4, 19, 13)]);
      for (let i = 0; i < (small ? 8 : 15); i++) cars.push({x, z, o:rnd() * 250, v:rr(9, 17) * (i % 2 ? 1 : -1)}); }); solid(merge(parts), "#eadcc3"); }
  /* موكب استقبال المنتخب: سيارات وأعلام على الكورنيش */
  const parade = Array.from({length:small ? 50 : 130}, (_, i) => ({s:rr(.765, .885), o:66 + (i % 3) * 5.4, v:rr(3, 5) / L}));
  const carG = merge([[box, M(0, 1.3, 0, 3, 1.7, 7)], [box, M(0, 2.7, -.3, 2.6, 1.5, 3.8)]]), CC = ["#fff", "#ff6b1a", "#1bb1c9", "#f4d35e", "#d94a3a", "#dfe6ea"], carL = [...cars, ...parade].map((_, i) => ({m:M(0, -99, 0), c:CC[i % 6]}));
  const carI = inst(carG, mat({}, {color:"#fff"}), carL);
  const flagG = new T.PlaneGeometry(1, 1, 6, 1); flagG.translate(.5, 0, 0); const flags = inst(flagG, mat({FLAG:1}, {color:"#fff", side:T.DoubleSide}), parade.filter((_, i) => i % 3 === 0).map((_, i) => ({m:M(0, -99, 0), c:["#d94a3a", "#fff", "#23262d"][i % 3]})), false);
  /* قوارب */
  const hull = (() => { const g = new T.CylinderGeometry(2.6, 1.5, 2, 4, 1), p = g.attributes.position; for (let i = 0; i < p.count; i++) p.setZ(i, p.getZ(i) * 3.4 + 0); g.computeVertexNormals(); return merge([[g, M(0, 1, 0)], [box, M(0, 2.7, -1.4, 2, 1.5, 3.2)]]); })();
  const boats = Array.from({length:small ? 9 : 20}, (_, i) => ({s:rr(.42, .98), o:rr(-1, 1), v:rr(3, 7) / L * (i % 2 ? 1 : -1), k:rr(1, 1.7)})), boatI = inst(hull, mat({}, {color:"#fff"}), boats.map((_, i) => ({m:M(0, -99, 0), c:["#ff6b1a", "#f6e7c8", "#c96f3b"][i % 3]})));
  /* نواعير */
  { const rim = r => [new T.TorusGeometry(r, .7, 5, 40)], wheel = [rim(24), rim(19), rim(8)]; for (let i = 0; i < 16; i++) { const a = i / 16 * Math.PI; if (i < 8) wheel.push([box, M(0, 0, 0, 48, .9, 1.2, 0, 0, i / 8 * Math.PI)]); wheel.push([box, M(Math.cos(a * 2) * 24.5, Math.sin(a * 2) * 24.5, 0, 4.4, 2.2, 6, 0, 0, a * 2)]); }
    const wg = merge(wheel); [[.515, 1, 1], [.522, 1, .8], [.555, -1, 1.05]].forEach(([s, d, k]) => { const hw = 16 + 34 * sm(.3, .66, s), p = at(s, d * (hw - 4)), ms = solid(wg, "#a9713f"); ms.forEach(o => { o.position.set(p.x, 21 * k, p.z); o.scale.setScalar(k); }); moving.push(t => ms.forEach(o => { o.rotation.y = Math.PI / 2; o.rotation.z = t * .35 * d; }));
      solid(merge([[box, M(0, 9, 0, 8, 26, 9)], [box, M(d * 26, 7, 0, 46, 5, 9)], ...[12, 26, 40].map(o => [box, M(d * o, 0, 0, 5, 14, 9)])]), "#d9a76c", M(p.x + d * 9, p.y > 0 ? 3 : 2, p.z, k)); }); }
  /* مخيّم بالجبل: خيم ونار ودخان */
  { const tg = new T.ConeGeometry(7.5, 8.5, 4), t = [], c = at(.262, -34); for (const [x, z] of [[0, 0], [-17, 9], [-13, -15]]) { const y = hAt(c.x + x, c.z + z); t.push({m:M(c.x + x, y + 3.6, c.z + z, 1, 1, 1.35, 0, .8 + x * .1), c:x ? "#ffb36b" : "#ff6b1a"}); } inst(tg, mat({SPOT:1}, {color:"#fff"}), t);
    const fx = c.x + 11, fz = c.z + 3, fy = hAt(fx, fz), fire = solid(new T.ConeGeometry(1.6, 5, 7), "#ff6b1a", M(fx, fy + 2, fz), {SWAY:1, SPOT:1}); const N = 9, sm_ = inst(new T.IcosahedronGeometry(1, 2), mat({PUFF:1}), Array.from({length:N}, () => M(0, -99, 0)));
    moving.push(t => { fire.forEach(o => o.scale.y = 1 + .25 * Math.sin(t * 13)); for (let i = 0; i < N; i++) { const a = (t * .09 + i / N) % 1, r = 1.2 + a * 6 * (1 - a * .6), m = M(fx + Math.sin(a * 5 + i) * 3 + a * 14, fy + 5 + a * 58, fz, a > .93 ? r * (1 - a) / .07 : r); sm_.forEach(o => o.setMatrixAt(i, m)); } sm_.forEach(o => o.instanceMatrix.needsUpdate = true); }); }
  /* غيوم */
  { const g = [], grp = []; for (let i = 0; i < (small ? 15 : 26); i++) { const s = rr(.03, 1.02), o = (rnd() > .5 ? 1 : -1) * rr(170, 820), y = s < .5 ? rr(290, 560) : rr(230, 430), k = rr(.7, 1.6); for (let j = 0; j < 8; j++) { const a = j / 8 - .5; g.push(M(0, -9999, 0)); grp.push({x:path(cl(s)) + o + a * 150 * k, y:y + Math.cos(a * 3) * 16 * k + rr(-5, 8), z:-s * L + rr(-16, 16) * k, r:(30 - Math.abs(a) * 34 + rr(0, 9)) * k, v:3 + (i % 5)}); } }
    const c = inst(new T.IcosahedronGeometry(1, small ? 2 : 3), mat({PUFF:1}), g); const m4 = new T.Matrix4(); let f = 0;
    moving.push(t => { if (f++ % 2) return; grp.forEach((e, i) => { m4.makeScale(e.r, e.r * .74, e.r).setPosition(((e.x + t * e.v + 1200) % 2400 + 2400) % 2400 - 1200, e.y, e.z); c.forEach(o => o.setMatrixAt(i, m4)); }); c.forEach(o => o.instanceMatrix.needsUpdate = true); }); }
  /* طيور */
  { const g = new T.BufferGeometry(); g.setAttribute("position", new T.Float32BufferAttribute([0,0,-1, 3.4,0,.5, 0,0,1, 0,0,1, -3.4,0,.5, 0,0,-1], 3)); g.setAttribute("normal", new T.Float32BufferAttribute(Array(18).fill(0), 3)); const l = [];
    for (const [s, y, n, o] of [[.07, 270, 16, 10], [.17, 120, 14, -40], [.3, 130, 16, 30], [.42, 80, 20, 10], [.54, 62, 22, -10], [.66, 120, 22, 60], [.78, 130, 24, -40], [.89, 140, 26, 30]]) for (let i = 0; i < n / (small ? 2 : 1); i++) l.push(M(path(s) + o + rr(-50, 50), y + rr(-16, 26), -s * L + rr(-50, 50), rr(.7, 1.25)));
    inst(g, mat({BIRD:1, FLAT:".02"}, {color:"#1a2a3a", side:T.DoubleSide}), l, false); }

  /* ---- شاشات الأعمال ---- */
  const VERT = `varying vec2 vU; varying vec3 vW; void main(){ vU=uv; vec4 w=modelMatrix*vec4(position,1.); vW=w.xyz; gl_Position=projectionMatrix*viewMatrix*w; }`;
  const INKTEX = `uniform sampler2D uMap; float lum(vec2 u){ return dot(texture2D(uMap,u).rgb,vec3(.3,.59,.11)); }
    float inkOf(vec2 u){ float c=lum(u), s=.0016, a=(lum(u+vec2(s,0.))+lum(u-vec2(s,0.))+lum(u+vec2(0.,s*1.7))+lum(u-vec2(0.,s*1.7)))*.25, k=.05, b=(lum(u+vec2(k))+lum(u-vec2(k))+lum(u+vec2(k,-k))+lum(u+vec2(-k,k)))*.25;
      float t=.5+(a-.42)*1.35+(a-b)*.9; return (c-a)<-.035?0.:inkTone(t); }`;
  const tex = (img, k) => { const v = document.createElement("video"); Object.assign(v, {muted:true, loop:true, playsInline:true, preload:"none", src:new URL(`loops/${k}.mp4`, base).href}); let vt; return {img, v, get t() { if (v.readyState < 3) return img; return vt ||= new T.VideoTexture(v); }}; };
  const POS = [[.205, 98, 62], [.345, -98, 66], [.615, -125, 92], [.71, -125, 98], [.835, 135, 104]], screens = works.map((w, i) => {
    const tall = canvas.clientWidth < canvas.clientHeight, [s, o0, u0] = POS[i], o = o0 * (tall ? .56 : 1), up = u0 + (tall ? 4 : 0), p = at(s, o), g = new T.PlaneGeometry(136, 76), a = g.attributes.position; for (let k = 0; k < 4; k++) a.setXY(k, a.getX(k) + (a.getY(k) > 0 ? 9 : -9), a.getY(k) + (a.getX(k) > 0 ? 7 : -4)); const src = tex(shots[i], w.k);
    const m = add(g, new T.ShaderMaterial({uniforms:{...U, uMap:{value:src.img}, uLive:{value:0}}, side:T.DoubleSide, vertexShader:VERT, fragmentShader:COMMON + INKTEX + `uniform float uLive; varying vec2 vU; varying vec3 vW;
      void main(){ vec2 e=min(vU,1.-vU)*vec2(136.,76.); float b=min(e.x,e.y); if(b<3.2){ gl_FragColor=vec4(b<1.1||b>2.3?INK:PAPER,1.); return; } vec2 q=(vU-.5)*vec2(1.79,1.);
        float k=uLive*1.5+.05*sin(atan(q.y,q.x)*7.+uTime*2.)-length(q), c=smoothstep(0.,.012,k); vec3 r=texture2D(uMap,vU).rgb; gl_FragColor=vec4(mix(mix(INK,PAPER,inkOf(vU)),r,c),1.); }`}));
    m.position.set(p.x, p.y + up, p.z); if (tall) m.scale.setScalar(.6); const back = new V3(path(s - .06), p.y + up - 6, -(s - .06) * L); m.lookAt(back); m.userData.i = i;
    const y0 = m.position.y; moving.push(t => m.position.y = y0 + Math.sin(t * .8 + i) * 2.4);
    for (const dx of [-44, 44]) { const q = new V3(dx, -30, -2).multiplyScalar(m.scale.x).applyQuaternion(m.quaternion).add(m.position), y = Math.max(hAt(q.x, q.z), 0) - 4; solid(new T.CylinderGeometry(1.1, 1.5, q.y - y, 7), "#e9dcc4", M(q.x, (q.y + y) / 2, q.z)); }
    return {s, m, src, k:tall ? .045 : 0}; });
  /* العدسة: نهاية الرحلة عين جوّه عدسة كاميرا */
  const LS = .998, LC = new V3(path(LS), 150, -LS * L), eye = tex(shots[works.length], lens);
  const eyeM = add(new T.CircleGeometry(63, 64), new T.ShaderMaterial({uniforms:{...U, uMap:{value:eye.img}, uOpen:{value:0}}, vertexShader:VERT, fragmentShader:COMMON + INKTEX + `uniform float uOpen; varying vec2 vU; varying vec3 vW;
    void main(){ vec2 q=vU*2.-1.; float a=atan(q.y,q.x)+uTime*.15+uOpen*1.6, sg=6.28318/7., h=cos(mod(a,sg)-sg*.5)*length(q), o=mix(.03,1.12,uOpen); vec2 u=vec2(.5,.56)+q*vec2(.27,.44);
      vec3 r=mix(mix(INK,PAPER,inkOf(u)),texture2D(uMap,u).rgb,colorAt(vW).x); float bl=mod(a,sg)/sg; vec3 blade=mix(vec3(.09,.12,.16),vec3(.3,.36,.42),smoothstep(.0,.9,bl)); if(bl<.02||abs(h-o)<.012) blade=INK; vec3 g=h<o?r:blade;
      g=mix(g,vec3(1.),.5*step(abs(q.x+q.y*.5+.75),.05)*step(length(q),.93)); gl_FragColor=vec4(g,1.); }`}));
  eyeM.position.copy(LC); const rings = [[67, 4, "#5b6876"], [77, 3.4, "#ff6b1a"], [89, 7.5, "#4a5563"]].map(([r, w, c], i) => { const nub = []; const K = [72, 12, 96][i]; for (let k = 0; k < K; k++) { const a = k / K * 6.283, e = i === 1 ? 5 : 1.9; nub.push([box, M(Math.cos(a) * (r + w), Math.sin(a) * (r + w), 0, 1.6, e, i === 1 ? 3 : w * 2.6, 0, 0, a)]); } const o = solid(merge([[new T.TorusGeometry(r, w, 10, 72)], ...nub]), c, null, i === 1 ? {FLAT:".7"} : {}); o.forEach(e => e.position.copy(LC).add(new V3(0, 0, 4 + i * 5))); moving.push(t => o.forEach(e => e.rotation.z = t * .2 * (i % 2 ? -1 : 1))); return o; });

  /* الدرون نفسه (ينشاف بالقطعات) */
  const drone = new T.Group(); { const b = merge([[box, M(0, 0, 0, 2.4, 1, 4)], [box, M(0, -.9, -1.6, 1, 1, 1)], [box, M(0, .1, 0, 9, .4, .5, 0, .7, 0)], [box, M(0, .1, 0, 9, .4, .5, 0, -.7, 0)]]); solid(b, "#ff6b1a", null, {SPOT:1}).forEach(o => drone.add(o)); const pr = []; for (const x of [-3.4, 3.4]) for (const z of [-2.9, 2.9]) { const o = solid(box, "#fff"); o.forEach(e => { e.position.set(x, .7, z); e.scale.set(5, .15, .5); drone.add(e); }); pr.push(...o); } moving.push(t => pr.forEach(o => o.rotation.y = t * 31)); drone.scale.setScalar(1.9); scene.add(drone); }
  /* خطوط السرعة */
  const spd = add(new T.PlaneGeometry(2, 2), new T.ShaderMaterial({transparent:true, depthTest:false, depthWrite:false, uniforms:{uV:{value:0}, uTime:U.uTime, uA:{value:1}}, vertexShader:`varying vec2 q; void main(){ q=position.xy; gl_Position=vec4(position.xy,0.,1.); }`,
    fragmentShader:`precision highp float; varying vec2 q; uniform float uV,uTime,uA; void main(){ vec2 p=q*vec2(uA,1.); float a=atan(p.y,p.x)/6.28318*150., i=floor(a), h=fract(sin(i*91.7+floor(uTime*14.)*7.3)*43758.5), r=length(p), w=abs(fract(a)-.5);
      float s=step(1.-uV*.42,h)*smoothstep(.62+h*.3,1.5,r)*step(w,.42*smoothstep(.5,1.6,r)); gl_FragColor=vec4(.063,.078,.102,s>.12?1.:0.); }`})); spd.renderOrder = 9;

  /* ---- الكاميرا ---- */
  const ALT = [[0, 345], [.05, 285], [.12, 140], [.2, 84], [.3, 80], [.38, 82], [.5, 46], [.54, 36], [.6, 78], [.68, 112], [.8, 118], [.9, 128], [1, 150]];
  const S = p => .012 + p * .984, eyeP = new V3(), look = new V3(), tmp = new V3(), ptr = {x:0, y:0, sx:0, sy:0, px:-1, py:-1, r:0, on:0};
  const place = (p, out) => { const s = S(p), x = path(s); out.set(x, 0, -s * L); out.y = Math.max(keys(ALT, p), hAt(x, out.z) + 14); return out; };
  let cw = 1, ch = 1; const size = () => { cw = canvas.clientWidth; ch = canvas.clientHeight; R.setPixelRatio(dpr); R.setSize(cw, ch, false); cam.aspect = cw / ch; spd.material.uniforms.uA.value = cam.aspect; U.uDot.value = (small ? 4.6 : 5.6) * dpr; };
  size(); let dirty = false; addEventListener("resize", () => dirty = true);
  let cur = 0, prev = 0, vel = 0, shot = 0, t0 = performance.now(), t = 0, slow = 0, acc = 0;
  const CUT = [.385, .505], api = {target:0, active:true, get p() { return cur; }, get vel() { return vel; }, path, jump(p) { cur = prev = api.target = p; }, cut:null,
    pointer(x, y, on) { ptr.px = x; ptr.py = y; ptr.on = on; ptr.x = x / cw * 2 - 1; ptr.y = y / ch * 2 - 1; },
    pick(x, y) { const rc = new T.Raycaster(); rc.setFromCamera(new T.Vector2(x / cw * 2 - 1, 1 - y / ch * 2), cam); const h = rc.intersectObjects(screens.map(s => s.m))[0]; return h && h.distance < 420 ? h.object.userData.i : rc.intersectObject(eyeM)[0]?.distance < 480 ? works.length : -1; } };
  const frame = now => { requestAnimationFrame(frame); const dt = Math.min((now - t0) / 1000, .1); t0 = now; if (!api.active) return; t += dt;
    cur += (api.target - cur) * (1 - Math.exp(-dt * 3.6)); vel += ((cur - prev) / Math.max(dt, .001) - vel) * .15; prev = cur;
    const p = cl(cur + Math.sin(t * .22) * .0016 * (1 - sm(.93, .97, cur))), s = S(p), end = sm(.86, .96, p);
    place(p, eyeP); const drift = 1 - sm(.93, .99, p); eyeP.x += Math.sin(t * .43) * 3.2 * drift; eyeP.y += Math.sin(t * .61) * 2.2 * drift; place(cl(p + .055), look); look.y -= 16 + 26 * (1 - sm(0, .1, p)); look.lerp(LC, end);
    if (p > .99) look.z -= 200;
    let fov = (cam.aspect < 1 ? 74 : 58) + cl(Math.abs(vel) * 90, 0, 16), roll = cl((path(cl(s + .03)) - 2 * path(s) + path(cl(s - .03))) * -.006, -.28, .28) * (1 - end), k = 0;
    if (p > CUT[0] && p < CUT[1]) { k = 1 + ((p - CUT[0]) / (CUT[1] - CUT[0]) * 7 | 0); drone.position.copy(eyeP); drone.position.y -= 6; drone.lookAt(look.x, eyeP.y - 8, look.z); drone.rotateZ(Math.sin(t) * .15); const D = drone.position;
      if (k === 1) { eyeP.set(D.x + 5, D.y + 74, D.z + 24); look.copy(D); roll = .5; } else if (k === 2) { eyeP.set(D.x - 9, D.y + 2, D.z - 24); look.copy(D); fov = 50; } else if (k === 3) { eyeP.y = 6; look.y = 26; fov += 16; roll = 0; } else if (k === 4) { eyeP.set(D.x + 30, D.y - 9, D.z + 6); look.copy(D); fov = 44; roll = -.2; } else if (k === 5) { eyeP.y += 20; look.set(path(s - .05), eyeP.y - 30, -(s - .05) * L); roll = 0; } else if (k === 6) { eyeP.set(D.x + Math.cos(t * .5) * 24, D.y + 7, D.z + Math.sin(t * .5) * 24); look.copy(D); fov = 56; } }
    drone.visible = k > 0 && k !== 3 && k !== 5; if (k !== shot) { if (cur > .3 && cur < .6) api.cut?.(k); shot = k; }
    eyeP.y = Math.max(eyeP.y, hAt(eyeP.x, eyeP.z) + 5, 5);
    ptr.sx += (ptr.x - ptr.sx) * .05; ptr.sy += (ptr.y - ptr.sy) * .05; cam.position.copy(eyeP); cam.up.set(0, 1, 0); cam.lookAt(look); if (!k) { cam.rotateY(-ptr.sx * .16 * drift); cam.rotateX(-ptr.sy * .09 * drift); } cam.rotateZ(roll - ptr.sx * .05 * drift); cam.fov = fov; cam.updateProjectionMatrix();
    /* الإضاءة: الشمس تدور بفصلها */
    const li = sm(.215, .37, p), az = -2.15 + li * 6.283 + sm(.6, .95, p) * .8, el = .66 - .4 * Math.sin(li * Math.PI) - .2 * sm(.62, .9, p); U.uLight.value.set(Math.cos(az) * Math.cos(el), Math.sin(el), Math.sin(az) * Math.cos(el));
    /* التصحيح: موجة لون تنطلق من بغداد */
    const fr = sm(.515, .65, p); U.uFront.value.set(path(.66), -.66 * L, fr * fr * 4700 + (fr > .999 ? 1e5 : 0)); U.uTime.value = t;
    const rad = ptr.on ? Math.min(cw, ch) * (small ? .2 : .16) : 0; ptr.r += (rad - ptr.r) * .12; U.uPtr.value.x += (ptr.px * dpr - U.uPtr.value.x) * .22; U.uPtr.value.y += ((ch - ptr.py) * dpr - U.uPtr.value.y) * .22; U.uPtr.value.z = ptr.r * dpr;
    spd.material.uniforms.uV.value = cl((Math.abs(vel) - .03) * 11); spd.visible = Math.abs(vel) > .03;
    screens.forEach(e => { const d = s - e.s, near = d > -.11 && d < .012, u = e.m.material.uniforms; e.m.visible = d > -.32 && d < .03; if (near && e.src.v.paused) e.src.v.play().catch(() => {}); if (!near && !e.src.v.paused) e.src.v.pause(); u.uMap.value = e.src.t; u.uLive.value = sm(-.075 - e.k, -.03 - e.k, d); });
    const ev = p > .8; eyeM.visible = ev; rings.flat().forEach(o => o.visible = ev); if (ev && eye.v.paused) eye.v.play().catch(() => {}); if (!ev && !eye.v.paused) eye.v.pause(); eyeM.material.uniforms.uMap.value = eye.t; eyeM.material.uniforms.uOpen.value = sm(.87, .945, p);
    moving.forEach(f => f(t)); let n = 0; const setAll = (I, i, m) => I.forEach(o => o.setMatrixAt(i, m));
    if (p > .5) { cars.forEach(c => { const x = ((c.o + t * c.v) % 250 + 250) % 250 - 125; setAll(carI, n++, M(c.x + x, 18.4, c.z + (c.v > 0 ? 3.6 : -3.6), 1, 1, 1, 0, Math.PI / 2, 0)); });
      let g = 0; parade.forEach((c, i) => { c.s += c.v * dt; if (c.s > .885) c.s = .765; const x = path(c.s) + c.o, z = -c.s * L, y = Math.max(hAt(x, z), 3) + .3, a = Math.atan2(path(c.s + .002) - path(c.s), .002 * L); setAll(carI, n++, M(x, y, z, 1, 1, 1, 0, -a, 0)); if (i % 3 === 0) setAll(flags, g++, M(x, y + 8, z, 6.5, 4, 1)); }); [...carI, ...flags].forEach(o => o.instanceMatrix.needsUpdate = true); }
    if (p > .33) { boats.forEach((b, i) => { b.s += b.v * dt; if (b.s > .985) b.s = .42; if (b.s < .42) b.s = .985; const hw = 16 + 34 * sm(.3, .66, b.s), a = Math.atan2(path(b.s + .002) - path(b.s), .002 * L); setAll(boatI, i, M(path(b.s) + b.o * hw * .55, .2 + Math.sin(t * 1.6 + i) * .4, -b.s * L, b.k, b.k, b.k, Math.sin(t * 1.3 + i) * .04, -a, Math.sin(t + i) * .07)); }); boatI.forEach(o => o.instanceMatrix.needsUpdate = true); }
    if (dirty) { size(); dirty = false; } R.render(scene, cam); onFrame(cur, t, vel);
    /* إذا الجهاز تعبان نخفّف الدقة */
    acc += dt; slow++; if (acc > 2) { const fps = slow / acc; if (fps < 38 && dpr > .8) { dpr = Math.max(.8, dpr * .82); dirty = true; } acc = slow = 0; } };
  api.info = R.info; R.compile(scene, cam); requestAnimationFrame(frame); return api;
}
