/* joyy_dev motion layer. Built into assets/js/motion.js (see README).
   Everything here is an enhancement: with reduced motion or no script the pages stay complete. */
import {
  WebGLRenderer, Scene, PerspectiveCamera, Group, Mesh, TorusGeometry, MeshPhysicalMaterial, MeshBasicMaterial,
  PlaneGeometry, Shape, ShapeGeometry, PMREMGenerator, Color, Vector2, Raycaster, ACESFilmicToneMapping, DoubleSide,
  SphereGeometry, BackSide, DirectionalLight
} from 'three';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger, SplitText);
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const hover = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => [...r.querySelectorAll(s)];

/* ---------- The knot: four linked metal rings, after the Joy logo ---------- */
const POSES = {
  knot: { d: 0.5, tilt: 0.66, s: 1, gap: 0, rx: -0.35, ry: 0.35 },
  chain: { d: 0.86, tilt: 0.95, s: 0.84, gap: 0, rx: -0.75, ry: 0.5 },
  bloom: { d: 0.72, tilt: 1.32, s: 0.95, gap: 0, rx: -1.0, ry: 0.2 },
  gyro: { d: 0, tilt: 0.2, s: 2, gap: 0.26, rx: -1.22, ry: 0.1 },
  loose: { d: 1.25, tilt: 0.9, s: 0.7, gap: 0.5, rx: -0.4, ry: 0.4 }
};

function studio(renderer) {
  const s = new Scene();
  s.add(new Mesh(new SphereGeometry(20, 24, 16), new MeshBasicMaterial({ color: 0x47190f, side: BackSide })));
  const box = (c, k, w, h, p) => {
    const m = new Mesh(new PlaneGeometry(w, h), new MeshBasicMaterial({ color: new Color(c).multiplyScalar(k), side: DoubleSide }));
    m.position.set(...p); m.lookAt(0, 0, 0); s.add(m);
  };
  box(0xffffff, 9, 9, 2.4, [0, 10, 3]);
  box(0xffe4d8, 7, 2, 11, [-11, 1, 4]);
  box(0xff7a50, 6, 3, 9, [11, -2, 2]);
  box(0xf3c9b9, 3, 12, 2, [0, -11, 3]);
  box(0xffffff, 5, 1, 7, [6, 5, 10]);
  box(0xb8462f, 5, 10, 5, [0, 0, -13]);
  const g = new PMREMGenerator(renderer);
  const t = g.fromScene(s, 0.03).texture; g.dispose();
  return t;
}

function makeKnot(host) {
  let renderer;
  try { renderer = new WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' }); } catch { host.classList.add('no-gl'); return null; }
  const canvas = renderer.domElement; canvas.setAttribute('aria-hidden', 'true'); host.prepend(canvas);
  renderer.toneMapping = ACESFilmicToneMapping; renderer.toneMappingExposure = 1.3;
  const scene = new Scene(); scene.environment = studio(renderer);
  const key = new DirectionalLight(0xfff0e8, 1.6); key.position.set(3, 5, 6); scene.add(key);
  const cam = new PerspectiveCamera(30, 1, 0.1, 60); cam.position.z = 10;
  const root = new Group(); scene.add(root);
  // thick links for the knot, morphing to slim orbit bands when it opens around the phone
  const geo = new TorusGeometry(1, 0.165, 28, 120);
  geo.morphAttributes.position = [new TorusGeometry(1, 0.034, 28, 120).attributes.position];
  const rings = [0xf6cdbd, 0xd9694b, 0xffe6dc, 0xb8462f].map((c, i) => {
    const pivot = new Group(); pivot.rotation.z = i * Math.PI / 2;
    const m = new Mesh(geo, new MeshPhysicalMaterial({ color: c, metalness: 1, roughness: 0.17, clearcoat: 1, clearcoatRoughness: 0.08, emissive: 0xff5a30, emissiveIntensity: 0 }));
    m.userData.i = i; pivot.add(m); root.add(pivot);
    return { pivot, m, pop: 0, to: 0 };
  });
  const pose = { ...POSES[host.dataset.pose || 'knot'], x: 0, y: 0, spin: 0, front: 0, thin: 0 };
  const ptr = { x: 0, y: 0, tx: 0, ty: 0 }, drag = { on: false, vx: 0, vy: 0, ax: 0, ay: 0 };
  // An invisible phone-shaped mask hides the far half of each ring, so the bands pass behind the device
  const device = $('.stage__phone', host.parentElement);
  let mask = null;
  if (device) {
    const W = 0.5, H = 1.04, R = 0.078, o = new Shape();
    o.moveTo(-W + R, -H); o.lineTo(W - R, -H); o.quadraticCurveTo(W, -H, W, -H + R); o.lineTo(W, H - R); o.quadraticCurveTo(W, H, W - R, H);
    o.lineTo(-W + R, H); o.quadraticCurveTo(-W, H, -W, H - R); o.lineTo(-W, -H + R); o.quadraticCurveTo(-W, -H, -W + R, -H);
    mask = new Mesh(new ShapeGeometry(o), new MeshBasicMaterial({ colorWrite: false })); mask.renderOrder = -1; mask.visible = false; scene.add(mask);
  }
  let w = 1, h = 1, seen = true, t = Math.random() * 3;
  let tier = 0, slow = 0, n = 0; // quality steps down when frames run slow

  const size = () => {
    w = host.clientWidth || 1; h = host.clientHeight || 1;
    renderer.setPixelRatio(Math.min(devicePixelRatio, w * h > 9e5 ? 1.5 : 2, [2, 1.25, 1][tier]));
    renderer.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix();
    if (still) draw(0);
  };
  const draw = (dt) => {
    t += dt;
    ptr.x += (ptr.tx - ptr.x) * 0.06; ptr.y += (ptr.ty - ptr.y) * 0.06;
    if (!drag.on) { drag.vx *= 0.95; drag.vy *= 0.95; }
    drag.ax += drag.vx; drag.ay += drag.vy;
    if (!drag.on) drag.ax *= 0.985;
    const vh = 2 * Math.tan(Math.PI / 12) * 10, vw = vh * cam.aspect;
    const fit = Math.min(vh, vw) * (parseFloat(host.dataset.fit) || 0.7) / 3.34;
    root.scale.setScalar(fit * pose.s);
    root.position.set(pose.x * vw, pose.y * vh, 0);
    root.rotation.set(pose.rx + ptr.y * 0.45 + drag.ax + Math.sin(t * 0.5) * 0.12, pose.ry + ptr.x * 0.6 + drag.ay + Math.sin(t * 0.37) * 0.25, (t * 0.16 + pose.spin) * (1 - pose.thin) + (0.16 + Math.sin(t * 0.4) * 0.07) * pose.thin);
    rings.forEach((r, i) => {
      r.pop += (r.to - r.pop) * 0.12;
      r.m.position.set(pose.d + r.pop * 0.3, 0, pose.gap * (i - 1.5));
      r.m.rotation.x = pose.tilt + (pose.d < 0.5 ? (0.5 - pose.d) * 2 * Math.sin(t * 0.6 + i * 1.7) * 0.12 : 0);
      r.pivot.rotation.z = i * Math.PI / 2 + t * 0.45 * pose.thin;
      r.m.morphTargetInfluences[0] = pose.thin;
      r.m.material.emissiveIntensity = r.pop * 0.35;
    });
    if (mask) {
      const on = pose.front > 0.5;
      if (on !== mask.visible) { mask.visible = on; host.classList.toggle('is-front', on); }
      if (on) {
        const p = device.getBoundingClientRect(), c = host.getBoundingClientRect(), u = vh / h;
        mask.position.set((p.left + p.width / 2 - c.left - w / 2) * u, -(p.top + p.height / 2 - c.top - h / 2) * u, 0);
        mask.scale.setScalar(p.width * u);
      }
    }
    renderer.render(scene, cam);
  };
  new ResizeObserver(size).observe(host); size();
  if (still) return { pose, draw };

  new IntersectionObserver((e) => { seen = e[0].isIntersecting; }).observe(host);
  gsap.ticker.add((_, d) => {
    if (!seen || document.hidden) return;
    if (tier < 2 && d < 400) {
      slow += d > 24 ? 1 : 0;
      if (++n === 60) {
        if (slow > 25) { tier++; if (tier === 2) rings.forEach((r) => { r.m.material.clearcoat = 0; r.m.material.needsUpdate = true; }); size(); }
        n = slow = 0;
      }
    }
    draw(Math.min(d, 50) / 1000);
  });
  const ray = new Raycaster(), v = new Vector2();
  addEventListener('pointermove', (e) => {
    ptr.tx = e.clientX / innerWidth * 2 - 1; ptr.ty = e.clientY / innerHeight * 2 - 1;
    if (drag.on) { drag.vy = (e.clientX - drag.lx) * 0.006; drag.vx = (e.clientY - drag.ly) * 0.006; drag.lx = e.clientX; drag.ly = e.clientY; return; }
    if (!hover || !seen) return;
    const b = canvas.getBoundingClientRect();
    v.set((e.clientX - b.left) / w * 2 - 1, -((e.clientY - b.top) / h * 2 - 1));
    ray.setFromCamera(v, cam);
    const hit = pose.front > 0.5 ? null : ray.intersectObjects(rings.map((r) => r.m))[0];
    rings.forEach((r) => { r.to = hit && hit.object === r.m ? 1 : 0; });
    host.classList.toggle('is-hit', !!hit);
  }, { passive: true });
  if (hover) {
    canvas.addEventListener('pointerdown', (e) => { drag.on = true; drag.lx = e.clientX; drag.ly = e.clientY; drag.vx = drag.vy = 0; e.preventDefault(); });
    addEventListener('pointerup', () => { drag.on = false; });
  }
  return { pose, draw };
}

/* ---------- Footer wordmark: letters gain weight near the pointer ---------- */
function wordmark() {
  const footer = $('.site-footer'); if (!footer) return;
  const el = document.createElement('div'); el.className = 'wordmark'; el.setAttribute('aria-hidden', 'true');
  el.innerHTML = [...'joyy_dev'].map((c) => `<span>${c}</span>`).join('');
  footer.append(el);
  if (still) return;
  const ls = $$('span', el);
  if (hover) {
    el.addEventListener('pointermove', (e) => ls.forEach((l) => {
      const b = l.getBoundingClientRect(), k = Math.max(0, 1 - Math.abs(e.clientX - b.left - b.width / 2) / 260);
      gsap.to(l, { '--w': 300 + 500 * k, y: -26 * k, duration: 0.5, overwrite: 'auto' });
    }));
    el.addEventListener('pointerleave', () => gsap.to(ls, { '--w': 500, y: 0, duration: 1.1, ease: 'elastic.out(1,.5)', stagger: 0.03, overwrite: 'auto' }));
  }
  gsap.from(ls, { yPercent: 110, duration: 1.1, ease: 'power4.out', stagger: 0.05, scrollTrigger: { trigger: el, start: 'top 96%' } });
}

/* ---------- Pointer extras ---------- */
function pointer() {
  if (!hover) return;
  const c = document.createElement('div'); c.className = 'cursor'; c.setAttribute('aria-hidden', 'true'); c.innerHTML = '<b></b>'; document.body.append(c);
  const x = gsap.quickTo(c, 'x', { duration: 0.35, ease: 'power3' }), y = gsap.quickTo(c, 'y', { duration: 0.35, ease: 'power3' });
  addEventListener('pointermove', (e) => {
    x(e.clientX); y(e.clientY);
    const l = e.target.closest?.('[data-cursor]') || (e.target.closest?.('.is-hit') ? { dataset: { cursor: 'Drag' } } : null);
    c.classList.toggle('on', !!l); if (l) c.firstChild.textContent = l.dataset.cursor;
  }, { passive: true });
  document.addEventListener('pointerleave', () => c.classList.remove('on'));

  $$('.button, .topnav__cta').forEach((b) => {
    b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); gsap.to(b, { x: (e.clientX - r.left - r.width / 2) * 0.22, y: (e.clientY - r.top - r.height / 2) * 0.32, duration: 0.4 }); });
    b.addEventListener('pointerleave', () => gsap.to(b, { x: 0, y: 0, duration: 0.8, ease: 'elastic.out(1,.4)' }));
  });
  $$('.field, .panel').forEach((f) => {
    f.addEventListener('pointermove', (e) => { const r = f.getBoundingClientRect(); gsap.to(f, { '--px': (e.clientX - r.left) / r.width - 0.5, '--py': (e.clientY - r.top) / r.height - 0.5, duration: 0.7, ease: 'power3', overwrite: 'auto' }); });
    f.addEventListener('pointerleave', () => gsap.to(f, { '--px': 0, '--py': 0, duration: 1, ease: 'power3', overwrite: 'auto' }));
  });
  const rows = $$('.writing__row'), pv = $('.writing__preview');
  if (pv) {
    const px = gsap.quickTo(pv, 'x', { duration: 0.6, ease: 'power3' }), py = gsap.quickTo(pv, 'y', { duration: 0.6, ease: 'power3' });
    rows.forEach((r, i) => {
      r.addEventListener('pointerenter', () => { pv.classList.add('on'); pv.style.setProperty('--i', i); });
      r.addEventListener('pointerleave', () => pv.classList.remove('on'));
      r.addEventListener('pointermove', (e) => { px(e.clientX); py(e.clientY); });
    });
  }
}

/* ---------- Home ---------- */
function stage(knot) {
  const s = $('.stage'); if (!s) return;
  const wide = innerWidth > 896;
  if (knot) { knot.pose.x = wide ? 0.12 : 0; knot.pose.y = wide ? 0.05 : 0.0; }
  const K = knot ? knot.pose : {};
  gsap.from('.stage__l1', { yPercent: 115, duration: 1.3, ease: 'power4.out', delay: 0.1 });
  gsap.from('.stage__l2', { yPercent: 115, duration: 1.3, ease: 'power4.out', delay: 0.25 });
  gsap.from('.stage__copy > *', { y: 40, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: 0.1, delay: 0.55 });
  const intro = knot && gsap.from(K, { s: 0.05, d: 2.4, spin: -4, duration: 2.1, ease: 'expo.out' });
  const tl = gsap.timeline({ defaults: { ease: 'power2.inOut' }, scrollTrigger: { trigger: s, start: () => 'top ' + $('.topnav').offsetHeight, end: '+=190%', pin: true, scrub: 0.8, invalidateOnRefresh: true, onUpdate: (e) => { if (intro && e.progress > 0.005 && intro.progress() < 1) intro.progress(1).kill(); } } });
  tl.fromTo('.stage__w1', { xPercent: 0 }, { xPercent: -75, autoAlpha: 0, duration: 1 }, 0)
    .fromTo('.stage__w2', { xPercent: 0 }, { xPercent: 75, autoAlpha: 0, duration: 1 }, 0)
    .fromTo('.stage__copy', { y: 0, autoAlpha: 1 }, { y: -90, autoAlpha: 0, duration: 0.55 }, 0)
    .fromTo('.stage__phone', { yPercent: 135, rotateX: -55, scale: 0.8 }, { yPercent: 0, rotateX: 0, scale: 1, duration: 1.3, ease: 'power3.out' }, 0.45);
  if (knot) tl.fromTo(K, { ...POSES.knot, x: K.x, y: K.y, spin: 0, thin: 0 }, { ...POSES.gyro, s: wide ? 1.95 : 1.45, thin: 1, x: 0, y: 0, spin: 2.4, duration: 1.5, immediateRender: false }, 0).to(K, { front: 1, duration: 0.01 }, 0.5).to(K, { spin: 3.4, duration: 0.9, ease: 'none' }, 1.5);
  tl.fromTo('.stage__facts > *', { autoAlpha: 0, y: 50 }, { autoAlpha: 1, y: 0, stagger: 0.12, duration: 0.4 }, 1.35).to({}, { duration: 0.35 });
}

function marquee() {
  $$('.marquee__row').forEach((r, i) => {
    r.innerHTML += r.innerHTML;
    const dir = i % 2 ? 1 : -1, tw = gsap.fromTo(r, { xPercent: dir < 0 ? 0 : -50 }, { xPercent: dir < 0 ? -50 : 0, duration: 32, ease: 'none', repeat: -1 });
    ScrollTrigger.create({ onUpdate: (st) => { gsap.to(tw, { timeScale: 1 + Math.min(Math.abs(st.getVelocity()) / 260, 7), duration: 0.2, overwrite: true }); gsap.to(tw, { timeScale: 1, duration: 1.2, delay: 0.2 }); } });
  });
}

function reel(mm) {
  const sec = $('.reel'); if (!sec) return;
  const track = $('.reel__track');
  mm.add('(min-width: 56.01rem)', () => {
    const dist = () => track.scrollWidth - innerWidth;
    const move = gsap.to(track, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 0.7, invalidateOnRefresh: true } });
    gsap.to('.reel__bar i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: sec, start: 'top top', end: () => '+=' + dist(), scrub: 0.7 } });
    $$('.panel').forEach((p) => {
      const st = (o) => ({ trigger: p, containerAnimation: move, start: 'left right', end: 'right left', scrub: true, ...o });
      gsap.fromTo($$('.phone, .shot', p), { '--slide': (i) => (i ? 1 : 1.7) }, { '--slide': (i) => (i ? -1 : -1.7), ease: 'none', scrollTrigger: st() });
      gsap.fromTo($('.panel__ghost', p), { xPercent: 22 }, { xPercent: -38, ease: 'none', scrollTrigger: st() });
    });
    const focus = (e) => { const p = e.target.closest('.panel'); if (!p || !e.target.matches(':focus-visible')) return; sec.scrollLeft = 0; const t = move.scrollTrigger; scrollTo({ top: t.start + Math.min(1, p.offsetLeft / dist()) * (t.end - t.start) }); };
    track.addEventListener('focusin', focus);
    return () => track.removeEventListener('focusin', focus);
  });
}

function explode() {
  const stack = $('.stack'); if (!stack) return;
  const steps = $$('.layer-step'), layers = $$('.stack__layer');
  gsap.fromTo(stack, { '--gap': 0, '--turn': -18 }, { '--gap': 1, '--turn': -40, ease: 'power1.inOut', scrollTrigger: { trigger: '.explode__grid', start: 'top 70%', end: 'top -25%', scrub: 0.8 } });
  gsap.to(stack, { '--spin': 26, ease: 'none', scrollTrigger: { trigger: '.explode__grid', start: 'top top', end: 'bottom bottom', scrub: 1 } });
  const pick = (k) => { steps.forEach((s, i) => s.classList.toggle('on', i === k)); layers.forEach((l) => l.classList.toggle('on', +l.dataset.step === k)); };
  steps.forEach((s, i) => ScrollTrigger.create({ trigger: s, start: 'top 60%', end: 'bottom 60%', onToggle: (e) => e.isActive && pick(i) }));
  layers.forEach((l) => l.addEventListener('click', () => { const s = steps[+l.dataset.step]; window.__lenis ? window.__lenis.scrollTo(s, { offset: -innerHeight * 0.28 }) : s.scrollIntoView(); }));
  pick(0);
}

/* ---------- Shared scroll choreography ---------- */
function reveals() {
  $$('main h2, .page-hero h1, .split h1, .case-study__title, .article-hero h1, .not-found h1').filter((h) => !h.closest('.article-content, .dialog-backdrop, .pdf-modal-backdrop, .panel')).forEach((h) => {
    SplitText.create(h, { type: 'lines', mask: 'lines', linesClass: 'ln', autoSplit: true, onSplit: (s) => gsap.from(s.lines, { yPercent: 115, rotate: 2.5, duration: 1.15, ease: 'power4.out', stagger: 0.09, scrollTrigger: { trigger: h, start: 'top 90%', once: true } }) });
  });
  const up = (sel, o = {}) => $$(sel).forEach((e) => gsap.from(e, { y: 70, autoAlpha: 0, duration: 1, ease: 'power3.out', ...o, scrollTrigger: { trigger: e, start: 'top 94%', once: true } }));
  up('.writing__row, .exp-card__list li, .competency-list li, .principle, .stack-group, .process-card, .highlight-card, .service li, .case-study__content li, .contact-method');
  $$('.project-visual, .blog-card-art, .doc-card, .case-study__figure, .edu-card').forEach((e) => gsap.from(e, { clipPath: 'inset(18% 12% 18% 12% round 40px)', scale: 0.94, duration: 1.3, ease: 'power3.out', clearProps: 'clipPath,scale', scrollTrigger: { trigger: e, start: 'top 90%', once: true } }));
  $$('.project-visual, .case-field, .blog-card-art.field, div.article-hero-img').forEach((f) => gsap.fromTo($$('.phone, .shot', f), { '--lift': (i) => (i ? 1.5 : 0.5) }, { '--lift': (i) => (i ? -1.2 : -0.4), ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom top', scrub: 0.6 } }));
  $$('.portrait-field').forEach((f) => {
    gsap.from(f, { clipPath: 'inset(100% 0 0 0)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: f, start: 'top 85%', once: true } });
    gsap.fromTo($('img', f), { scale: 1.12 }, { scale: 1, transformOrigin: '50% 100%', ease: 'none', scrollTrigger: { trigger: f, start: 'top bottom', end: 'bottom bottom', scrub: true } });
  });
  $$('.draw path').forEach((p, i) => { const L = p.getTotalLength(); gsap.fromTo(p, { strokeDasharray: L, strokeDashoffset: L }, { strokeDashoffset: 0, ease: 'none', delay: i * 0.1, scrollTrigger: { trigger: p.closest('section'), start: 'top 80%', end: 'top 0%', scrub: 1 } }); });
  const seen = new IntersectionObserver((es) => es.forEach((e) => e.target.classList.toggle('live', e.isIntersecting)), { threshold: 0.1 });
  $$('.phone, .stack, .marquee').forEach((p) => seen.observe(p));
}

async function start() {
  const host = $('.knot'), knot = host && makeKnot(host);
  window.__knot = knot;
  wordmark();
  if (still) return;
  const lenis = new Lenis({ lerp: 0.11, anchors: { offset: -90 }, prevent: (n) => !!n.closest?.('.dialog-backdrop, .pdf-modal-backdrop, .article-layout__sidebar, pre') });
  window.__lenis = lenis;
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000)); gsap.ticker.lagSmoothing(0);
  new MutationObserver(() => (document.body.classList.contains('menu-open') || document.body.style.overflow === 'hidden' ? lenis.stop() : lenis.start())).observe(document.body, { attributes: true, attributeFilter: ['class', 'style'] });
  await Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 1500))]);
  const mm = gsap.matchMedia();
  stage(knot); marquee(); reel(mm); explode(); reveals(); pointer();
  if (host && !host.closest('.stage') && knot) {
    const p = knot.pose, S0 = p.s;
    gsap.from(p, { s: 0.05, spin: -4, duration: 2, ease: 'expo.out', onComplete: () => gsap.to(p, { spin: 2.2, s: S0 * 1.18, ease: 'none', scrollTrigger: { trigger: host.parentElement, start: 'top top', end: 'bottom top', scrub: 1 } }) });
  }
  ScrollTrigger.sort(); ScrollTrigger.refresh();
}
document.readyState === 'loading' ? document.addEventListener('DOMContentLoaded', start) : start();
