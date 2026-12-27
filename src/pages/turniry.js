import { gsap, Flip, ScrollTrigger } from '../common.js';
import { innerPage } from './inner.js';
import TOURNAMENTS from '../tournaments.json';

const STATUS = { reg: 'Регистрация', soon: 'Скоро', live: 'Идёт', done: 'Завершён' };
const ORDER = { live: 0, reg: 1, soon: 2, done: 3 };
const MONTHS = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
const EMPTY = {
  all: 'Турниров пока не было. Первый уже готовим — следи за новостями в календаре.',
  reg: 'Сейчас нет турниров с открытой регистрацией.',
  soon: 'Анонсов пока нет.',
  live: 'Сейчас ничего не идёт.',
  done: 'Завершённых турниров пока нет.',
};

const cal = document.querySelector('[data-cal]');
cal.innerHTML = [...TOURNAMENTS]
  .sort((a, b) => ORDER[a.status] - ORDER[b.status] || (a.date || '9999').localeCompare(b.date || '9999'))
  .map((t) => {
    // есть афиша → маленькая миниатюра, под ней дата мелко (или «дата скоро»); нет афиши → крупное число
    let when = 'дата скоро';
    let day = '—';
    if (t.date) {
      const [y, m, d] = t.date.split('-').map(Number);
      when = `${d} ${MONTHS[m - 1]} ${y}`;
      day = d;
    }
    const date = t.poster
      ? `<img class="cal__thumb" src="${t.poster}" alt="" loading="lazy" /><span class="mono cal__soon">${when}</span>`
      : `<b>${day}</b><span class="mono">${t.date ? when.replace(/^\d+ /, '') : when}</span>`;
    return `<li class="cal__row is-${t.status}" data-s="${t.status}">
      <div class="cal__date">${date}</div>
      <div class="cal__main"><span class="mono">${t.game}</span><h3><a class="cal__link" href="/turnir/?id=${t.id}">${t.title}</a></h3></div>
      <span class="cal__fmt mono">${t.format}</span>
      <span class="cal__status mono"><i></i>${STATUS[t.status]}</span>
      ${t.status === 'reg' ? '<a class="btn btn--small" href="/registraciya/">Подать заявку</a>' : '<span class="cal__gap"></span>'}
    </li>`;
  })
  .join('');

const empty = document.createElement('li');
empty.className = 'cal__empty';
cal.append(empty);
const showEmpty = (f) => {
  empty.hidden = [...cal.querySelectorAll('.cal__row')].some((r) => !r.hidden);
  empty.innerHTML = `<span class="mono">// пусто</span><p>${EMPTY[f]}</p>`;
};
showEmpty('all');

// Фильтр: белая плашка переезжает к выбранной кнопке (Flip), строки перестраиваются
const pill = document.querySelector('.filters__pill');
const buttons = [...document.querySelectorAll('.filters button')];
buttons[0].append(pill);

buttons.forEach((b) =>
  b.addEventListener('click', () => {
    const rows = [...cal.querySelectorAll('.cal__row')];
    const state = Flip.getState([pill, ...rows, empty]);
    buttons.forEach((x) => x.classList.toggle('is-on', x === b));
    b.append(pill);
    rows.forEach((r) => (r.hidden = b.dataset.f !== 'all' && r.dataset.s !== b.dataset.f));
    showEmpty(b.dataset.f);
    Flip.from(state, {
      duration: 0.55, ease: 'power3.inOut', absolute: true,
      onEnter: (els) => gsap.fromTo(els, { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.45, ease: 'power3.out' }),
      onLeave: (els) => gsap.to(els, { opacity: 0, duration: 0.25 }),
      onComplete: () => ScrollTrigger.refresh(),
    });
    // текст пустого состояния всегда «перепечатывается»
    if (!empty.hidden) gsap.from(empty.children, { opacity: 0, y: 10, stagger: 0.06, duration: 0.4 });
  })
);

innerPage(() =>
  gsap.timeline()
    .from('.filters button', { y: 16, opacity: 0, stagger: 0.05, duration: 0.5, ease: 'power3.out' })
    .from('.cal > *', { y: 30, opacity: 0, stagger: 0.06, duration: 0.7, ease: 'power3.out' }, '-=0.2')
);
