/* Thematic area page: statistical indicators + related repository materials. */
import * as R from './repo.js';
const { esc, setRich } = R;

export async function initTheme(scope) {
  const slug = new URLSearchParams(location.search).get('t');
  const cat = await R.getCatalog();
  const theme = cat.themes.find(x => x.slug === slug);

  const TXT = {
    resources: { en: 'Knowledge repository materials', ru: 'Материалы репозитория знаний', uz: 'Bilimlar markazi materiallari' },
    updated: { en: 'values from', ru: 'значений от', uz: 'ta qiymat' },
  };
  const tt = k => TXT[k][R.ulang()] || TXT[k].en;

  function fmt(v) { return v == null ? '—' : Number(v).toLocaleString(R.ulang() === 'en' ? 'en-US' : 'ru-RU', { maximumFractionDigits: 2 }); }

  function renderList() {
    setRich(document.getElementById('th-list'), `<div class="th-themes">${cat.themes.map((x, i) =>
      `<a class="th-theme" href="theme.html?t=${esc(x.slug)}"><span class="n">${i + 1}.</span><span class="t">${esc(R.L(x.label))}</span></a>`).join('')}</div>`);
  }

  async function renderIndicators() {
    const box = document.getElementById('th-ind');
    if (!theme.has_indicators) {
      setRich(box, `<h2 class="th-sec-title">${esc(R.t('indicators'))}</h2><div class="rp-empty">${esc(R.t('ind_none_defined'))}</div>`);
      return;
    }
    setRich(box, `<h2 class="th-sec-title">${esc(R.t('indicators'))}</h2><p class="rp-muted">${esc(R.t('loading'))}</p>`);
    try {
      const rows = await R.api('/indicators/summary', { query: { theme: slug } });
      if (!rows.length) { setRich(box, `<h2 class="th-sec-title">${esc(R.t('indicators'))}</h2><div class="rp-empty">${esc(R.t('ind_empty'))}</div>`); return; }
      setRich(box, `<h2 class="th-sec-title">${esc(R.t('indicators'))}</h2>
        <div class="rp-table-wrap"><table class="rp-table"><thead><tr>
          <th>${esc(R.t('ind_name'))}</th><th>${esc(R.t('ind_unit'))}</th><th style="text-align:right">${esc(R.t('ind_latest'))}</th><th>${esc(R.t('ind_year'))}</th><th>${esc(R.t('ind_reporting'))}</th>
        </tr></thead><tbody>${rows.map(i => {
          const latest = i.values.filter(v => v.year === i.latest_year);
          const det = i.values.length ? `<details><summary class="rp-linkbtn">${i.values.length}</summary><table class="rp-table"><tbody>${i.values.map(v =>
            `<tr><td>${esc(v.institution || '')}</td><td>${esc(v.country || '')}</td><td>${esc(v.year)}${v.period !== 'annual' ? ' ' + esc(v.period) : ''}</td><td class="num">${fmt(v.value)}</td></tr>`).join('')}</tbody></table></details>` : '—';
          return `<tr><td><span class="rp-ind-code">${esc(i.code)}</span> ${esc(i.name)}</td><td>${esc(i.unit || '')}</td>
            <td class="num">${i.aggregate == null ? '—' : fmt(i.aggregate) + ` <small class="rp-muted">(${esc(R.t(i.aggregate_kind === 'average' ? 'average' : 'sum'))})</small>`}</td>
            <td>${esc(i.latest_year || '—')}</td><td>${latest.length} · ${det}</td></tr>`;
        }).join('')}</tbody></table></div>`);
    } catch (e) { setRich(box, `<div class="rp-empty">${esc(e.message || R.t('error'))}</div>`); }
  }

  function render() {
    if (!theme) { renderList(); return; }
    document.title = R.L(theme.label) + ' — RCGA';
    document.getElementById('th-num').textContent = String(R.themeIndex(cat, slug)).padStart(2, '0') + ' / ' + String(cat.themes.length).padStart(2, '0');
    const h1 = document.getElementById('th-title'); h1.textContent = R.L(theme.label);
    ['uz', 'en', 'ru'].forEach(l => h1.removeAttribute('data-' + l)); // dynamic title, controlled by catalog labels
    const lead = document.getElementById('th-lead');
    ['uz', 'en', 'ru'].forEach(l => lead.removeAttribute('data-' + l));
    lead.textContent = ({ en: 'Statistical indicators entered by partner universities and knowledge materials for this thematic area.',
      ru: 'Статистические индикаторы, внесённые университетами-партнёрами, и материалы знаний по этому направлению.',
      uz: 'Hamkor universitetlar kiritgan statistik indikatorlar va ushbu yo\'nalish bo\'yicha bilim materiallari.' })[R.ulang()] || '';
    const rt = document.getElementById('th-res-title'); rt.hidden = false; rt.textContent = tt('resources');
    renderIndicators();
  }

  render();
  if (theme) R.mountBrowser(document.getElementById('repo-root'), { theme: slug, sectionChips: true, pageSize: 9, scope });
  scope.listen(window, 'languageChanged', render);
}
