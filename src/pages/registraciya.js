import { gsap, ScrollTrigger, assemble, reduce } from '../common.js';
import { innerPage } from './inner.js';
import { renderSoonMini } from '../soon.js';

renderSoonMini(document.querySelector('[data-soon]'));

const card = document.querySelector('.formcard');
const mark = card.querySelector('.formcard__mark');

innerPage(() => {
  const tl = gsap.timeline()
    .from('.reg__big li', { y: 40, opacity: 0, stagger: 0.1, duration: 0.8, ease: 'power3.out' })
    .from(card, { clipPath: 'inset(100% 0 0 0)', duration: 1, ease: 'expo.inOut' }, 0.2);
  tl.add(assemble(mark, { speed: 0.8 }), 0.8);
  return tl;
});

if (!reduce) {
  // Цифры шагов подсвечиваются по мере прокрутки
  gsap.utils.toArray('.reg__big li').forEach((li) =>
    ScrollTrigger.create({ trigger: li, start: 'top 75%', end: 'bottom 40%', toggleClass: 'is-lit' })
  );
  // Карточка слегка наклоняется за курсором
  card.addEventListener('pointermove', (e) => {
    const r = card.getBoundingClientRect();
    gsap.to(card, {
      rotationY: ((e.clientX - r.left) / r.width - 0.5) * 8,
      rotationX: -((e.clientY - r.top) / r.height - 0.5) * 8,
      transformPerspective: 900, duration: 0.6, ease: 'power3.out',
    });
  });
  card.addEventListener('pointerleave', () => gsap.to(card, { rotationX: 0, rotationY: 0, duration: 0.8, ease: 'power3.out' }));
}
