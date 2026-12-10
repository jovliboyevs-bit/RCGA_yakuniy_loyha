/* Global search page: repository materials + publications, news, events, institutions (ES module). */
import * as R from './repo.js';
const { esc, setRich } = R;

const GROUPS = [
  ['resources', { uz: 'Bilimlar markazi', en: 'Knowledge Hub', ru: 'Центр знаний' }, 'library.html'],
  ['publications', { uz: 'Nashrlar', en: 'Publications', ru: 'Публикации' }, 'publications.html'],
  ['news', { uz: 'Yangiliklar', en: 'News', ru: 'Новости' }, 'news.html'],
  ['events', { uz: 'Tadbirlar', en: 'Events', ru: 'События' }, 'events.html'],
  ['institutions', { uz: 'Muassasalar', en: 'Institutions', ru: 'Организации' }, 'institutions.html'],
];
const TX = {
  none: { uz: 'Hech narsa topilmadi', en: 'No results found', ru: 'Ничего не найдено' },
  res: { uz: 'natija', en: 'results', ru: 'результатов' },
  hint: { uz: "Qidiruv so'zini kiriting", en: 'Enter a search term', ru: 'Введите поисковый запрос' },
  all: { uz: 'Barchasi', en: 'All', ru: 'Все' },
};
const tt = o => o[R.ulang()] || o.en;
const txt = v => (typeof v === 'object' && v ? (v[R.ulang()] || v.en || v.uz || Object.values(v)[0] || '') : (v || ''));

export function initSearch(scope) {
  const input = document.querySelector('.search-bar input');
  const go = document.getElementById('s-go');
  const box = document.getElementById('s-results'), types = document.getElementById('s-types'), count = document.getElementById('s-count');
  if (!input || !go || !box || !types || !count) return;
  let data = null, active = '', seq = 0;

  const groupOf = g => GROUPS.find(z => z[0] === g);
  function card(g, x) {
    const title = txt(x.title || x.name), sub = txt(x.summary || x.abstract || x.excerpt || x.description || '');
    const href = g === 'publications' ? 'publication-detail.html?id=' + x.id : groupOf(g)[2];
    const attr = g === 'resources' ? ` data-rid="${x.id}" href="#"` : ` href="${esc(href)}"`;
    return `<a${attr} style="display:block;padding:20px 24px;border:1px solid var(--ink-200)"><div style="font-size:12px;color:var(--ink-500);margin-bottom:6px">${esc(tt(groupOf(g)[1]))}</div>`
      + `<div style="font-family:var(--serif);font-size:20px;margin-bottom:6px">${esc(title)}</div><div style="color:var(--ink-600);font-size:14px">${esc(String(sub).slice(0, 220))}</div></a>`;
  }
  function draw() {
    if (!data) { count.textContent = tt(TX.hint); box.textContent = ''; types.textContent = ''; return; }
    setRich(types, `<button class="filter-chip ${!active ? 'active' : ''}" data-g="">${esc(tt(TX.all))} · ${data.total_matches}</button>`
      + GROUPS.map(g => `<button class="filter-chip ${active === g[0] ? 'active' : ''}" data-g="${g[0]}">${esc(tt(g[1]))} · ${(data[g[0]] || []).length}</button>`).join(''));
    let html = '';
    GROUPS.forEach(g => { if (active && active !== g[0]) return; (data[g[0]] || []).forEach(x => { html += card(g[0], x); }); });
    setRich(box, html || `<div class="rp-empty">${esc(tt(TX.none))}</div>`);
    count.textContent = `${data.total_matches} ${tt(TX.res)} — "${data.query}"`;
  }
  async function run() {
    const q = input.value.trim();
    if (!q) { data = null; draw(); return; }
    history.replaceState(history.state, '', '?q=' + encodeURIComponent(q));
    const my = ++seq;
    let res;
    try { res = await R.api('/search', { query: { q, limit: 20 } }); } catch (_) { res = { query: q, total_matches: 0 }; }
    if (my !== seq || !scope.active) return;
    data = res; draw();
  }
  scope.listen(go, 'click', run);
  scope.listen(input, 'keydown', e => { if (e.key === 'Enter') run(); });
  scope.listen(types, 'click', e => { const b = e.target.closest('[data-g]'); if (b) { active = b.dataset.g; draw(); } });
  scope.listen(box, 'click', e => { const a = e.target.closest('[data-rid]'); if (a) { e.preventDefault(); R.openDetail(a.dataset.rid); } });
  scope.listen(window, 'languageChanged', draw);
  input.value = new URLSearchParams(location.search).get('q') || '';
  run();
}
