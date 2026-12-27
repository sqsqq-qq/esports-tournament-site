import { gsap, Flip, ScrollTrigger, reduce } from '../common.js';
import { innerPage } from './inner.js';

// Плавные раскрывашки: высота анимируется, открыта только одна в списке
function smoothAccordion(acc) {
  acc.querySelectorAll('details').forEach((d) => {
    const body = d.querySelector('div');
    d.querySelector('summary').addEventListener('click', (e) => {
      if (reduce) return;
      e.preventDefault();
      if (d.open) {
        gsap.to(body, { height: 0, opacity: 0, duration: 0.4, ease: 'power3.inOut', onComplete: () => { d.open = false; gsap.set(body, { clearProps: 'all' }); ScrollTrigger.refresh(); } });
      } else {
        acc.querySelectorAll('details[open]').forEach((o) => o.querySelector('summary').click());
        d.open = true;
        gsap.fromTo(body, { height: 0, opacity: 0 }, { height: 'auto', opacity: 1, duration: 0.5, ease: 'power3.out', onComplete: () => ScrollTrigger.refresh() });
        gsap.from(body.querySelector('p'), { y: 12, duration: 0.5, ease: 'power3.out' });
      }
    });
  });
}
document.querySelectorAll('.acc').forEach(smoothAccordion);

// Вкладки «Регламент / Вопросы»: плашка переезжает (Flip), пункты выезжают по очереди
const pill = document.querySelector('.tabs__pill');
const tabs = [...document.querySelectorAll('.tabs button')];
tabs[0].append(pill);
tabs.forEach((b) =>
  b.addEventListener('click', () => {
    if (b.classList.contains('is-on')) return;
    const state = Flip.getState(pill);
    tabs.forEach((x) => x.classList.toggle('is-on', x === b));
    b.append(pill);
    Flip.from(state, { duration: 0.5, ease: 'power3.inOut' });
    document.querySelectorAll('[data-panel]').forEach((p) => (p.hidden = p.dataset.panel !== b.dataset.tab));
    const panel = document.querySelector(`[data-panel="${b.dataset.tab}"]`);
    gsap.fromTo(panel.children, { opacity: 0, x: 30 }, { opacity: 1, x: 0, duration: 0.55, stagger: 0.06, ease: 'power3.out' });
    ScrollTrigger.refresh();
  })
);

innerPage(() =>
  gsap.timeline()
    .from('.tabs button', { y: 16, opacity: 0, stagger: 0.06, duration: 0.5, ease: 'power3.out' })
    .from('.keys li', { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' }, '-=0.2')
);
