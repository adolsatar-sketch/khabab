/* ============ KHBAB.studio — interactions (v4) ============ */
if(location.search.includes('cap')||location.hash.includes('cap'))document.documentElement.classList.add('cap');
const IMG = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=900&q=68`;

/* ---- brand partners: real client logos (white silhouettes), doubled for marquee ---- */
/* من assets/logos/norm — نسخ موحّدة الحجم يولّدها normalize-logos.js */
const LOGOS=[];
for(let i=1;i<=27;i++){ if(i===14) continue; /* l14 = screenshot, skip */
  LOGOS.push('assets/logos/norm/l'+String(i).padStart(2,'0')+'.png'); }
document.getElementById("ltrack").innerHTML =
  [...LOGOS,...LOGOS].map(s=>`<img src="${s}" alt="Client logo" loading="lazy">`).join("");

/* ---- featured work (7 titles; covers = placeholders → swap from Drive) ---- */
const DRIVE = id => `https://drive.google.com/file/d/${id}/view`;
const FEAT = [
  {t:"رحلة شمال العراق",       cover:"assets/work/shamal.jpg",   vid:"assets/work/shamal.mp4",   link:DRIVE("1Ed0s58Gc98kBK7VKGqzfd-KTDCP66IdH")},
  {t:"الواقع",                 cover:"assets/work/waqi.jpg",     vid:"assets/work/waqi.mp4",     link:DRIVE("1HJh3r2hvcWz9BzXf6rOrYMXq6Cl1uBiN")},
  {t:"بغداد",                  cover:"assets/work/baghdad.jpg",  vid:"assets/work/baghdad.mp4",  link:DRIVE("1XZ7_HiKI6tnJ9Q8GJLBoIG3Q2Uu3tU3K")},
  {t:"غيوم بغداد",             cover:"assets/work/ghyoum.jpg",   vid:"assets/work/ghyoum.mp4",   link:DRIVE("1qXX7MjtSX1dk-OhaX1EfaIZOZELfbO0n")},
  {t:"استقبال المنتخب العراقي", cover:"assets/work/istiqbal.jpg", vid:"assets/work/istiqbal.mp4", link:DRIVE("1Ya2dzvs3jKfDlgi8tCI_0DMOcdVhTxRh")},
  {t:"TIME",                   cover:"assets/work/time.png",     vid:"assets/work/time.mp4",     link:DRIVE("1x8h6bmyJHgkhFt-KwH4x8J5S9vW4Qq4F")}
];
document.getElementById("featScroll").innerHTML = FEAT.map((f,n)=>`
  <button class="fcard" data-feat="${n}">
    <img src="${f.cover}" alt="${f.t}" loading="lazy">
    <video src="${f.vid}" loop playsinline preload="none"></video>
    <div class="meta"><div class="t" dir="auto">${f.t}</div></div></button>`).join("");

/* hover-to-play preview (with sound; falls back to muted if the browser blocks autoplay) */
document.querySelectorAll('#featScroll .fcard').forEach(card=>{
  const v=card.querySelector('video');
  card.addEventListener('mouseenter',()=>{
    document.querySelectorAll('#featScroll .fcard.playing').forEach(o=>{o.classList.remove('playing');const ov=o.querySelector('video');ov.pause();});
    card.classList.add('playing'); v.muted=false; v.volume=1;
    v.play().catch(()=>{ v.muted=true; v.play().catch(()=>{}); });
  });
  card.addEventListener('mouseleave',()=>{ card.classList.remove('playing'); v.pause(); v.currentTime=0; });
});

/* الضغط يفتح الفيديو الكامل داخل الموقع — بدون الذهاب للدرايف */
document.getElementById("featScroll").addEventListener("click", e => {
  const card = e.target.closest(".fcard");
  if (!card) return;
  const f = FEAT[+card.dataset.feat];
  card.classList.remove("playing");
  const pv = card.querySelector("video"); pv.pause(); pv.currentTime = 0;
  openLocalVideo(f.vid, f.t, f.cover);
});

/* ---- industries bento: 6 categories (universities + aerial + documentaries removed), balanced layout ---- */
const CATS = [
  {en:"Doctors",ar:"دكاترة",d:"Clinics, doctors & medical brand films with a clean, trustworthy look.",cls:"b-lg",img:"1516035069371-29a1b244cc32"},
  {en:"Restaurants",ar:"مطاعم",d:"Appetizing food & venue films that make brands crave-worthy.",cls:"b-wide",img:"1441986300917-64674bd600d8"},
  {en:"Construction",ar:"بناء",d:"Sites, projects & engineering progress captured with scale.",cls:"",img:"1504307651254-35680f356dfd"},
  {en:"Pharma & Products",ar:"صيدليات",d:"Crisp product & pharmacy promos built for shelves and screens.",cls:"",img:"1526304640581-d334cdbbf45e"},
  {en:"Photos",ar:"صور",d:"Stills from the field — landscapes, streets, craftsmen & people.",cls:"b-wide",img:"1492691527719-9d1e07e534b4"},
  {en:"Personal",ar:"أعمال شخصية",d:"Passion projects & experimental cinematic work.",cls:"b-wide",img:"1533928298208-27ff66555d8d"}
];

/* تبويبات داخل قسم Photos — التصنيفات في pexels-data.js */
const PHOTO_GROUPS = [
  {key:"nature",   en:"Nature",          ar:"طبيعة"},
  {key:"personal", en:"Streets & People", ar:"شوارع وناس"}
];
document.getElementById("bento").innerHTML = CATS.map((c,i)=>`
  <div class="btile ${c.cls}" data-cat="${i}">
  <img class="cv cv-a on" src="${IMG(c.img)}" alt="${c.en}" loading="lazy">
  <img class="cv cv-b" alt="" loading="lazy">
  <div class="lab"><h3>${c.en} <span class="ar">${c.ar}</span></h3><p>${c.d}</p></div>
  <div class="count"></div></div>`).join("");

/* ---- معارض الأقسام: محتوى كل قسم من مجلده على Google Drive ----
   البيانات في drive-data.js — قسم بلا مجلد يبقى على صورته ولا يفتح معرض. */
/* personal-vid وليس personal — مجلد personal محجوز لصور Pexels */
const SLUG = {"Doctors":"doctors","Restaurants":"restaurants","Construction":"construction",
              "Pharma & Products":"pharma","Personal":"personal-vid"};
const DTHUMB = id => `https://drive.google.com/thumbnail?id=${id}&sz=w1000`;
const DPLAY  = id => `https://drive.google.com/file/d/${id}/preview`;
const LOCAL  = (cat,id,ext) => `assets/cats/${SLUG[cat]}/${id}.${ext}`;  // غلاف + معاينة (build-previews.js)
const FULL   = (cat,id)     => `assets/full/${SLUG[cat]}/${id}.mp4`;     // الفيديو الكامل (build-full-videos.js)
const media = {};   // index القسم -> مصفوفة العناصر

/* صور Pexels (من pexels-data.js) — كلها تحت قسم Photos، موزّعة على تبويبات */
const photosIn = group => (typeof PEXELS_PHOTOS === "undefined" ? [] : PEXELS_PHOTOS)
  .filter(([, g]) => g === group)
  .map(([id, , w, h]) => ({kind:"photo", group, id, w, h, src:`assets/cats/${group}/p${id}.jpg`}));
const allPhotos = () => PHOTO_GROUPS.flatMap(g => photosIn(g.key));

CATS.forEach((c, i) => {
  const vids = ((typeof DRIVE_MEDIA !== "undefined" && DRIVE_MEDIA[c.en]) || [])
    .map(([t, id]) => ({kind:"video", t, id, cat:c.en, src:LOCAL(c.en, id, "jpg")}));
  const list = vids.length ? vids : (c.en === "Photos" ? allPhotos() : []);
  if (!list.length) return;
  media[i] = list;

  const tile = document.querySelector(`.btile[data-cat="${i}"]`);
  const a = tile.querySelector(".cv-a"), b = tile.querySelector(".cv-b");
  const placeholder = a.src;
  /* الغلاف: الملف المحلي ← مصغّرة الدرايف (للفيديو) ← الصورة المؤقتة */
  const fallback = img => img.addEventListener("error", function onErr(){
    const item = list[+img.dataset.n || 0];
    const next = item.kind === "video" && !img.src.startsWith("http") ? DTHUMB(item.id) : placeholder;
    img.src = next;
    if (next !== placeholder) img.addEventListener("error", onErr, {once:true});
  }, {once:true});
  fallback(a); a.dataset.n = 0; a.src = list[0].src;

  tile.querySelector(".count").textContent =
    `${list.length} ${list[0].kind === "video" ? "videos" : "photos"}`;
  tile.classList.add("has-gallery");
  if (list.length > 1) rotateCover(tile, list, a, b, fallback, i);
});

/* تبديل غلاف القسم تلقائياً بتلاشٍ — يتوقف وقت فتح المعرض أو خفاء التبويب */
function rotateCover(tile, list, a, b, fallback, i){
  let n = 0, front = a, back = b;
  const step = () => {
    if (document.hidden || !lb.hidden) return;                  // ما نبدّل والمعرض مفتوح
    n = (n + 1) % list.length;
    back.dataset.n = n; fallback(back); back.src = list[n].src;
    const swap = () => {
      front.classList.remove("on"); back.classList.add("on");
      [front, back] = [back, front];
    };
    back.complete && back.naturalWidth ? swap() : back.addEventListener("load", swap, {once:true});
  };
  setTimeout(() => setInterval(step, 5200), 900 + i * 800);     // تفاوت البداية بين الأقسام
}

/* ---- lightbox: شبكة المعرض ثم عارض مكبّر ---- */
const lb = document.getElementById("lb"), lbGrid = document.getElementById("lbGrid"),
      lbTitle = document.getElementById("lbTitle"), lbView = document.getElementById("lbView"),
      lbTabs = document.getElementById("lbTabs");
let curItems = [];

let curCat = 0, curGroup = null;   // curGroup = تبويب الصور الفعّال (null = الكل)

const openGallery = (i, group) => {
  curCat = i; curGroup = group === undefined ? null : group;
  const isPhoto = media[i][0].kind === "photo";
  const items = isPhoto && curGroup ? media[i].filter(m => m.group === curGroup) : media[i];

  lbTitle.innerHTML = `${CATS[i].en} <span class="ar">${CATS[i].ar}</span>`;
  lbTabs.hidden = !isPhoto;
  if (isPhoto) lbTabs.innerHTML = [{key:null, en:"All", ar:"الكل"}, ...PHOTO_GROUPS]
    .map(g => `<button class="lbtab${g.key === curGroup ? " on" : ""}" data-g="${g.key ?? ""}">
      ${g.en} <span class="ar">${g.ar}</span>
      <b>${g.key ? media[i].filter(m => m.group === g.key).length : media[i].length}</b></button>`).join("");

  const tiles = items.map((m,n)=> m.kind === "video" ? `
    <button class="lbi" data-i="${i}" data-n="${n}">
      <img src="${m.src}" alt="" loading="lazy"
           onerror="this.onerror=null;this.src='${DTHUMB(m.id)}'">
      <video src="${LOCAL(m.cat,m.id,"mp4")}" muted loop playsinline preload="none"></video>
      <svg class="ic pv"><use href="#i-play"/></svg>
    </button>` : `
    <button class="lbi is-photo" data-i="${i}" data-n="${n}">
      <img src="${m.src}" alt="" loading="lazy" width="${m.w}" height="${m.h}">
    </button>`).join("");
  curItems = items;
  lbGrid.innerHTML = isPhoto ? `<div class="masonry">${tiles}</div>` : tiles;
  lbGrid.classList.toggle("photos", isPhoto);
  lbGrid.scrollTop = 0;
  lbView.hidden = true; lbGrid.hidden = false;
  lb.hidden = false; document.body.style.overflow = "hidden";
  hoverPreview();
};

/* المرور بالماوس يشغّل مقطع المعاينة الصامت — مثل قسم Featured Work */
const hoverPreview = () => lbGrid.querySelectorAll(".lbi:not(.is-photo)").forEach(card => {
  const v = card.querySelector("video");
  card.addEventListener("mouseenter", () => {
    lbGrid.querySelectorAll(".lbi.playing").forEach(o => {
      if (o === card) return;
      o.classList.remove("playing"); o.querySelector("video").pause();
    });
    card.classList.add("playing");
    v.play().catch(() => card.classList.remove("playing"));   // لو المعاينة مو موجودة
  });
  card.addEventListener("mouseleave", () => {
    card.classList.remove("playing"); v.pause(); v.currentTime = 0;
  });
});

const openItem = (i,n) => {
  const m = curItems[n];
  if (m.kind === "video") {
    /* الفيديو الكامل بصوته من ملفات الموقع؛ ولو ما تولّد بعد نرجع لمشغّل الدرايف المدمج */
    lbView.innerHTML = `<video src="${FULL(m.cat,m.id)}" poster="${m.src}" controls playsinline></video>`;
    const v = lbView.querySelector("video");
    v.addEventListener("error", () => {
      lbView.innerHTML = `<iframe src="${DPLAY(m.id)}" allow="autoplay; fullscreen" allowfullscreen title="${m.t}"></iframe>`;
    }, {once:true});
    playNow(v);
  } else {
    lbView.innerHTML = `<img src="${m.src}" alt="">`;
  }
  lbGrid.hidden = true; lbView.hidden = false;
};

/* تشغيل الفيديو داخل ضغطة المستخدم — خاصية autoplay وحدها يمنعها المتصفح
   لمّا يكون فيه صوت، فنستدعي play() صريحاً ونرجع لكتم الصوت لو رفض. */
const playNow = v => {
  v.muted = false; v.volume = 1;
  v.play().catch(() => { v.muted = true; v.play().catch(() => {}); });
};

/* عارض فيديو محلي بمشغّل المتصفح — بصوت وبدون أي علامة درايف */
const openLocalVideo = (src, title, poster) => {
  lbTitle.innerHTML = `<span dir="auto">${title}</span>`;
  lbTabs.hidden = true; lbGrid.hidden = true;
  lbView.innerHTML = `<video src="${src}" ${poster?`poster="${poster}"`:""} controls playsinline></video>`;
  lbView.hidden = false; lb.hidden = false; document.body.style.overflow = "hidden";
  playNow(lbView.querySelector("video"));
};

const closeLb = () => {
  lb.hidden = true; lbView.innerHTML = ""; document.body.style.overflow = "";
};

document.getElementById("bento").addEventListener("click", e => {
  const tile = e.target.closest(".btile.has-gallery");
  if (tile) openGallery(+tile.dataset.cat);
});
lbGrid.addEventListener("click", e => {
  const b = e.target.closest(".lbi");
  if (b) openItem(+b.dataset.i, +b.dataset.n);
});
lbTabs.addEventListener("click", e => {
  const t = e.target.closest(".lbtab");
  if (t) openGallery(curCat, t.dataset.g || null);
});
document.getElementById("lbClose").addEventListener("click", () =>
  lbView.hidden ? closeLb() : (lbView.innerHTML="", lbView.hidden=true, lbGrid.hidden=false));
lb.addEventListener("click", e => { if (e.target === lb) closeLb(); });
addEventListener("keydown", e => { if (e.key === "Escape" && !lb.hidden) closeLb(); });

/* ---- skill marquee (his real capabilities) ---- */
const SKILLS=["Drone","Camera","Lighting","Post-Production","Editing","Color Grading","Events","Reels","Podcast","TVC","Mini-TVC","Design"];
document.getElementById("marq").innerHTML = [...SKILLS,...SKILLS].map(s=>`<span>${s}</span>`).join("");

/* ---- showreel: معاينة بالماوس + الضغط يفتح الفيديو الكامل بالعارض ---- */
const reelBox = document.getElementById("reelBox");
if (reelBox && typeof SHOWREEL_ID !== "undefined" && SHOWREEL_ID) {
  const rv = reelBox.querySelector("video");
  reelBox.addEventListener("mouseenter", () => {
    reelBox.classList.add("playing");
    rv.muted = false; rv.volume = 1;                       /* المعاينة فيها موسيقى */
    rv.play().catch(() => {                                /* المتصفح يمنع الصوت قبل أي تفاعل */
      rv.muted = true;
      rv.play().catch(() => reelBox.classList.remove("playing"));
    });
  });
  reelBox.addEventListener("mouseleave", () => {
    reelBox.classList.remove("playing"); rv.pause(); rv.currentTime = 0;
  });
  reelBox.addEventListener("click", () => {
    lbTitle.innerHTML = 'Showreel <span class="ar">الشوريل</span>';
    lbTabs.hidden = true; lbGrid.hidden = true;
    lbView.innerHTML = `<iframe src="${DPLAY(SHOWREEL_ID)}" allow="autoplay; fullscreen" allowfullscreen title="Showreel"></iframe>`;
    lbView.hidden = false; lb.hidden = false; document.body.style.overflow = "hidden";
  });
}

/* ---- الإيميل والرقم: ننسخهما فوراً مع تأكيد مرئي ----
   `mailto:` و `tel:` يعتمدان على تطبيق مربوط بالجهاز — على الكمبيوتر
   عادة ما يصير شي والضغطة تروح فاضية. النسخ يشتغل بكل مكان. */
const toast = msg => {
  let t = document.getElementById("toast");
  if (!t) { t = document.createElement("div"); t.id = "toast"; document.body.appendChild(t); }
  t.textContent = msg;
  t.classList.add("on");
  clearTimeout(toast._h);
  toast._h = setTimeout(() => t.classList.remove("on"), 2200);
};

document.querySelectorAll("[data-copy]").forEach(a => {
  a.addEventListener("click", e => {
    const val = a.dataset.copy;
    if (navigator.clipboard) {
      e.preventDefault();                       // نمنع ضغطة فاضية
      navigator.clipboard.writeText(val)
        .then(() => toast(`تم النسخ: ${val}`))
        .catch(() => { location.href = a.href; });   // لو منع المتصفح النسخ
    }
    /* بلا clipboard (متصفح قديم) نخلي mailto/tel يشتغل طبيعي */
  });
});

/* nav + reveal */
const nav=document.getElementById("nav");
addEventListener("scroll",()=>nav.classList.toggle("scrolled",scrollY>40),{passive:true});
const io=new IntersectionObserver(en=>en.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target);}}),{threshold:.1});
document.querySelectorAll(".reveal").forEach(el=>io.observe(el));
const burger=document.getElementById("burger");
if(burger)burger.addEventListener("click",()=>document.getElementById("industries").scrollIntoView());
