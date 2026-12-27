import { gsap, ScrollTrigger, SplitText, assemble, start, reveals, splitChars, reduce } from '../common.js';
import { renderSoon } from '../soon.js';

// Ближайший турнир с афишей — сразу под лентой
renderSoon(document.querySelector('[data-soon]'));

const heroLogo = document.querySelector('[data-hero]');
const sub = document.querySelector('.hero__sub');
const title = splitChars(document.querySelector('.hero__title'));

function scramble(el, duration = 1.1) {
  const final = el.textContent;
  const abc = 'АБВГДЕЖЗИКЛМНОПРСТУФХЦЧШЭЮЯ0123456789/#';
  const o = { p: 0 };
  return gsap.to(o, {
    p: 1, duration, ease: 'none',
    onStart: () => gsap.set(el, { opacity: 1 }),
    onUpdate() {
      const n = Math.floor(o.p * final.length);
      el.textContent = [...final].map((c, i) => (i < n || c === ' ' ? c : abc[(Math.random() * abc.length) | 0])).join('');
    },
    onComplete: () => (el.textContent = final),
  });
}

// Слои логотипа, чтобы анимации не мешали друг другу:
//   <g class="logo__pc">  — сборка при входе, потом лёгкое расхождение при наведении
//   <polygon> внутри      — разлёт при прокрутке
let logoReady = false;

start((fromSite) => {
  gsap.set(sub, { opacity: 0 });
  const tl = gsap.timeline();
  const build = assemble(heroLogo, { speed: fromSite ? 0.75 : 1 });
  build.eventCallback('onComplete', () => (logoReady = true));
  tl.add(build, 0)
    .from(title.chars, { yPercent: 110, duration: 0.9, ease: 'expo.out', stagger: 0.03 }, fromSite ? 0.2 : 0.6)
    .add(scramble(sub), fromSite ? 0.4 : 0.9)
    .from('.hero__actions .btn', { y: 24, opacity: 0, duration: 0.7, ease: 'power3.out', stagger: 0.08 }, fromSite ? 0.5 : 1.2)
    .from('.hero__foot span', { opacity: 0, y: 10, stagger: 0.08, duration: 0.6 }, '-=0.3');
  return tl;
});

if (!reduce) {
  // Кисточка иногда качается
  gsap.delayedCall(4, function loop() {
    gsap.fromTo(heroLogo.querySelector('.logo__tassel'), { rotation: 0 }, { keyframes: { rotation: [9, -6, 3, 0] }, svgOrigin: '97 44', duration: 1.6, ease: 'sine.inOut' });
    gsap.delayedCall(5 + Math.random() * 3, loop);
  });

  // Логотип поворачивается за курсором, части расходятся при наведении
  const pcs = [...heroLogo.querySelectorAll('.logo__pc')];
  const hero = document.querySelector('.hero');
  hero.addEventListener('pointermove', (e) => {
    const r = heroLogo.getBoundingClientRect();
    gsap.to(heroLogo, {
      rotationY: ((e.clientX - (r.left + r.width / 2)) / innerWidth) * 22,
      rotationX: (-(e.clientY - (r.top + r.height / 2)) / innerHeight) * 22,
      duration: 0.8, ease: 'power3.out',
    });
  });
  hero.addEventListener('pointerleave', () => gsap.to(heroLogo, { rotationY: 0, rotationX: 0, duration: 1, ease: 'power3.out' }));
  // наведение работает только после сборки — иначе дёргает собирающиеся части
  heroLogo.addEventListener('pointerenter', () => logoReady && gsap.to(pcs, { x: (i, t) => t.dataset.dx * 5, y: (i, t) => t.dataset.dy * 5, duration: 0.5, ease: 'power3.out', overwrite: true }));
  heroLogo.addEventListener('pointerleave', () => logoReady && gsap.to(pcs, { x: 0, y: 0, duration: 0.7, ease: 'elastic.out(1, 0.4)', overwrite: true }));

  // Уходя со сцены, логотип раскалывается — двигаем внутренние треугольники, а не группы
  const scrub = { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: 0.6 };
  pcs.forEach((g) =>
    gsap.fromTo(g.querySelector('polygon'), { x: 0, y: 0 }, {
      x: g.dataset.dx * 40, y: g.dataset.dy * 30, ease: 'none', immediateRender: false, scrollTrigger: scrub,
    })
  );
  gsap.to('.hero__lockup', { yPercent: -18, opacity: 0.2, ease: 'none', scrollTrigger: { ...scrub } });

  // Бегущая лента: ускоряется и меняет направление вслед за скроллом
  const band = gsap.to('.band__track', { xPercent: -50, duration: 28, ease: 'none', repeat: -1 });
  ScrollTrigger.create({
    onUpdate: (s) => {
      const v = gsap.utils.clamp(-6, 6, s.getVelocity() / 300);
      gsap.to(band, { timeScale: s.direction * (1 + Math.abs(v)), duration: 0.3, overwrite: true });
    },
  });

  // «О лиге» проявляется по словам
  const words = SplitText.create('[data-words]', { type: 'words' });
  gsap.fromTo(words.words, { opacity: 0.14 }, {
    opacity: 1, stagger: 0.1, ease: 'none',
    scrollTrigger: { trigger: '[data-words]', start: 'top 80%', end: 'bottom 45%', scrub: true },
  });

  // Цифры накручиваются
  document.querySelectorAll('[data-count]').forEach((el) => {
    const o = { v: 0 };
    const end = +el.dataset.count;
    const suffix = el.dataset.suffix || '';
    el.textContent = '0' + suffix;
    gsap.to(o, {
      v: end, duration: 1.4, ease: 'power3.out',
      scrollTrigger: { trigger: el, start: 'top 90%' },
      onUpdate: () => (el.textContent = Math.round(o.v) + suffix),
    });
  });

  // Финальная плашка: заливается слева, логотип собирается
  const ctaMark = document.querySelector('.cta__mark');
  gsap.set(ctaMark, { opacity: 0 });
  ScrollTrigger.create({
    trigger: '.cta', start: 'top 70%', once: true,
    onEnter: () => { gsap.set(ctaMark, { opacity: 1 }); assemble(ctaMark, { speed: 0.8 }); },
  });
  gsap.from('.cta__link', { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: '.cta', start: 'top 75%' } });

  reveals();
}
