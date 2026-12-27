import { gsap, ENTRY_URL } from '../common.js';
import { innerPage } from './inner.js';
import { fmtDate } from '../soon.js';
import TOURNAMENTS from '../tournaments.json';

const STATUS = { reg: 'Регистрация', soon: 'Скоро', live: 'Идёт', done: 'Завершён' };

const id = new URLSearchParams(location.search).get('id');
const t = TOURNAMENTS.find((x) => x.id === id);
const fill = (key, text) => document.querySelectorAll(`[data-t="${key}"]`).forEach((el) => (el.textContent = text));

if (t) {
  fill('game', t.game);
  fill('title', t.title);
  document.title = `${t.title} — Arena CUP`;
  document.querySelector('[data-tinfo]').innerHTML = [
    ['Дата', fmtDate(t)],
    ['Игра', t.game],
    ['Формат', t.format],
    ['Статус', STATUS[t.status]],
  ].map(([k, v]) => `<div><span>${k}</span><b>${v}</b></div>`).join('');

  // Афиша и описание — только у предстоящих турниров (у завершённых есть итоги и фото); кнопка заявки — пока открыта регистрация
  if (t.poster && t.status !== 'done') {
    const box = document.querySelector('[data-tposter]');
    box.hidden = false;
    box.innerHTML = `
      <p class="label mono">01 — О турнире</p>
      <div class="soon__card">
        <a class="soon__poster" href="${t.poster}" target="_blank" rel="noopener"><img src="${t.poster}" alt="Афиша: ${t.title}" width="1080" height="1080" /></a>
        <div class="soon__info">
          ${t.about ? `<p class="soon__about" style="margin-top:0">${t.about}</p>` : ''}
          <div class="soon__actions">
            ${t.status === 'reg' ? `<a class="btn" href="${ENTRY_URL}" target="_blank" rel="noopener">Подать заявку ↗</a>` : ''}
            <a class="btn btn--ghost" href="/reglament/">Регламент</a>
          </div>
        </div>
      </div>`;
  }

  // Итоги и фото нужны только у завершённых турниров
  if (t.status !== 'done') document.querySelectorAll('[data-done-only]').forEach((el) => el.remove());

  // Итоги: results — список имён по местам (1-е, 2-е, 3-е...)
  if (t.results?.length) {
    const podium = `<ol class="podium">${t.results.map((name, i) => `<li><b>${i + 1}</b><strong>${name}</strong><em class="mono">${i + 1} место</em></li>`).join('')}</ol>`;
    // у завершённого турнира с афишей — афиша справа от итогов
    document.querySelector('[data-results]').innerHTML = t.poster && t.status === 'done'
      ? `<div class="res-grid">${podium}<a class="res-poster" href="${t.posterFull || t.poster}" target="_blank" rel="noopener"><img src="${t.poster}" alt="Афиша: ${t.title}" /></a></div>`
      : podium;
    // квадратная афиша ровно по высоте итогов: верх — по первой линии, низ — по последней
    const grid = document.querySelector('.res-grid');
    if (grid) {
      const pod = grid.querySelector('.podium');
      const pos = grid.querySelector('.res-poster');
      const fit = () => (pos.style.width = matchMedia('(max-width: 820px)').matches ? '' : `${pod.offsetHeight}px`);
      new ResizeObserver(fit).observe(pod);
      fit();
    }
  }
  // Фото: photos — файлы лежат в public/turnir/<id>/
  if (t.photos?.length) {
    document.querySelector('[data-photos]').innerHTML =
      `<div class="gallery">${t.photos.map((p) => `<a href="${p.src}" target="_blank" rel="noopener"><img src="${p.src}" alt="${p.alt}" loading="lazy" /></a>`).join('')}</div>`;
  }
} else {
  fill('game', 'Не найден');
  fill('title', 'Турнир не найден');
  document.querySelector('[data-tinfo]').remove();
}

innerPage(() =>
  gsap.timeline().from('.tinfo > div, .tblock .label, .soon__card > *, .podium li, .res-poster, .gallery a', { y: 30, opacity: 0, stagger: 0.07, duration: 0.7, ease: 'power3.out' })
);
