/* RCGA — Regional Knowledge Repository: shared client library.
   Provides API helper (with token refresh), i18n helpers, resource browser and detail view. */
(function () {
  'use strict';
  const API = '/api/v1';
  const UI_LANGS = ['uz', 'ru', 'en'];

  // ---------------------------------------------------------------- i18n
  const UI = {
    search: { en: 'Search by title, author, keyword…', ru: 'Поиск по названию, автору, ключевому слову…', uz: 'Nomi, muallifi yoki kalit so\'z bo\'yicha qidiring…' },
    all_types: { en: 'All types', ru: 'Все типы', uz: 'Barcha turlar' },
    all_themes: { en: 'All themes', ru: 'Все направления', uz: 'Barcha yo\'nalishlar' },
    all_sections: { en: 'All sections', ru: 'Все разделы', uz: 'Barcha bo\'limlar' },
    all_countries: { en: 'All countries', ru: 'Все страны', uz: 'Barcha mamlakatlar' },
    year: { en: 'Year', ru: 'Год', uz: 'Yil' },
    results: { en: 'results', ru: 'результатов', uz: 'natija' },
    load_more: { en: 'Load more', ru: 'Загрузить ещё', uz: 'Yana yuklash' },
    empty_title: { en: 'Nothing published here yet', ru: 'Пока ничего не опубликовано', uz: 'Hozircha materiallar yo\'q' },
    empty_text: { en: 'Materials appear here after universities submit them and a moderator approves them.', ru: 'Материалы появятся здесь после того, как университеты их загрузят, а модератор одобрит.', uz: 'Materiallar universitetlar kiritib, moderator tasdiqlagandan so\'ng shu yerda ko\'rinadi.' },
    download: { en: 'Download / open document', ru: 'Скачать / открыть документ', uz: 'Hujjatni yuklab olish / ochish' },
    open_link: { en: 'Open source link', ru: 'Открыть ссылку на источник', uz: 'Manba havolasini ochish' },
    close: { en: 'Close', ru: 'Закрыть', uz: 'Yopish' },
    theme: { en: 'Thematic area', ru: 'Тематическое направление', uz: 'Tematik yo\'nalish' },
    type: { en: 'Type', ru: 'Тип', uz: 'Turi' },
    section: { en: 'Section', ru: 'Раздел', uz: 'Bo\'lim' },
    country: { en: 'Country', ru: 'Страна', uz: 'Mamlakat' },
    all_institutions: { en: 'All institutions', ru: 'Все организации', uz: 'Barcha muassasalar' },
    institution: { en: 'Institution', ru: 'Организация', uz: 'Muassasa' },
    keywords: { en: 'Keywords', ru: 'Ключевые слова', uz: 'Kalit so\'zlar' },
    attachments: { en: 'Materials', ru: 'Материалы', uz: 'Materiallar' },
    related_ind: { en: 'Related indicators', ru: 'Связанные индикаторы', uz: 'Bog\'liq indikatorlar' },
    views: { en: 'views', ru: 'просмотров', uz: 'ko\'rishlar' },
    downloads: { en: 'downloads', ru: 'загрузок', uz: 'yuklab olishlar' },
    loading: { en: 'Loading…', ru: 'Загрузка…', uz: 'Yuklanmoqda…' },
    error: { en: 'Could not load data. Please try again.', ru: 'Не удалось загрузить данные. Повторите попытку.', uz: 'Ma\'lumotni yuklab bo\'lmadi. Qayta urinib ko\'ring.' },
    summary: { en: 'Summary', ru: 'Краткое описание', uz: 'Qisqacha mazmun' },
    indicators: { en: 'Statistical indicators', ru: 'Статистические индикаторы', uz: 'Statistik indikatorlar' },
    ind_name: { en: 'Indicator', ru: 'Индикатор', uz: 'Indikator' },
    ind_unit: { en: 'Unit', ru: 'Ед. изм.', uz: 'O\'lchov birligi' },
    ind_latest: { en: 'Latest value', ru: 'Последнее значение', uz: 'So\'nggi qiymat' },
    ind_year: { en: 'Year', ru: 'Год', uz: 'Yil' },
    ind_reporting: { en: 'Reporting institutions', ru: 'Отчитавшиеся организации', uz: 'Ma\'lumot bergan muassasalar' },
    ind_empty: { en: 'No statistical indicators have been published for this thematic area yet.', ru: 'Статистические индикаторы по этому направлению ещё не опубликованы.', uz: 'Bu yo\'nalish bo\'yicha statistik indikatorlar hali e\'lon qilinmagan.' },
    ind_none_defined: { en: 'A separate indicator list has not been provided for this area.', ru: 'Отдельный перечень индикаторов для этого направления не предоставлен.', uz: 'Bu yo\'nalish uchun alohida indikatorlar ro\'yxati berilmagan.' },
    sum: { en: 'total', ru: 'сумма', uz: 'jami' },
    average: { en: 'average', ru: 'среднее', uz: 'o\'rtacha' },
    st_draft: { en: 'Draft', ru: 'Черновик', uz: 'Qoralama' },
    st_pending: { en: 'Pending review', ru: 'На проверке', uz: 'Tekshiruvda' },
    st_published: { en: 'Published', ru: 'Опубликовано', uz: 'E\'lon qilingan' },
    st_hidden: { en: 'Hidden', ru: 'Скрыто', uz: 'Yashirilgan' },
    st_rejected: { en: 'Rejected', ru: 'Отклонено', uz: 'Rad etilgan' },
    kind_pdf: { en: 'PDF', ru: 'PDF', uz: 'PDF' }, kind_image: { en: 'Image', ru: 'Изображение', uz: 'Rasm' },
    kind_video: { en: 'Video', ru: 'Видео', uz: 'Video' }, kind_dataset: { en: 'Dataset', ru: 'Набор данных', uz: 'Ma\'lumotlar to\'plami' },
    kind_link: { en: 'Link', ru: 'Ссылка', uz: 'Havola' }, kind_document: { en: 'Document', ru: 'Документ', uz: 'Hujjat' },
  };

  function lang() { try { return localStorage.getItem('rcga_lang') || 'uz'; } catch (_) { return 'uz'; } }
  function ulang() { const l = lang(); return UI_LANGS.includes(l) ? l : 'en'; }
  function t(key) { const e = UI[key]; return e ? (e[ulang()] || e.en) : key; }
  function L(o) { if (!o) return ''; if (typeof o === 'string') return o; return o[ulang()] || o.en || o.ru || o.uz || ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c])); }
  function safeUrl(u) { return /^(https?:\/\/|\/uploads\/)/i.test(u || '') ? u : '#'; }

  // ---------------------------------------------------------------- auth + api
  function token() { try { return localStorage.getItem('rcga_token'); } catch (_) { return null; } }
  function getUser() { try { return JSON.parse(localStorage.getItem('rcga_user') || 'null'); } catch (_) { return null; } }
  function roleOf(u) { return String((u || getUser() || {}).role || '').toUpperCase().replace(/[\s_]/g, ''); }
  function isStaff(u) { return ['SUPERADMIN', 'MODERATOR', 'CONTENTEDITOR'].includes(roleOf(u)); }
  function canContribute(u) { return isStaff(u) || ['UNIVERSITY', 'RESEARCHER'].includes(roleOf(u)); }

  let refreshing = null;
  async function refreshSession() {
    const rt = localStorage.getItem('rcga_refresh');
    if (!rt) return false;
    if (!refreshing) {
      refreshing = fetch(API + '/auth/refresh', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ refresh_token: rt }) })
        .then(async r => {
          if (!r.ok) return false;
          const d = await r.json();
          localStorage.setItem('rcga_token', d.access_token);
          localStorage.setItem('rcga_refresh', d.refresh_token);
          localStorage.setItem('rcga_user', JSON.stringify(d.user));
          return true;
        }).catch(() => false).finally(() => { setTimeout(() => { refreshing = null; }, 0); });
    }
    return refreshing;
  }

  async function api(path, opts) {
    opts = opts || {};
    const doFetch = () => {
      const url = new URL(API + path, window.location.origin);
      if ((opts.method || 'GET') === 'GET' && !url.searchParams.has('lang')) url.searchParams.set('lang', lang());
      Object.entries(opts.query || {}).forEach(([k, v]) => { if (v !== '' && v != null) url.searchParams.set(k, v); });
      const headers = {};
      const tk = token();
      if (tk) headers.Authorization = 'Bearer ' + tk;
      let body;
      if (opts.form) body = opts.form;
      else if (opts.body !== undefined) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(opts.body); }
      return fetch(url, { method: opts.method || 'GET', headers, body });
    };
    let res = await doFetch();
    if (res.status === 401 && token() && await refreshSession()) res = await doFetch();
    if (!res.ok) {
      let d = res.statusText;
      try { const j = await res.json(); d = j.detail || d; } catch (_) { /* ignore */ }
      if (Array.isArray(d)) d = d.map(x => x.msg || JSON.stringify(x)).join('; ');
      const err = new Error(typeof d === 'string' ? d : JSON.stringify(d));
      err.status = res.status;
      throw err;
    }
    return res.json();
  }

  // ---------------------------------------------------------------- catalog helpers
  let catalogP = null;
  function getCatalog() { return catalogP || (catalogP = api('/catalog')); }
  function refreshCatalog() { catalogP = null; return getCatalog(); }
  const bySlug = (arr, slug) => (arr || []).find(x => x.slug === slug);
  function themeLabel(cat, slug) { const x = bySlug(cat.themes, slug); return x ? L(x.label) : ''; }
  function themeIndex(cat, slug) { return cat.themes.findIndex(x => x.slug === slug) + 1; }
  function sectionLabel(cat, slug) { const x = bySlug(cat.sections, slug); return x ? L(x.label) : slug; }
  function typeLabel(cat, section, type) { const s = bySlug(cat.sections, section); const x = s && s.types.find(y => y.value === type); return x ? L(x.label) : ''; }
  function optionLabel(cat, section, key, value) {
    const s = bySlug(cat.sections, section); const f = s && s.fields.find(y => y.key === key);
    const o = f && (f.options || []).find(z => z.value === value); return o ? L(o.label) : value;
  }
  function statusLabel(s) { return t('st_' + s); }

  // ---------------------------------------------------------------- toast
  function toast(msg, isErr) {
    const el = document.createElement('div');
    el.className = 'cab-toast' + (isErr ? ' err' : '');
    el.setAttribute('translate', 'no');
    el.setAttribute('role', 'status');
    el.textContent = msg;
    document.body.appendChild(el);
    setTimeout(() => el.remove(), isErr ? 6000 : 3500);
  }

  // ---------------------------------------------------------------- cards
  const KEY_FIELD = { 'research': 'authors', 'csa-just-transition': 'target_users', 'good-practices': 'country_region',
    'national-strategies': 'responsible_body', 'training': 'university', 'services': 'university', 'startups': 'university', 'policy-finance': 'issuing_body' };
  const TAG_FIELD = { 'startups': 'stage', 'national-strategies': 'implementation_status', 'training': 'delivery_format' };
  const FALLBACK_TEXT = { 'research': 'recommendations', 'csa-just-transition': 'recommended_practices', 'good-practices': 'results', 'national-strategies': 'objectives',
    'training': 'learning_objectives', 'services': 'services_offered', 'startups': 'product_service', 'policy-finance': 'scope' };

  function cardHTML(cat, r) {
    const d = r.data || {};
    const typeTxt = typeLabel(cat, r.section, r.resource_type) || sectionLabel(cat, r.section);
    const meta = [themeLabel(cat, r.theme), r.year, r.country].filter(Boolean).map(esc).join('</span><span>');
    const excerpt = r.summary || d[FALLBACK_TEXT[r.section]] || '';
    const foot = d[KEY_FIELD[r.section]] || r.institution || '';
    const tagKey = TAG_FIELD[r.section];
    const tag = tagKey && d[tagKey] ? `<div class="rp-tags"><span class="rp-tag gold">${esc(optionLabel(cat, r.section, tagKey, d[tagKey]))}</span></div>` : '';
    const img = r.cover_image ? `<img src="${esc(safeUrl(r.cover_image))}" alt="" loading="lazy">` : `<div class="rp-ph" aria-hidden="true">${esc((r.title || 'R').trim().charAt(0).toUpperCase())}</div>`;
    return `<button type="button" class="rp-card" data-id="${r.id}" aria-label="${esc(r.title)}">
      <div class="rp-card-img">${img}<span class="rp-badge">${esc(typeTxt)}</span></div>
      <div class="rp-card-body">
        <div class="rp-meta">${meta ? `<span>${meta}</span>` : ''}</div>
        <h4>${esc(r.title)}</h4>
        ${excerpt ? `<p>${esc(excerpt)}</p>` : ''}
        ${tag}
        <div class="rp-card-foot"><span>${esc(foot)}</span><span aria-hidden="true">→</span></div>
      </div></button>`;
  }

  // ---------------------------------------------------------------- detail
  async function openDetail(id) {
    const cat = await getCatalog();
    const prevFocus = document.activeElement;
    const ov = document.createElement('div');
    ov.className = 'rp-overlay';
    ov.setAttribute('translate', 'no');
    ov.innerHTML = `<div class="rp-modal" role="dialog" aria-modal="true"><button class="rp-close" aria-label="${esc(t('close'))}">×</button><p class="rp-muted">${esc(t('loading'))}</p></div>`;
    document.body.appendChild(ov);
    document.body.style.overflow = 'hidden';
    const modal = ov.firstChild;
    const close = () => { ov.remove(); document.body.style.overflow = ''; document.removeEventListener('keydown', onKey); if (prevFocus && prevFocus.focus) prevFocus.focus(); };
    const onKey = e => { if (e.key === 'Escape') close(); };
    document.addEventListener('keydown', onKey);
    ov.addEventListener('click', e => { if (e.target === ov) close(); });
    modal.querySelector('.rp-close').onclick = close;
    modal.querySelector('.rp-close').focus();
    try {
      const r = await api('/resources/' + id);
      const sec = bySlug(cat.sections, r.section);
      const rows = [];
      if (r.theme) rows.push([t('theme'), themeLabel(cat, r.theme)]);
      if (r.institution) rows.push([t('institution'), r.institution]);
      if (r.year) rows.push([t('year'), r.year]);
      if (r.country) rows.push([t('country'), r.country]);
      (sec ? sec.fields : []).forEach(f => {
        let v = (r.data || {})[f.key];
        if (v === undefined || v === '') return;
        if (f.type === 'select') v = optionLabel(cat, r.section, f.key, v);
        rows.push([L(f.label) + (f.unit ? ' (' + f.unit + ')' : ''), v]);
      });
      const atts = (r.attachments || []).map(a => {
        const u = esc(safeUrl(a.url)), name = esc(a.name || a.url);
        if (a.kind === 'image') return `<div><img class="rp-media" src="${u}" alt="${name}" loading="lazy"></div>`;
        if (a.kind === 'video') return `<div><video class="rp-media" src="${u}" controls preload="metadata"></video></div>`;
        return `<div class="cab-file"><span class="k">${esc(t('kind_' + a.kind))}</span><a class="nm" href="${u}" target="_blank" rel="noopener noreferrer">${name}</a></div>`;
      }).join('');
      let relInd = '';
      if ((r.indicator_ids || []).length) {
        try {
          const inds = await api('/indicators', { query: { theme: r.theme } });
          const set = inds.filter(i => r.indicator_ids.includes(i.id));
          if (set.length) relInd = `<h3 style="margin-top:24px">${esc(t('related_ind'))}</h3><div class="rp-tags">${set.map(i => `<span class="rp-tag"><span class="rp-ind-code">${esc(i.code)}</span> ${esc(i.name)}</span>`).join('')}</div>`;
        } catch (_) { /* optional */ }
      }
      modal.innerHTML = `<button class="rp-close" aria-label="${esc(t('close'))}">×</button>
        <div class="rp-tags"><span class="rp-tag">${esc(sectionLabel(cat, r.section))}</span>${r.resource_type ? `<span class="rp-tag gold">${esc(typeLabel(cat, r.section, r.resource_type))}</span>` : ''}${r.status !== 'published' ? `<span class="rp-status ${esc(r.status)}">${esc(statusLabel(r.status))}</span>` : ''}</div>
        <h2>${esc(r.title)}</h2>
        ${r.summary ? `<p class="lead" style="white-space:pre-line">${esc(r.summary)}</p>` : ''}
        ${r.cover_image ? `<img class="rp-media" src="${esc(safeUrl(r.cover_image))}" alt="">` : ''}
        <dl class="rp-dl">${rows.map(([k, v]) => `<dt>${esc(k)}</dt><dd>${esc(v)}</dd>`).join('')}</dl>
        ${(r.keywords || []).length ? `<div class="rp-tags" aria-label="${esc(t('keywords'))}">${r.keywords.map(k => `<span class="rp-tag gray">${esc(k)}</span>`).join('')}</div>` : ''}
        ${relInd}
        ${atts ? `<h3 style="margin-top:24px">${esc(t('attachments'))}</h3><div class="cab-files">${atts}</div>` : ''}
        <div class="rp-actions" style="margin-top:24px">
          ${r.file_url ? `<a class="btn btn-primary btn-sm" data-dl="1" href="${esc(safeUrl(r.file_url))}" target="_blank" rel="noopener noreferrer">${esc(t('download'))}</a>` : ''}
          ${r.external_url ? `<a class="btn btn-outline btn-sm" href="${esc(safeUrl(r.external_url))}" target="_blank" rel="noopener noreferrer">${esc(t('open_link'))}</a>` : ''}
        </div>
        <p class="rp-muted" style="margin-top:18px;font-size:12px">${r.views_count} ${esc(t('views'))} · ${r.downloads_count} ${esc(t('downloads'))}</p>`;
      modal.querySelector('.rp-close').onclick = close;
      modal.querySelector('.rp-close').focus();
      const dl = modal.querySelector('[data-dl]');
      if (dl) dl.addEventListener('click', () => { api('/resources/' + r.id + '/download', { method: 'POST' }).catch(() => {}); });
    } catch (e) {
      modal.innerHTML = `<button class="rp-close" aria-label="${esc(t('close'))}">×</button><p>${esc(e.message || t('error'))}</p>`;
      modal.querySelector('.rp-close').onclick = close;
    }
  }

  // ---------------------------------------------------------------- browser (filters + grid)
  async function mountBrowser(root, opts) {
    opts = Object.assign({ section: null, theme: null, pageSize: 12, sectionChips: false, showTheme: true }, opts || {});
    const cat = await getCatalog();
    const params = new URLSearchParams(location.search);
    const st = { q: params.get('q') || '', type: params.get('type') || '', theme: opts.theme || params.get('theme') || '',
      section: opts.section || params.get('section') || '', year: params.get('year') || '', country: params.get('country') || '', inst: params.get('institution_id') || '', page: 1 };
    let insts = [];
    try { const ir = await api('/institutions', { query: { size: 100 } }); insts = (ir.items || ir || []).filter(i => i && i.id); } catch (_) { /* filter hidden if unavailable */ }
    let stats = { sections: {} }, items = [], total = 0, pages = 1, loading = false, seq = 0;
    try { stats = await api('/resources/stats'); } catch (_) { /* optional */ }

    function typeOptions() {
      const s = bySlug(cat.sections, st.section);
      if (!s || s.types.length < 2) return '';
      return `<option value="">${esc(t('all_types'))}</option>` + s.types.map(x => `<option value="${esc(x.value)}" ${st.type === x.value ? 'selected' : ''}>${esc(L(x.label))}</option>`).join('');
    }
    function shell() {
      const showType = typeOptions() !== '';
      root.innerHTML = `
        ${opts.sectionChips ? `<div class="rp-chips" role="tablist">
          <button class="rp-chip ${!st.section ? 'active' : ''}" data-sec="">${esc(t('all_sections'))}<small>${stats.total || 0}</small></button>
          ${cat.sections.map(s => `<button class="rp-chip ${st.section === s.slug ? 'active' : ''}" data-sec="${esc(s.slug)}">${esc(L(s.label))}<small>${(stats.sections || {})[s.slug] || 0}</small></button>`).join('')}</div>` : ''}
        <div class="rp-toolbar">
          <input type="search" id="rp-q" placeholder="${esc(t('search'))}" aria-label="${esc(t('search'))}" value="${esc(st.q)}">
          ${showType ? `<select id="rp-type" aria-label="${esc(t('type'))}">${typeOptions()}</select>` : '<span></span>'}
          ${opts.showTheme && !opts.theme ? `<select id="rp-theme" aria-label="${esc(t('theme'))}"><option value="">${esc(t('all_themes'))}</option>${cat.themes.map(x => `<option value="${esc(x.slug)}" ${st.theme === x.slug ? 'selected' : ''}>${esc(L(x.label))}</option>`).join('')}</select>` : '<span></span>'}
          <input type="number" id="rp-year" min="1900" max="2100" placeholder="${esc(t('year'))}" aria-label="${esc(t('year'))}" value="${esc(st.year)}">
          <select id="rp-country" aria-label="${esc(t('country'))}"><option value="">${esc(t('all_countries'))}</option>${cat.countries.map(c => `<option ${st.country === c ? 'selected' : ''}>${esc(c)}</option>`).join('')}</select>
          ${insts.length ? `<select id="rp-inst" aria-label="${esc(t('institution'))}"><option value="">${esc(t('all_institutions'))}</option>${insts.map(i => `<option value="${i.id}" ${String(st.inst) === String(i.id) ? 'selected' : ''}>${esc(typeof i.name === 'object' ? L(i.name) : i.name)}</option>`).join('')}</select>` : ''}
        </div>
        <div class="rp-count" id="rp-count" aria-live="polite"></div>
        <div class="rp-grid" id="rp-grid"></div>
        <div style="text-align:center;margin-top:40px" id="rp-more"></div>`;
      bind();
    }
    function bind() {
      let timer;
      const q = root.querySelector('#rp-q');
      q.addEventListener('input', () => { clearTimeout(timer); timer = setTimeout(() => { st.q = q.value.trim(); reset(); }, 300); });
      [['#rp-type', 'type'], ['#rp-theme', 'theme'], ['#rp-country', 'country'], ['#rp-inst', 'inst']].forEach(([sel, key]) => {
        const el = root.querySelector(sel); if (el) el.addEventListener('change', () => { st[key] = el.value; reset(); });
      });
      const yr = root.querySelector('#rp-year'); let yt;
      yr.addEventListener('input', () => { clearTimeout(yt); yt = setTimeout(() => { st.year = yr.value; reset(); }, 400); });
      root.querySelectorAll('[data-sec]').forEach(b => b.addEventListener('click', () => { st.section = b.dataset.sec; st.type = ''; shell(); reset(); }));
      root.querySelector('#rp-grid').addEventListener('click', e => { const c = e.target.closest('.rp-card'); if (c) openDetail(c.dataset.id); });
    }
    async function load() {
      if (loading) return; loading = true;
      const my = ++seq;
      const grid = root.querySelector('#rp-grid');
      if (st.page === 1) grid.innerHTML = `<p class="rp-muted">${esc(t('loading'))}</p>`;
      try {
        const res = await api('/resources', { query: { section: st.section, type: st.type, theme: st.theme, year: st.year, country: st.country, institution_id: st.inst, q: st.q, page: st.page, size: opts.pageSize } });
        if (my !== seq) return;
        items = st.page === 1 ? res.items : items.concat(res.items);
        total = res.total; pages = res.pages;
        render();
      } catch (e) {
        grid.innerHTML = `<div class="rp-empty" style="grid-column:1/-1">${esc(e.message || t('error'))}</div>`;
      } finally { loading = false; }
    }
    function render() {
      const grid = root.querySelector('#rp-grid');
      root.querySelector('#rp-count').textContent = total + ' ' + t('results');
      grid.innerHTML = items.length ? items.map(r => cardHTML(cat, r)).join('')
        : `<div class="rp-empty" style="grid-column:1/-1"><strong>${esc(t('empty_title'))}</strong>${esc(t('empty_text'))}</div>`;
      root.querySelector('#rp-more').innerHTML = st.page < pages ? `<button class="btn btn-outline" id="rp-more-btn">${esc(t('load_more'))}</button>` : '';
      const mb = root.querySelector('#rp-more-btn'); if (mb) mb.onclick = () => { st.page++; load(); };
    }
    function reset() { st.page = 1; load(); }
    shell(); load();
    window.addEventListener('languageChanged', () => { shell(); reset(); });
  }

  window.RCGA_REPO = { API, api, t, L, esc, safeUrl, lang, ulang, token, getUser, roleOf, isStaff, canContribute, refreshSession, getCatalog, refreshCatalog, themeLabel, themeIndex,
    sectionLabel, typeLabel, optionLabel, statusLabel, toast, cardHTML, openDetail, mountBrowser, UI };
})();
