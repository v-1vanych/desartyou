import { initScene } from './scene.js';
const { gsap, ScrollTrigger, Lenis, I18N } = window;
gsap.registerPlugin(ScrollTrigger);
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const fine = matchMedia('(hover:hover)').matches;

/* ---------- мова ---------- */
let lang = 'ua';
try { lang = localStorage.getItem('lf_lang') || 'ua'; } catch (e) {}
function applyLang(l) {
  lang = I18N[l] ? l : 'ua'; const d = I18N[lang];
  document.documentElement.lang = lang === 'ua' ? 'uk' : 'ru';
  $$('[data-i18n]').forEach(el => { const k = el.dataset.i18n; if (d[k]) el.textContent = d[k]; });
  $$('[data-i18n-lines]').forEach(el => { el.innerHTML = d[el.dataset.i18nLines].split('|').map(s => `<span class="ln"><span>${s}</span></span>`).join(''); });
  $$('.split').forEach(el => { el.innerHTML = el.textContent.split(' ').map(w => `<span class="w">${w}</span>`).join(' '); });
  $$('.pr').forEach((p, i) => { $('h4', p).textContent = d.p[i]; });
  $$('.lang button').forEach(b => b.classList.toggle('on', b.dataset.lang === lang));
  try { localStorage.setItem('lf_lang', lang); } catch (e) {}
}
$$('.lang button').forEach(b => b.onclick = () => { applyLang(b.dataset.lang); textAnims(); ScrollTrigger.refresh(); });

/* ---------- проєкти ---------- */
const imgs = Array.from({ length: 9 }, (_, i) => `assets/site/cover_${i + 1}.jpg`);
const dates = ['10.2026', '04.2026', '07.2025', '07.2025', '08.2024', '06.2024', '05.2024', '12.2023', '12.2023'];
// пара фото на кожен проєкт: обкладинка + друге фото цього ж проєкту (з'являється при наведенні)
const second = ['assets/site/hover_1.jpg', 'assets/site/h210_7-1.jpg', 'assets/site/hover_3.jpg', 'assets/site/hover_4.jpg', 'assets/site/k180_Living_room_1.jpg',
  'assets/site/hover_6.jpg', 'assets/site/hover_7.jpg', 'assets/site/hover_8.jpg', 'assets/site/hover_9.jpg'];
const slugs = ['cafe-bar-asian', 'house-210', 'fachwerk-house-180', 'apartment-60', 'apartment-180', 'apartment-70-a', 'house-155', 'apartment-70-b', 'apartment-74'];
$('#grid').innerHTML = imgs.map((src, i) => `<a class="pr" data-i="${i}" href="projects/${slugs[i]}.html" data-stub="1"><div class="pi"><div class="ph" data-img="${src}"></div><div class="ph pi2" data-img="${second[i]}"></div></div><small>${dates[i]}</small><h4></h4></a>`).join('');

/* ---------- прелоадер: реальне завантаження фото ---------- */
const all = [...new Set([...imgs, ...$$('[data-img]').map(e => e.dataset.img), 'assets/site/h210_9-1.jpg'])];
const loaded = {}; let done = 0;
const setP = p => { $('#plNum').textContent = p; $('#plBar').style.width = p + '%'; };
await Promise.all(all.map(src => new Promise(res => {
  const im = new Image(); im.onload = () => { loaded[src] = im; fin(); }; im.onerror = fin; im.src = src;
  function fin() { setP(Math.round(++done / (all.length + 1) * 100)); res(); }
})));
await document.fonts.ready; setP(100);
$$('[data-img]').forEach(el => { if (loaded[el.dataset.img]) el.style.backgroundImage = `url(${el.dataset.img})`; });
applyLang(lang);

/* ---------- Lenis ---------- */
const lenis = new Lenis({ lerp: .085, smoothWheel: true });
lenis.on('scroll', ScrollTrigger.update);
gsap.ticker.add(t => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);

/* ---------- 3D ---------- */
let scene = null;
try { scene = initScene($('#gl')); } catch (e) { console.warn('WebGL off', e); }
ScrollTrigger.create({ trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true, onRefresh: () => scene && scene.setVisible(scrollY < innerHeight * 1.1),
  onUpdate: s => scene && scene.setProgress(s.progress) });
// 3D видно, поки перший екран хоч трохи на екрані (у т.ч. на самому верху сторінки)
lenis.on('scroll', ({ scroll }) => scene && scene.setVisible(scroll < innerHeight * 1.1));
gsap.to('#gl', { opacity: 0, scrollTrigger: { trigger: '.manifest', start: 'top 80%', end: 'top 10%', scrub: true } });

/* ---------- старт ---------- */
gsap.timeline()
  .to('#preloader', { clipPath: 'inset(0 0 100% 0)', duration: 1, ease: 'expo.inOut', delay: .2 })
  .add(() => { $('#preloader').remove(); document.body.classList.remove('is-loading'); })
  .add(textAnims, '-=.3');

/* ---------- текстові анімації ---------- */
let textST = [];
function textAnims() {
  textST.forEach(s => s.kill()); textST = [];
  $$('.lines').forEach(el => {
    const sp = $$('.ln>span', el); gsap.set(sp, { yPercent: 110 });
    textST.push(ScrollTrigger.create({ trigger: el, start: 'top 85%', once: true, onEnter: () => gsap.to(sp, { yPercent: 0, duration: 1.1, ease: 'expo.out', stagger: .12 }) }));
  });
  $$('.blur-in').forEach(el => textST.push(ScrollTrigger.create({ trigger: el, start: 'top 90%', once: true,
    onEnter: () => gsap.to(el, { filter: 'blur(0px)', opacity: 1, duration: 1.4, ease: 'power2.out', delay: .3 }) })));
  const words = $$('.split .w');
  const tw = gsap.to(words, { opacity: 1, filter: 'blur(0px)', stagger: .05, ease: 'none',
    scrollTrigger: { trigger: '.manifest', start: 'top 70%', end: 'bottom 60%', scrub: true } });
  textST.push(tw.scrollTrigger);
}

/* ---------- відео, синхронізоване зі скролом (кадри з фото на canvas) ---------- */
const fc = $('#filmCanvas'), fx = fc.getContext('2d');
const filmSrc = ['assets/site/k180_Living_room_1.jpg', 'assets/site/k180_Living_room_2.jpg', 'assets/site/k180_Master-bedroom_2.jpg', 'assets/site/k180_Master-bedroom_3.jpg'].map(s => loaded[s]).filter(Boolean);
const caps = $$('.cap');
function drawFilm(p) {
  const w = fc.width = fc.clientWidth * Math.min(devicePixelRatio, 2), h = fc.height = fc.clientHeight * Math.min(devicePixelRatio, 2);
  fx.fillStyle = '#14110f'; fx.fillRect(0, 0, w, h);
  if (!filmSrc.length) return;
  const seg = p * (filmSrc.length - 1), i = Math.min(Math.floor(seg), filmSrc.length - 2 < 0 ? 0 : filmSrc.length - 2), f = seg - i;
  const draw = (im, alpha, local) => { if (!im) return; const s = Math.max(w / im.width, h / im.height) * (1.05 + local * .25);
    fx.globalAlpha = alpha; fx.drawImage(im, (w - im.width * s) / 2 - local * 40, (h - im.height * s) / 2, im.width * s, im.height * s); };
  draw(filmSrc[i], 1, f); if (filmSrc[i + 1]) draw(filmSrc[i + 1], gsap.utils.clamp(0, 1, (f - .6) / .4), f - 1 + 1);
  fx.globalAlpha = 1;
}
const film = { p: 0 };
gsap.to(film, { p: 1, ease: 'none', onUpdate: () => drawFilm(film.p),
  scrollTrigger: { trigger: '#film', start: 'top top', end: 'bottom bottom', scrub: .5,
    onUpdate: s => { $('.film-progress i').style.transform = `scaleX(${s.progress})`;
      caps.forEach((c, k) => { const d = Math.abs(s.progress * caps.length - k - .5); c.style.opacity = Math.max(0, 1 - d * 1.6); c.style.transform = `translateY(${(s.progress * caps.length - k - .5) * -60}px)`; }); } } });
drawFilm(0); addEventListener('resize', () => drawFilm(film.p));
const fv = $('#filmVideo');
fv.addEventListener('loadeddata', () => { fv.classList.add('ok'); fv.pause(); });
let vTarget = 0; gsap.ticker.add(() => { if (fv.readyState >= 2 && fv.duration) { const t = vTarget * (fv.duration - .05); if (Math.abs(fv.currentTime - t) > .02 && !fv.seeking) fv.currentTime = t; } });
ScrollTrigger.create({ trigger: '#film', start: 'top top', end: 'bottom bottom', onUpdate: s => vTarget = s.progress });

/* ---------- напрями: відкриття фото через clip-path ---------- */
$$('.dir').forEach(d => {
  gsap.to($('.dir-img', d), { clipPath: 'inset(0% 0% 0% 0%)', ease: 'none', scrollTrigger: { trigger: d, start: 'top 85%', end: 'center 55%', scrub: true } });
  gsap.fromTo($('.dir-img', d), { backgroundPosition: '50% 30%' }, { backgroundPosition: '50% 70%', ease: 'none', scrollTrigger: { trigger: d, start: 'top bottom', end: 'bottom top', scrub: true } });
});

/* ---------- горизонтальна прокрутка ---------- */
const track = $('.h-track');
const hDist = () => Math.max(0, track.offsetLeft + track.scrollWidth - innerWidth);
gsap.to(track, { x: () => -hDist(), ease: 'none',
  scrollTrigger: { trigger: '.services', pin: '.h-pin', start: 'top top', end: () => '+=' + Math.max(innerHeight * .6, hDist() * 1.2), scrub: 1, invalidateOnRefresh: true,
    onUpdate: st => { const b = $('.h-progress i'); if (b) b.style.transform = `scaleX(${st.progress})`; } } });

/* ---------- параллакс шарів + маска заголовка ---------- */
[['.l1', -40], ['.l2', 30], ['.l3', -80]].forEach(([s, y]) => gsap.fromTo(s, { yPercent: -y }, { yPercent: y, ease: 'none',
  scrollTrigger: { trigger: '.depth', start: 'top bottom', end: 'bottom top', scrub: true } }));
gsap.to('.mask-reveal', { maskPosition: '0% 0', webkitMaskPosition: '0% 0', ease: 'none',
  scrollTrigger: { trigger: '.depth', start: 'top 60%', end: 'center 40%', scrub: true } });

/* ---------- проєкти: clip-path ---------- */
ScrollTrigger.batch('.pr', { start: 'top 88%', once: true, onEnter: b => {
  gsap.to(b.map(e => $('.pi', e)), { clipPath: 'inset(0% 0 0 0)', duration: 1.3, ease: 'expo.out', stagger: .12 });
  gsap.to(b.map(e => $('.pi div', e)), { scale: 1, duration: 1.8, ease: 'expo.out', stagger: .12 });
} });

/* ---------- курсор «Відкрити» над проєктами (діловий варіант замість шлейфу) ---------- */
if (fine) {
  const cur = $('#cursor');
  $$('.pr').forEach(p => {
    p.addEventListener('pointerenter', () => { cur.dataset.label = I18N[lang].open; cur.classList.add('label'); });
    p.addEventListener('pointerleave', () => cur.classList.remove('label'));
  });
}

/* ---------- морфінг спільного елемента (FLIP) ---------- */
const modal = $('#modal'), mImg = $('.m-img', modal);
let fromEl = null;
// клік = сторінка проєкту (поки заглушка: сторінок ще немає)
$$('.pr').forEach(p => p.addEventListener('click', e => { if (p.dataset.stub) { e.preventDefault(); const h = $('h4', p); if (!h.dataset.t) h.dataset.t = h.textContent;
  h.textContent = lang === 'ru' ? 'Страница проекта — скоро' : 'Сторінка проєкту — незабаром'; clearTimeout(p._t); p._t = setTimeout(() => { h.textContent = h.dataset.t; delete h.dataset.t; }, 1600); } }));

/* ---------- прожектор ---------- */
const spot = $('#spot');
spot.addEventListener('pointermove', e => { const r = spot.getBoundingClientRect();
  gsap.to(spot, { '--x': e.clientX - r.left + 'px', '--y': e.clientY - r.top + 'px', duration: .4, ease: 'power3.out' }); });

/* ---------- ASCII / дизеринг ---------- */
(function ascii() {
  const cv = $('#asciiCanvas'), cx = cv.getContext('2d'), src = loaded['assets/site/h210_9-1.jpg'];
  const chars = ' .:-=+*#%@', bayer = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
  const off = document.createElement('canvas'), ox = off.getContext('2d', { willReadFrequently: true });
  let mx = -999, my = -999, rad = 0, data, cols, rows, cell;
  function prep() {
    const dpr = Math.min(devicePixelRatio, 2); cv.width = cv.clientWidth * dpr; cv.height = cv.clientHeight * dpr;
    cell = 9 * dpr; cols = Math.floor(cv.width / cell); rows = Math.floor(cv.height / cell);
    off.width = cols; off.height = rows;
    if (src) { const s = Math.max(cols / src.width, rows / src.height); ox.drawImage(src, (cols - src.width * s) / 2, (rows - src.height * s) / 2, src.width * s, src.height * s); }
    else { const g = ox.createLinearGradient(0, 0, cols, rows); g.addColorStop(0, '#222'); g.addColorStop(1, '#ddd'); ox.fillStyle = g; ox.fillRect(0, 0, cols, rows); }
    data = ox.getImageData(0, 0, cols, rows).data;
  }
  function draw() {
    cx.fillStyle = '#14110f'; cx.fillRect(0, 0, cv.width, cv.height);
    if (src && rad > 1) { cx.save(); cx.beginPath(); cx.arc(mx, my, rad, 0, 7); cx.clip();
      const s = Math.max(cv.width / src.width, cv.height / src.height); cx.drawImage(src, (cv.width - src.width * s) / 2, (cv.height - src.height * s) / 2, src.width * s, src.height * s); cx.restore(); }
    cx.font = `${cell * 1.1}px monospace`; cx.textBaseline = 'top';
    for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
      const px = x * cell, py = y * cell; if (Math.hypot(px - mx, py - my) < rad) continue;
      const i = (y * cols + x) * 4, l = (data[i] * .3 + data[i + 1] * .59 + data[i + 2] * .11) / 255;
      const d = (bayer[(y % 4) * 4 + x % 4] / 16 - .5) * .18, v = gsap.utils.clamp(0, .999, l + d);
      cx.fillStyle = `rgba(201,164,110,${.25 + v * .75})`; cx.fillText(chars[Math.floor(v * chars.length)], px, py);
    }
  }
  prep(); draw(); addEventListener('resize', () => { prep(); draw(); });
  const o = { r: 0 };
  cv.addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(), dpr = cv.width / r.width; mx = (e.clientX - r.left) * dpr; my = (e.clientY - r.top) * dpr;
    gsap.to(o, { r: 140 * dpr, duration: .5, onUpdate: () => { rad = o.r; draw(); } }); });
  cv.addEventListener('pointerleave', () => gsap.to(o, { r: 0, duration: .5, onUpdate: () => { rad = o.r; draw(); } }));
})();

/* ---------- наближення до наступної секції ---------- */
gsap.timeline({ scrollTrigger: { trigger: '#zoom', start: 'top top', end: 'bottom bottom', scrub: true } })
  .to('.zoom-frame', { scale: () => Math.max(innerWidth / ($('.zoom-frame').offsetWidth || 1), innerHeight / ($('.zoom-frame').offsetHeight || 1)) * 1.05, borderRadius: 0, ease: 'power2.in' })
  .to('.zoom-word', { opacity: 1, scale: 1.1, duration: .3 }, '-=.35')
  .to('.zoom-frame', { filter: 'brightness(.35)', duration: .3 }, '<');

/* ---------- завіса між "сторінками" ---------- */
$$('[data-curtain]').forEach(a => a.addEventListener('click', e => {
  const id = a.getAttribute('href'); if (!id.startsWith('#')) return; e.preventDefault();
  gsap.timeline()
    .set('#curtain span', { transformOrigin: 'bottom' })
    .to('#curtain span', { scaleY: 1, duration: .55, ease: 'expo.in', stagger: .06 })
    .add(() => lenis.scrollTo(id === '#top' ? 0 : id, { immediate: true, force: true }))
    .set('#curtain span', { transformOrigin: 'top' })
    .to('#curtain span', { scaleY: 0, duration: .7, ease: 'expo.out', stagger: .06 }, '+=.1');
}));

/* ---------- курсор, магнітні кнопки, нахил ---------- */
if (fine) {
  const cur = $('#cursor'); const xTo = gsap.quickTo(cur, 'x', { duration: .25 }), yTo = gsap.quickTo(cur, 'y', { duration: .25 });
  addEventListener('pointermove', e => { xTo(e.clientX); yTo(e.clientY); });
  $$('.magnetic').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      gsap.to(el, { x: x * .35, y: y * .35, duration: .4, ease: 'power3.out' }); const s = el.firstElementChild; s && gsap.to(s, { x: x * .15, y: y * .15, duration: .4 }); cur.classList.add('big'); });
    el.addEventListener('pointerleave', () => { gsap.to([el, el.firstElementChild].filter(Boolean), { x: 0, y: 0, duration: .8, ease: 'elastic.out(1,.4)' }); cur.classList.remove('big'); });
  });
  $$('.tilt').forEach(el => {
    el.addEventListener('pointermove', e => { const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      gsap.to(el, { rotateY: x * 14, rotateX: -y * 14, transformPerspective: 900, duration: .5 }); });
    el.addEventListener('pointerleave', () => gsap.to(el, { rotateX: 0, rotateY: 0, duration: .8, ease: 'power3.out' }));
  });
}

/* ---------- кнопка вгору ---------- */
const top = $('#toTop');
lenis.on('scroll', ({ scroll }) => top.classList.toggle('show', scroll > innerHeight));
top.onclick = () => lenis.scrollTo(0, { duration: 2 });

/* ---------- пульс для локального сервера (закрили вкладку → сервер зупиниться) ---------- */
if (location.protocol.startsWith('http')) { const ping = () => fetch('/__ping', { cache: 'no-store' }).catch(() => {}); ping(); setInterval(ping, 3000); }
ScrollTrigger.refresh();
