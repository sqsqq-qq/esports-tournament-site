// Общее для всех страниц: шапка, меню, переходы, логотип, плавный скролл, появления.
import '@fontsource/unbounded/600.css';
import '@fontsource/unbounded/800.css';
import '@fontsource/golos-text/400.css';
import '@fontsource/golos-text/500.css';
import './style.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { Flip } from 'gsap/Flip';
import { DrawSVGPlugin } from 'gsap/DrawSVGPlugin';
import Lenis from 'lenis';
import './bg.js';

gsap.registerPlugin(ScrollTrigger, SplitText, Flip, DrawSVGPlugin);
export { gsap, ScrollTrigger, SplitText, Flip };

// ▼ Ссылки — меняются только здесь
export const CALENDAR_URL = '/turniry/';
export const ENTRY_URL = '/registraciya/';

// ▼ Меню сайта
const NAV = [
  { href: '/', label: 'Главная', id: 'home' },
  { href: '/turniry/', label: 'Турниры', id: 'turniry' },
  { href: '/registraciya/', label: 'Регистрация', id: 'registraciya' },
  { href: '/reglament/', label: 'Регламент', id: 'reglament' },
];

export const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const page = document.body.dataset.page;

/* ---------- Логотип ---------- */
const LOGO = `
<svg viewBox="0 0 112 104" class="logo" aria-hidden="true">
  <path class="logo__pc" data-dx="-1" data-dy="-1" d="M2 91 48 10H69L24 91Z"/>
  <path class="logo__pc" data-dx="1" data-dy="-1" d="M70 21 110 91H87L59 41Z"/>
  <path class="logo__chev" d="M34 91 45 72H71L81 91Z"/>
  <circle class="logo__tassel" cx="56" cy="58" r="5"/>
</svg>`;

export function assemble(root, { speed = 1, delay = 0 } = {}) {
  const pcs = root.querySelectorAll('.logo__pc');
  const tl = gsap.timeline({ delay, defaults: { ease: 'expo.out' } });
  tl.from(pcs, {
    x: (i, t) => t.dataset.dx * 70,
    y: (i, t) => t.dataset.dy * 60,
    rotation: (i) => [-120, 90, -90, 120][i],
    scale: 0.2, opacity: 0, transformOrigin: '50% 50%',
    duration: 1.1 * speed, stagger: 0.09 * speed,
  })
    .from(root.querySelector('.logo__chev'), { y: 34, scaleY: 0, opacity: 0, transformOrigin: '50% 0%', duration: 0.8 * speed, ease: 'back.out(2.2)' }, `-=${0.55 * speed}`)
    .fromTo(root.querySelector('.logo__tassel'), { rotation: 28 }, { rotation: 0, svgOrigin: '56 58', duration: 1.6, ease: 'elastic.out(1.1, 0.25)' }, '<0.3');
  return tl;
}

/* ---------- Шапка, мобильное меню, подвал, шторка ---------- */
const navId = page === 'turnir' ? 'turniry' : page; // страница турнира относится к «Турнирам»
const links = NAV.map((n) => `<a href="${n.href}" class="${n.id === navId ? 'is-active' : ''}">${n.label}</a>`).join('');
document.body.insertAdjacentHTML(
  'afterbegin',
  `<div class="lines" aria-hidden="true"><svg viewBox="0 0 1600 900" preserveAspectRatio="xMidYMid slice">
     <path d="M0 0 L420 450 L0 900"/><path d="M-120 120 L210 450 L-120 780"/>
     <path d="M1600 0 L1180 450 L1600 900"/><path d="M1720 120 L1390 450 L1720 780"/>
     <path d="M0 0 L1600 900" class="faint"/><path d="M1600 0 L0 900" class="faint"/></svg></div>
   <header class="top">
     <a href="/" class="top__brand" aria-label="Arena CUP — на главную"><span class="top__mark" data-logo></span><span>ARENA CUP</span></a>
     <nav class="top__nav">${links}<i class="top__bar"></i></nav>
     <div class="top__right">
       <a class="btn btn--small" href="/registraciya/">Регистрация</a>
       <button class="burger" aria-label="Меню" aria-expanded="false"><i></i><i></i></button>
     </div>
   </header>
   <div class="menu" aria-hidden="true">
     <nav class="menu__nav">${NAV.map((n, i) => `<a href="${n.href}" class="${n.id === navId ? 'is-active' : ''}"><span class="mono">0${i + 1}</span>${n.label}</a>`).join('')}</nav>
     <a class="menu__vk mono" data-calendar href="#">Календарь →</a>
   </div>
   <div class="curtain" aria-hidden="true"><div class="curtain__mark" data-logo data-dark></div></div>`
);
document.body.insertAdjacentHTML(
  'beforeend',
  `<footer class="foot">
     <span>© Arena Cup · Демо</span>
     <nav>${NAV.map((n) => `<a href="${n.href}">${n.label}</a>`).join('')}<a data-calendar href="#">Календарь</a></nav>
   </footer>`
);

document.querySelectorAll('[data-logo]').forEach((el) => (el.innerHTML = LOGO));
document.querySelectorAll('[data-calendar]').forEach((a) => Object.assign(a, { href: CALENDAR_URL, target: '_blank', rel: 'noopener' }));
document.querySelectorAll('[data-form-link]').forEach(a => a.addEventListener('click', event => {
  event.preventDefault();
  const dialog = document.querySelector('#entry');
  if (dialog) dialog.showModal();
}));

// Лаймовая черта под активным пунктом меню (Flip — переезжает при наведении)
const bar = document.querySelector('.top__bar');
const navLinks = [...document.querySelectorAll('.top__nav a')];
const placeBar = (a, animate) => {
  if (!a) return gsap.set(bar, { opacity: 0 });
  const state = Flip.getState(bar);
  a.append(bar);
  gsap.set(bar, { opacity: 1 });
  if (animate) Flip.from(state, { duration: 0.45, ease: 'power3.inOut' });
};
const activeLink = navLinks.find((a) => a.classList.contains('is-active'));
placeBar(activeLink, false);
navLinks.forEach((a) => a.addEventListener('pointerenter', () => placeBar(a, true)));
document.querySelector('.top__nav').addEventListener('pointerleave', () => placeBar(activeLink, true));

// Мобильное меню
const burger = document.querySelector('.burger');
const menu = document.querySelector('.menu');
const menuTl = gsap.timeline({ paused: true })
  .set(menu, { visibility: 'visible' })
  .fromTo(menu, { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.6, ease: 'expo.inOut' })
  .from('.menu__nav a', { yPercent: 100, opacity: 0, duration: 0.6, stagger: 0.06, ease: 'expo.out' }, '-=0.25')
  .from('.menu__vk', { opacity: 0, duration: 0.4 }, '-=0.3');
burger.addEventListener('click', () => {
  const open = !document.body.classList.contains('menu-open');
  document.body.classList.toggle('menu-open', open);
  burger.setAttribute('aria-expanded', open);
  menu.setAttribute('aria-hidden', !open);
  open ? menuTl.timeScale(1).play() : menuTl.timeScale(1.6).reverse();
});

/* ---------- Переходы между страницами: лаймовая шторка с логотипом ---------- */
const curtain = document.querySelector('.curtain');
const mark = curtain.querySelector('.curtain__mark');
const cameFromSite = sessionStorage.getItem('kl-nav') === '1';
sessionStorage.removeItem('kl-nav');

// уходим: лайм заливает экран снизу вверх, в центре появляется логотип
function leaveTo(url) {
  sessionStorage.setItem('kl-nav', '1');
  let gone = false;
  const go = () => { if (!gone) { gone = true; location.href = url; } };
  setTimeout(go, 1200); // страховка, если анимация не доиграла
  gsap.timeline({ onComplete: go })
    .set(curtain, { visibility: 'visible', clipPath: 'inset(100% 0% 0% 0%)' })
    .set(mark, { opacity: 0 })
    .to(curtain, { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.55, ease: 'expo.inOut' })
    .fromTo(mark, { opacity: 0, scale: 0.6 }, { opacity: 1, scale: 1, duration: 0.35, ease: 'back.out(2)' }, '-=0.2');
}

// пришли: шторка уезжает вверх и открывает страницу
function revealCurtain() {
  gsap.set(curtain, { visibility: 'visible', clipPath: 'inset(0% 0% 0% 0%)' });
  gsap.set(mark, { opacity: 1, scale: 1 });
  // шторка на месте — убираем временную лаймовую заливку из <head>
  document.documentElement.classList.remove('nav-in');
  return gsap.timeline({ onComplete: () => gsap.set(curtain, { visibility: 'hidden' }) })
    .to(mark, { opacity: 0, y: -30, duration: 0.3, ease: 'power2.in' })
    .to(curtain, { clipPath: 'inset(0% 0% 100% 0%)', duration: 0.7, ease: 'expo.inOut' }, 0.1)
    .set(mark, { y: 0 });
}

document.addEventListener('click', (e) => {
  const a = e.target.closest('a');
  if (!a || a.target === '_blank' || e.metaKey || e.ctrlKey || e.shiftKey) return;
  const url = new URL(a.href, location.href);
  if (url.origin !== location.origin) return;
  if (url.pathname === location.pathname) {
    if (url.hash) return; // якорь на этой же странице
    e.preventDefault();
    lenis ? lenis.scrollTo(0) : scrollTo(0, 0);
    return;
  }
  if (reduce) return;
  e.preventDefault();
  leaveTo(url.href);
});

// Кнопка «назад» в браузере: убрать шторку, если страница взята из кэша
addEventListener('pageshow', (e) => e.persisted && gsap.set(curtain, { visibility: 'hidden' }));

/* ---------- Плавный скролл ---------- */
export let lenis = null;
if (!reduce) {
  lenis = new Lenis({ lerp: 0.1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add((t) => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
ScrollTrigger.create({ start: 40, onToggle: (s) => document.querySelector('.top').classList.toggle('is-solid', s.isActive) });

/* ---------- Магнитные кнопки ---------- */
if (!reduce && matchMedia('(pointer: fine)').matches) {
  // только одиночные кнопки: соседние не должны наезжать друг на друга
  [...document.querySelectorAll('.btn:not(.btn--small)')].filter((b) => b.parentElement.querySelectorAll('.btn').length === 1).forEach((b) => {
    const xTo = gsap.quickTo(b, 'x', { duration: 0.5, ease: 'power3.out' });
    const yTo = gsap.quickTo(b, 'y', { duration: 0.5, ease: 'power3.out' });
    b.addEventListener('pointermove', (e) => {
      const r = b.getBoundingClientRect();
      xTo((e.clientX - r.left - r.width / 2) * 0.25);
      yTo((e.clientY - r.top - r.height / 2) * 0.35);
    });
    b.addEventListener('pointerleave', () => { xTo(0); yTo(0); });
  });
}

/* ---------- Появление при скролле ---------- */
export function reveals() {
  gsap.utils.toArray('.label').forEach((el) =>
    gsap.from(el, { opacity: 0, x: -20, duration: 0.7, scrollTrigger: { trigger: el, start: 'top 90%' } })
  );
  // Абзацы — построчно из-под маски
  gsap.utils.toArray('[data-lines]').forEach((el) => {
    SplitText.create(el, {
      type: 'lines', mask: 'lines', autoSplit: true,
      onSplit: (s) => gsap.from(s.lines, { yPercent: 100, duration: 0.9, stagger: 0.08, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' } }),
    });
  });
  gsap.utils.toArray('[data-up]').forEach((el) =>
    gsap.from(el.children, { y: 40, opacity: 0, duration: 0.8, stagger: 0.08, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 85%' } })
  );
}

/* ---------- Вход на страницу ---------- */
// intro — анимация первого экрана конкретной страницы
export function start(intro) {
  gsap.set('body', { visibility: 'visible' });
  if (reduce) return;
  const tl = gsap.timeline();
  if (cameFromSite) {
    // пришли по ссылке с сайта: шторка уезжает вверх и открывает страницу.
    // Отдельная анимация, чтобы страховка не трогала логотип и заголовки
    const out = revealCurtain();
    // страховка: шторка никогда не остаётся висеть на странице
    setTimeout(() => { if (out.progress() < 1) out.progress(1); }, 1800);
    gsap.set('.lines path', { drawSVG: '100%' });
    intro && tl.add(intro(true), 0.25);
  } else {
    tl.from('.lines path', { drawSVG: 0, duration: 1.8, ease: 'power2.inOut', stagger: 0.08 }, 0)
      .from('.top', { y: -30, opacity: 0, duration: 0.7, ease: 'power3.out' }, 0.9)
      .add(assemble(document.querySelector('.top__mark'), { speed: 0.6 }), 0.95);
    intro && tl.add(intro(false), 0.1);
  }
  return tl;
}

/* ---------- Заголовок страницы по буквам ---------- */
export function splitChars(el) {
  return SplitText.create(el, { type: 'words,chars', mask: 'chars' });
}
