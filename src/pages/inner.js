// Общий вход для внутренних страниц: заголовок по буквам, хлебные крошки, «Дальше».
import { gsap, start, reveals, splitChars, reduce } from '../common.js';

export function innerPage(extra) {
  const title = splitChars(document.querySelector('[data-chars]'));
  start(() =>
    gsap.timeline()
      .from('.phero__crumb', { opacity: 0, x: -16, duration: 0.6, ease: 'power3.out' }, 0)
      .from(title.chars, { yPercent: 110, rotate: 6, duration: 0.9, ease: 'expo.out', stagger: 0.025 }, 0.05)
      .add(extra ? extra() : gsap.timeline(), 0.4)
  );
  if (reduce) return;
  reveals();
  // «Дальше»: стрелка уезжает, заголовок слегка сдвигается при скролле
  const next = document.querySelector('.next__link');
  if (next) gsap.from(next, { clipPath: 'inset(0 100% 0 0)', duration: 1.1, ease: 'expo.inOut', scrollTrigger: { trigger: next, start: 'top 85%' } });
}
