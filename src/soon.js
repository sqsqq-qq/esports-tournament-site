// Карточка «Ближайший турнир» с афишей — на главной и на странице регистрации.
// Берёт из tournaments.json первый турнир со статусом reg/live/soon, у которого есть poster.
import TOURNAMENTS from './tournaments.json';
import { ENTRY_URL } from './common.js';

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];
const STATUS = { reg: 'Регистрация открыта', live: 'Идёт сейчас', soon: 'Скоро' };

export function fmtDate(t) {
  if (!t.date) return 'Скоро объявим';
  const [y, m, d] = t.date.split('-').map(Number);
  return `${d} ${MONTHS[m - 1]} ${y}`;
}

export const nextTournament = () =>
  TOURNAMENTS.find((t) => t.poster && STATUS[t.status]);

export function renderSoon(el, label = 'Ближайший турнир') {
  const t = nextTournament();
  if (!el || !t) return null;
  const url = `/turnir/?id=${t.id}`;
  el.hidden = false;
  el.innerHTML = `
    <p class="label mono">${label}</p>
    <div class="soon__card" data-up>
      <a class="soon__poster" href="${url}"><img src="${t.poster}" alt="Афиша: ${t.title}" width="1080" height="1080" /></a>
      <div class="soon__info">
        <span class="soon__status mono is-${t.status}"><i></i>${STATUS[t.status]}</span>
        <h2 class="soon__title"><a href="${url}">${t.title}</a></h2>
        <dl class="soon__meta">
          <div><dt class="mono">Игра</dt><dd>${t.game}</dd></div>
          <div><dt class="mono">Формат</dt><dd>${t.format}</dd></div>
          <div><dt class="mono">Дата</dt><dd>${fmtDate(t)}</dd></div>
          <div><dt class="mono">Участие</dt><dd>Бесплатно</dd></div>
        </dl>
        ${t.about ? `<p class="soon__about">${t.about}</p>` : ''}
        <div class="soon__actions">
          ${t.status === 'reg' ? `<a class="btn" href="${ENTRY_URL}" target="_blank" rel="noopener">Подать заявку ↗</a>` : ''}
          <a class="btn btn--ghost" href="/reglament/">Регламент</a>
        </div>
      </div>
    </div>`;
  return t;
}

// Тихая подпись для страницы регистрации: статус + название турнира, без картинки и без ссылки
// (единственная кнопка на странице — лаймовая «Подать заявку»)
export function renderSoonMini(el) {
  const t = nextTournament();
  if (!el || !t) return null;
  el.hidden = false;
  el.innerHTML = `
    <p class="soon-mini">
      <span class="soon__status mono is-${t.status}"><i></i>${STATUS[t.status]}</span>
      <b class="soon-mini__title">${t.title}</b>
    </p>`;
  return t;
}
