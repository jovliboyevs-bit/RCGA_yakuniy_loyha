/* RCGA — university data-entry cabinet + moderation. */
(async function () {
  'use strict';
  const R = window.RCGA_REPO, esc = R.esc, root = document.getElementById('cab-root');
  const CL = ['en', 'ru', 'uz'];

  // ---------------------------------------------------------------- strings
  const S = {
    login_needed: { en: 'Please sign in with your university account to continue.', ru: 'Войдите с учётной записью университета, чтобы продолжить.', uz: 'Davom etish uchun universitet hisobingiz bilan tizimga kiring.' },
    login: { en: 'Sign in', ru: 'Войти', uz: 'Kirish' },
    no_access: { en: 'Your account does not have data-entry rights. University accounts are created by the RCGA administrator.', ru: 'У вашей учётной записи нет прав на ввод данных. Учётные записи университетов создаёт администратор RCGA.', uz: 'Hisobingizda ma\'lumot kiritish huquqi yo\'q. Universitet hisoblarini RCGA administratori yaratadi.' },
    no_inst: { en: 'Your account is not linked to an institution yet. Ask the administrator to link it — indicator values are stored per institution.', ru: 'Ваша учётная запись ещё не привязана к организации. Попросите администратора привязать её — значения индикаторов хранятся по организациям.', uz: 'Hisobingiz hali muassasaga biriktirilmagan. Administratordan biriktirishni so\'rang — indikator qiymatlari muassasa kesimida saqlanadi.' },
    tab_entries: { en: 'My entries', ru: 'Мои записи', uz: 'Mening yozuvlarim' },
    tab_new: { en: 'New entry', ru: 'Новая запись', uz: 'Yangi yozuv' },
    tab_ind: { en: 'Indicators', ru: 'Индикаторы', uz: 'Indikatorlar' },
    tab_review: { en: 'Review queue', ru: 'Очередь проверки', uz: 'Tekshiruv navbati' },
    tab_setup: { en: 'Indicator setup', ru: 'Настройка индикаторов', uz: 'Indikatorlarni sozlash' },
    tab_catalog: { en: 'Categories & fields', ru: 'Категории и поля', uz: 'Kategoriya va maydonlar' },
    cat_types: { en: 'Categories (types)', ru: 'Категории (типы)', uz: 'Kategoriyalar (turlar)' },
    cat_fields: { en: 'Form fields', ru: 'Поля формы', uz: 'Forma maydonlari' },
    cat_add_type: { en: 'Add category', ru: 'Добавить категорию', uz: 'Kategoriya qo\'shish' },
    cat_add_field: { en: 'Add form field', ru: 'Добавить поле формы', uz: 'Forma maydoni qo\'shish' },
    cat_code: { en: 'Code (latin, a-z 0-9 _)', ru: 'Код (латиница, a-z 0-9 _)', uz: 'Kod (lotin, a-z 0-9 _)' },
    cat_name: { en: 'Name', ru: 'Название', uz: 'Nomi' },
    cat_builtin: { en: 'built-in', ru: 'встроенное', uz: 'o\'rnatilgan' },
    cat_custom: { en: 'added by admin', ru: 'добавлено админом', uz: 'admin qo\'shgan' },
    cat_translatable: { en: 'Enter per language (EN/RU/UZ)', ru: 'Вводить по языкам (EN/RU/UZ)', uz: 'Tillar bo\'yicha kiritish (EN/RU/UZ)' },
    cat_required: { en: 'Required', ru: 'Обязательное', uz: 'Majburiy' },
    cat_options: { en: 'Options, one per line: code|EN|RU|UZ', ru: 'Варианты, по одному в строке: код|EN|RU|UZ', uz: 'Variantlar, har qatorda bittadan: kod|EN|RU|UZ' },
    cat_ind: { en: 'Linked indicator code (optional)', ru: 'Код связанного индикатора (необязательно)', uz: 'Bog\'liq indikator kodi (ixtiyoriy)' },
    cat_note: { en: 'Removing a custom item only hides it from forms; values already entered are kept.', ru: 'Удаление добавленного элемента лишь скрывает его из форм; уже введённые значения сохраняются.', uz: 'Qo\'shilgan elementni o\'chirish uni formalardan yashiradi; kiritilgan qiymatlar saqlanadi.' },
    ft_text: { en: 'text', ru: 'текст', uz: 'matn' }, ft_textarea: { en: 'long text', ru: 'длинный текст', uz: 'uzun matn' }, ft_number: { en: 'number', ru: 'число', uz: 'son' },
    ft_date: { en: 'date', ru: 'дата', uz: 'sana' }, ft_url: { en: 'link', ru: 'ссылка', uz: 'havola' }, ft_select: { en: 'choice list', ru: 'список выбора', uz: 'tanlov ro\'yxati' },
    linked_ind: { en: 'Linked indicator', ru: 'Связанный индикатор', uz: 'Bog\'liq indikator' },
    tab_accounts: { en: 'Accounts', ru: 'Аккаунты', uz: 'Hisoblar' },
    section: { en: 'Library section', ru: 'Раздел библиотеки', uz: 'Kutubxona bo\'limi' },
    type: { en: 'Type', ru: 'Тип', uz: 'Turi' },
    theme: { en: 'Thematic area', ru: 'Тематическое направление', uz: 'Tematik yo\'nalish' },
    choose: { en: '— choose —', ru: '— выберите —', uz: '— tanlang —' },
    year: { en: 'Year', ru: 'Год', uz: 'Yil' },
    country: { en: 'Country', ru: 'Страна', uz: 'Mamlakat' },
    title: { en: 'Title', ru: 'Название', uz: 'Nomi' },
    summary: { en: 'Summary', ru: 'Краткое описание', uz: 'Qisqacha mazmun' },
    keywords: { en: 'Keywords (comma separated)', ru: 'Ключевые слова (через запятую)', uz: 'Kalit so\'zlar (vergul bilan)' },
    main_file: { en: 'Main document (PDF / DOCX)', ru: 'Основной документ (PDF / DOCX)', uz: 'Asosiy hujjat (PDF / DOCX)' },
    cover: { en: 'Cover image', ru: 'Обложка', uz: 'Muqova rasmi' },
    ext_link: { en: 'External link / DOI URL', ru: 'Внешняя ссылка / DOI', uz: 'Tashqi havola / DOI' },
    attach: { en: 'Additional materials (PDF, image, video, dataset)', ru: 'Дополнительные материалы (PDF, изображение, видео, набор данных)', uz: 'Qo\'shimcha materiallar (PDF, rasm, video, ma\'lumotlar to\'plami)' },
    add_file: { en: 'Upload file', ru: 'Загрузить файл', uz: 'Fayl yuklash' },
    add_link: { en: 'Add link', ru: 'Добавить ссылку', uz: 'Havola qo\'shish' },
    rel_ind: { en: 'Related indicators', ru: 'Связанные индикаторы', uz: 'Bog\'liq indikatorlar' },
    save_draft: { en: 'Save draft', ru: 'Сохранить черновик', uz: 'Qoralamani saqlash' },
    submit: { en: 'Submit for review', ru: 'Отправить на проверку', uz: 'Tekshiruvga yuborish' },
    publish: { en: 'Publish', ru: 'Опубликовать', uz: 'E\'lon qilish' },
    cancel: { en: 'Cancel', ru: 'Отмена', uz: 'Bekor qilish' },
    saved: { en: 'Saved', ru: 'Сохранено', uz: 'Saqlandi' },
    submitted: { en: 'Sent to the moderator for review', ru: 'Отправлено модератору на проверку', uz: 'Moderatorga tekshiruv uchun yuborildi' },
    published: { en: 'Published', ru: 'Опубликовано', uz: 'E\'lon qilindi' },
    edit: { en: 'Edit', ru: 'Изменить', uz: 'Tahrirlash' },
    view: { en: 'View', ru: 'Открыть', uz: 'Ko\'rish' },
    del: { en: 'Delete', ru: 'Удалить', uz: 'O\'chirish' },
    confirm_del: { en: 'Delete this entry permanently?', ru: 'Удалить запись безвозвратно?', uz: 'Yozuv butunlay o\'chirilsinmi?' },
    empty_entries: { en: 'You have no entries yet. Use “New entry” to add the first one.', ru: 'Записей пока нет. Нажмите «Новая запись», чтобы добавить первую.', uz: 'Hozircha yozuvlar yo\'q. Birinchisini qo\'shish uchun «Yangi yozuv» tugmasini bosing.' },
    all_status: { en: 'All statuses', ru: 'Все статусы', uz: 'Barcha holatlar' },
    translations: { en: 'Languages', ru: 'Языки', uz: 'Tillar' },
    reviewer_note: { en: 'Moderator note', ru: 'Комментарий модератора', uz: 'Moderator izohi' },
    missing_title: { en: 'Enter the title in at least one language.', ru: 'Введите название хотя бы на одном языке.', uz: 'Nomni kamida bitta tilda kiriting.' },
    choose_theme: { en: 'Choose a thematic area to enter indicator values.', ru: 'Выберите направление для ввода значений индикаторов.', uz: 'Indikator qiymatlarini kiritish uchun yo\'nalishni tanlang.' },
    period: { en: 'Period', ru: 'Период', uz: 'Davr' },
    annual: { en: 'Annual', ru: 'Год', uz: 'Yillik' },
    value: { en: 'Value', ru: 'Значение', uz: 'Qiymat' },
    note: { en: 'Note / source', ru: 'Примечание / источник', uz: 'Izoh / manba' },
    unit: { en: 'Unit', ru: 'Ед.', uz: 'Birlik' },
    indicator: { en: 'Indicator', ru: 'Индикатор', uz: 'Indikator' },
    status: { en: 'Status', ru: 'Статус', uz: 'Holat' },
    no_indicators: { en: 'No indicators are defined for this area yet. A moderator adds them in “Indicator setup” (or by CSV import).', ru: 'Для этого направления индикаторы ещё не заданы. Модератор добавляет их во вкладке «Настройка индикаторов» (или импортом CSV).', uz: 'Bu yo\'nalish uchun indikatorlar hali kiritilmagan. Moderator ularni «Indikatorlarni sozlash» bo\'limida (yoki CSV import orqali) qo\'shadi.' },
    no_ind_theme: { en: 'No separate indicator list was provided for this thematic area.', ru: 'Отдельный перечень индикаторов для этого направления не предоставлен.', uz: 'Bu yo\'nalish uchun alohida indikatorlar ro\'yxati berilmagan.' },
    approve: { en: 'Approve', ru: 'Одобрить', uz: 'Tasdiqlash' },
    reject: { en: 'Reject', ru: 'Отклонить', uz: 'Rad etish' },
    hide: { en: 'Hide', ru: 'Скрыть', uz: 'Yashirish' },
    unhide: { en: 'Show', ru: 'Показать', uz: 'Ko\'rsatish' },
    reason: { en: 'Reason (shown to the author):', ru: 'Причина (увидит автор):', uz: 'Sabab (muallifga ko\'rsatiladi):' },
    nothing_review: { en: 'Nothing to review.', ru: 'Нечего проверять.', uz: 'Tekshiriladigan narsa yo\'q.' },
    resources: { en: 'Library entries', ru: 'Материалы библиотеки', uz: 'Kutubxona materiallari' },
    ind_values: { en: 'Indicator values', ru: 'Значения индикаторов', uz: 'Indikator qiymatlari' },
    approve_sel: { en: 'Approve selected', ru: 'Одобрить выбранные', uz: 'Tanlanganlarni tasdiqlash' },
    reject_sel: { en: 'Reject selected', ru: 'Отклонить выбранные', uz: 'Tanlanganlarni rad etish' },
    institution: { en: 'Institution', ru: 'Организация', uz: 'Muassasa' },
    code: { en: 'Code', ru: 'Код', uz: 'Kod' },
    data_type: { en: 'Data type', ru: 'Тип данных', uz: 'Ma\'lumot turi' },
    frequency: { en: 'Frequency', ru: 'Периодичность', uz: 'Davriylik' },
    add_ind: { en: 'Add indicator', ru: 'Добавить индикатор', uz: 'Indikator qo\'shish' },
    save_ind: { en: 'Save indicator', ru: 'Сохранить индикатор', uz: 'Indikatorni saqlash' },
    import_csv: { en: 'Bulk import (CSV)', ru: 'Массовый импорт (CSV)', uz: 'Ommaviy import (CSV)' },
    import_hint: { en: 'First row is the header: theme,code,name_en,name_ru,name_uz,unit,data_type,frequency,sort_order. Existing codes are updated. theme = one of the theme slugs, data_type = number | integer | percent, frequency = annual | quarterly.', ru: 'Первая строка — заголовок: theme,code,name_en,name_ru,name_uz,unit,data_type,frequency,sort_order. Существующие коды обновляются. theme — слаг направления, data_type = number | integer | percent, frequency = annual | quarterly.', uz: 'Birinchi qator — sarlavha: theme,code,name_en,name_ru,name_uz,unit,data_type,frequency,sort_order. Mavjud kodlar yangilanadi. theme — yo\'nalish slug\'i, data_type = number | integer | percent, frequency = annual | quarterly.' },
    do_import: { en: 'Import', ru: 'Импортировать', uz: 'Import qilish' },
    full_name: { en: 'Full name', ru: 'ФИО', uz: 'F.I.Sh.' },
    password: { en: 'Password', ru: 'Пароль', uz: 'Parol' },
    role: { en: 'Role', ru: 'Роль', uz: 'Rol' },
    create_account: { en: 'Create account', ru: 'Создать аккаунт', uz: 'Hisob yaratish' },
    account_created: { en: 'Account created', ru: 'Аккаунт создан', uz: 'Hisob yaratildi' },
    pw_rules: { en: 'Min. 8 characters with upper & lower case, a digit and a symbol.', ru: 'Минимум 8 символов: заглавные и строчные буквы, цифра и символ.', uz: 'Kamida 8 belgi: katta va kichik harf, raqam va maxsus belgi.' },
    uploading: { en: 'Uploading…', ru: 'Загрузка…', uz: 'Yuklanmoqda…' },
    deactivate_info: { en: 'inactive', ru: 'неактивен', uz: 'nofaol' },
    year_range_hint: { en: 'Values for the chosen year and period are stored for your institution.', ru: 'Значения за выбранный год и период сохраняются для вашей организации.', uz: 'Tanlangan yil va davr uchun qiymatlar muassasangiz nomidan saqlanadi.' },
  };
  const c = k => (S[k] && (S[k][R.ulang()] || S[k].en)) || k;
  const toast = R.toast;

  // ---------------------------------------------------------------- state
  let cat, user, tab = 'entries', draft = null, draftLang = 'en', indicatorsByTheme = {};
  const st = { entriesStatus: '', reviewKind: 'resources', reviewStatus: 'pending', indTheme: '', indYear: new Date().getFullYear() - 1, indPeriod: 'annual', setupTheme: '', editInd: null };

  function loginPrompt(msg) {
    root.innerHTML = `<div class="cab-card"><p>${esc(msg)}</p><a class="btn btn-primary" href="login.html">${esc(c('login'))}</a></div>`;
  }

  // ---------------------------------------------------------------- init
  if (!R.token()) { loginPrompt(c('login_needed')); return; }
  try {
    user = await R.api('/auth/me');
    localStorage.setItem('rcga_user', JSON.stringify(user));
  } catch (e) { loginPrompt(c('login_needed')); return; }
  if (!R.canContribute(user)) { root.innerHTML = `<div class="cab-card"><p>${esc(c('no_access'))}</p></div>`; return; }
  cat = await R.getCatalog();
  const staff = R.isStaff(user), superAdmin = R.roleOf(user) === 'SUPERADMIN';
  let pendingCount = 0;

  async function refreshPending() {
    if (!staff) return;
    try { const s = await R.api('/resources/stats'); pendingCount = s.pending || 0; } catch (_) { /* ignore */ }
  }

  // ---------------------------------------------------------------- shell
  function tabsList() {
    const tabs = [['entries', c('tab_entries')], ['new', c('tab_new')], ['indicators', c('tab_ind')]];
    if (staff) tabs.push(['review', c('tab_review') + (pendingCount ? `<span class="cnt">${pendingCount}</span>` : '')], ['setup', c('tab_setup')]);
    if (staff) tabs.push(['catalog', c('tab_catalog')]);
    if (superAdmin) tabs.push(['accounts', c('tab_accounts')]);
    return tabs;
  }
  async function render() {
    await refreshPending();
    const warn = (!user.institution_id && !staff) ? `<div class="cab-note">${esc(c('no_inst'))}</div>` : '';
    root.innerHTML = `${warn}<div class="cab-tabs" role="tablist">${tabsList().map(([k, label]) =>
      `<button class="cab-tab ${tab === k ? 'active' : ''}" role="tab" data-tab="${k}">${k === 'review' ? label : esc(label)}</button>`).join('')}</div><div id="cab-body"></div>`;
    root.querySelectorAll('[data-tab]').forEach(b => b.onclick = () => { tab = b.dataset.tab; if (tab === 'new' && !draft) startDraft(); render(); });
    const body = document.getElementById('cab-body');
    try {
      if (tab === 'entries') await renderEntries(body);
      else if (tab === 'new') renderForm(body);
      else if (tab === 'indicators') await renderIndicators(body);
      else if (tab === 'review') await renderReview(body);
      else if (tab === 'setup') await renderSetup(body);
      else if (tab === 'catalog') await renderCatalog(body);
      else if (tab === 'accounts') await renderAccounts(body);
    } catch (e) { body.innerHTML = `<div class="cab-note err">${esc(e.message)}</div>`; }
  }

  const themeOpts = (sel, only) => `<option value="">${esc(c('choose'))}</option>` + cat.themes.filter(t => !only || t.has_indicators).map(t => `<option value="${esc(t.slug)}" ${sel === t.slug ? 'selected' : ''}>${esc(R.L(t.label))}</option>`).join('');
  const sectionOf = slug => cat.sections.find(s => s.slug === slug);

  // ---------------------------------------------------------------- MY ENTRIES
  async function renderEntries(body) {
    const res = await R.api('/resources', { query: { mine: 'true', status: st.entriesStatus, size: 100, sort_by: '-updated_at' } });
    body.innerHTML = `<div class="cab-card"><div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px;align-items:center">
        <select class="rp-select" id="f-status" style="max-width:240px"><option value="">${esc(c('all_status'))}</option>${['draft', 'pending', 'published', 'rejected', 'hidden'].map(s => `<option value="${s}" ${st.entriesStatus === s ? 'selected' : ''}>${esc(R.statusLabel(s))}</option>`).join('')}</select>
        <span class="rp-muted">${res.total}</span></div>
      ${res.items.length ? `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${esc(c('title'))}</th><th>${esc(c('section'))}</th><th>${esc(c('theme'))}</th><th>${esc(c('year'))}</th><th>${esc(c('translations'))}</th><th>${esc(c('status'))}</th><th></th></tr></thead><tbody>
      ${res.items.map(r => `<tr><td><strong>${esc(r.title)}</strong>${r.review_note ? `<div class="rp-muted" style="font-size:12px">${esc(c('reviewer_note'))}: ${esc(r.review_note)}</div>` : ''}</td>
        <td>${esc(R.sectionLabel(cat, r.section))}${r.resource_type ? `<div class="rp-muted" style="font-size:12px">${esc(R.typeLabel(cat, r.section, r.resource_type))}</div>` : ''}</td>
        <td>${esc(R.themeLabel(cat, r.theme))}</td><td>${esc(r.year || '')}</td>
        <td>${CL.map(l => `<span class="rp-tag ${r.translations.includes(l) ? '' : 'gray'}">${l.toUpperCase()}</span>`).join(' ')}</td>
        <td><span class="rp-status ${esc(r.status)}">${esc(R.statusLabel(r.status))}</span></td>
        <td style="white-space:nowrap"><button class="rp-linkbtn" data-view="${r.id}">${esc(c('view'))}</button><button class="rp-linkbtn" data-edit="${r.id}">${esc(c('edit'))}</button>
        ${(staff || ['draft', 'rejected'].includes(r.status)) ? `<button class="rp-linkbtn danger" data-del="${r.id}">${esc(c('del'))}</button>` : ''}</td></tr>`).join('')}
      </tbody></table></div>` : `<div class="rp-empty">${esc(c('empty_entries'))}</div>`}</div>`;
    body.querySelector('#f-status').onchange = e => { st.entriesStatus = e.target.value; render(); };
    body.querySelectorAll('[data-view]').forEach(b => b.onclick = () => R.openDetail(b.dataset.view));
    body.querySelectorAll('[data-edit]').forEach(b => b.onclick = async () => {
      const r = await R.api('/resources/' + b.dataset.edit);
      draft = { id: r.id, section: r.section, resource_type: r.resource_type || '', theme: r.theme || '', title: { ...(r.title_i18n || {}) }, summary: { ...(r.summary_i18n || {}) },
        data: JSON.parse(JSON.stringify(r.data_i18n || {})), keywords: r.keywords || [], indicator_ids: r.indicator_ids || [], year: r.year || '', country: r.country || '',
        file_url: r.file_url || '', external_url: r.external_url || '', cover_image: r.cover_image || '', attachments: r.attachments || [], status: r.status };
      tab = 'new'; render();
    });
    body.querySelectorAll('[data-del]').forEach(b => b.onclick = async () => {
      if (!confirm(c('confirm_del'))) return;
      try { await R.api('/resources/' + b.dataset.del, { method: 'DELETE' }); toast(c('saved')); render(); } catch (e) { toast(e.message, true); }
    });
  }

  // ---------------------------------------------------------------- FORM
  function startDraft(section) {
    section = section || cat.sections[0].slug;
    const s = sectionOf(section);
    draft = { id: null, section, resource_type: s.types.length === 1 ? s.types[0].value : '', theme: '', title: {}, summary: {}, data: {}, keywords: [], indicator_ids: [],
      year: new Date().getFullYear(), country: user.country || '', file_url: '', external_url: '', cover_image: '', attachments: [] };
    draftLang = 'en';
  }
  async function loadIndicatorsFor(theme) {
    if (!theme) return [];
    if (!indicatorsByTheme[theme]) { try { indicatorsByTheme[theme] = await R.api('/indicators', { query: { theme } }); } catch (_) { indicatorsByTheme[theme] = []; } }
    return indicatorsByTheme[theme];
  }
  function fileRow(url, kind, name, idx) {
    return `<div class="cab-file"><span class="k">${esc(R.t('kind_' + kind) || kind)}</span><a class="nm" href="${esc(R.safeUrl(url))}" target="_blank" rel="noopener noreferrer">${esc(name || url)}</a><button type="button" data-rm="${idx}" aria-label="${esc(c('del'))}">×</button></div>`;
  }

  async function renderForm(body) {
    if (!draft) startDraft();
    const s = sectionOf(draft.section), d = draft, editing = !!d.id;
    const inds = await loadIndicatorsFor(d.theme);
    let allInds = [];
    try { allInds = await R.api('/indicators'); } catch (_) { /* optional */ }
    const langBtns = CL.map(l => `<button type="button" data-lang="${l}" class="${draftLang === l ? 'active' : ''}">${l.toUpperCase()}<span class="dot ${(d.title[l] || '').trim() ? 'on' : ''}"></span></button>`).join('');
    const fieldHTML = f => {
      const label = `<label>${esc(R.L(f.label))}${f.unit ? ' (' + esc(f.unit) + ')' : ''}${f.required ? ' <span class="req">*</span>' : ''}${f.i18n ? ' <span class="rp-muted">· ' + draftLang.toUpperCase() + '</span>' : ''}</label>`;
      const val = f.i18n ? ((d.data[f.key] || {})[draftLang] || '') : (d.data[f.key] ?? '');
      const bind = f.i18n ? `data-b="di:${f.key}:${draftLang}"` : `data-b="d:${f.key}"`;
      let input;
      if (f.type === 'textarea') input = `<textarea class="rp-textarea" ${bind}>${esc(val)}</textarea>`;
      else if (f.type === 'select') input = `<select class="rp-select" ${bind}><option value="">${esc(c('choose'))}</option>${f.options.map(o => `<option value="${esc(o.value)}" ${val === o.value ? 'selected' : ''}>${esc(R.L(o.label))}</option>`).join('')}</select>`;
      else input = `<input class="rp-input" ${bind} type="${f.type === 'number' ? 'number' : f.type === 'date' ? 'date' : 'text'}" value="${esc(val)}">`;
      const li = f.indicator_code ? (allInds.find(i => i.code === f.indicator_code) || { code: f.indicator_code, name: '' }) : null;
      const hint = `<div class="hint">${esc(c('ft_' + f.type))}${f.unit ? ' · ' + esc(f.unit) : ''}${li ? ' · ' + esc(c('linked_ind')) + ': <b>' + esc(li.code) + '</b> ' + esc(li.name) : ''}</div>`;
      return `<div class="cab-field ${f.type === 'textarea' ? 'full' : ''}">${label}${input}${hint}</div>`;
    };
    body.innerHTML = `<div class="cab-card"><h3>${esc(editing ? c('edit') : c('tab_new'))}${editing ? ` <span class="rp-status ${esc(d.status)}" style="vertical-align:middle">${esc(R.statusLabel(d.status))}</span>` : ''}</h3>
      <div class="cab-grid">
        <div class="cab-field"><label>${esc(c('section'))} <span class="req">*</span></label>
          <select class="rp-select" id="f-section" ${editing ? 'disabled' : ''}>${cat.sections.map(x => `<option value="${esc(x.slug)}" ${x.slug === d.section ? 'selected' : ''}>${esc(R.L(x.label))}</option>`).join('')}</select></div>
        <div class="cab-field"><label>${esc(c('type'))} <span class="req">*</span></label>
          <select class="rp-select" data-b="r:resource_type"><option value="">${esc(c('choose'))}</option>${s.types.map(x => `<option value="${esc(x.value)}" ${d.resource_type === x.value ? 'selected' : ''}>${esc(R.L(x.label))}</option>`).join('')}</select></div>
        <div class="cab-field"><label>${esc(c('theme'))}</label><select class="rp-select" id="f-theme" data-b="r:theme">${themeOpts(d.theme)}</select></div>
        <div class="cab-field"><label>${esc(c('year'))}</label><input class="rp-input" type="number" min="1900" max="2100" data-b="r:year" value="${esc(d.year)}"></div>
        <div class="cab-field"><label>${esc(c('country'))}</label><select class="rp-select" data-b="r:country"><option value=""></option>${cat.countries.map(x => `<option ${d.country === x ? 'selected' : ''}>${esc(x)}</option>`).join('')}</select></div>
        <div class="cab-field"><label>${esc(c('keywords'))}</label><input class="rp-input" data-b="kw" value="${esc((d.keywords || []).join(', '))}"></div>
      </div>
      <hr style="border:0;border-top:1px solid var(--ink-100);margin:26px 0 20px">
      <div class="cab-langs" role="tablist">${langBtns}</div>
      <div class="cab-grid">
        <div class="cab-field full"><label>${esc(c('title'))} <span class="req">*</span> <span class="rp-muted">· ${draftLang.toUpperCase()}</span></label><input class="rp-input" data-b="t:title:${draftLang}" value="${esc(d.title[draftLang] || '')}"></div>
        <div class="cab-field full"><label>${esc(c('summary'))} <span class="rp-muted">· ${draftLang.toUpperCase()}</span></label><textarea class="rp-textarea" data-b="t:summary:${draftLang}">${esc(d.summary[draftLang] || '')}</textarea></div>
        ${s.fields.map(fieldHTML).join('')}
      </div>
      <hr style="border:0;border-top:1px solid var(--ink-100);margin:26px 0 20px">
      <div class="cab-grid">
        <div class="cab-field"><label>${esc(c('main_file'))}</label>
          <input type="file" id="up-main" accept=".pdf,.docx,.doc">
          <div class="cab-files" id="main-file">${d.file_url ? fileRow(d.file_url, 'pdf', d.file_url.split('/').pop(), 'main') : ''}</div></div>
        <div class="cab-field"><label>${esc(c('cover'))}</label>
          <input type="file" id="up-cover" accept=".jpg,.jpeg,.png,.webp">
          <div class="cab-files" id="cover-file">${d.cover_image ? fileRow(d.cover_image, 'image', d.cover_image.split('/').pop(), 'cover') : ''}</div></div>
        <div class="cab-field full"><label>${esc(c('ext_link'))}</label><input class="rp-input" type="url" placeholder="https://" data-b="r:external_url" value="${esc(d.external_url)}"></div>
        <div class="cab-field full"><label>${esc(c('attach'))}</label>
          <div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><input type="file" id="up-att" accept=".pdf,.docx,.doc,.jpg,.jpeg,.png,.webp,.mp4,.webm,.xlsx,.csv">
            <input class="rp-input" id="att-link" type="url" placeholder="https://" style="max-width:320px"><button class="btn btn-outline btn-xs" type="button" id="att-add-link">${esc(c('add_link'))}</button></div>
          <div class="cab-files" id="att-list">${(d.attachments || []).map((a, i) => fileRow(a.url, a.kind, a.name, i)).join('')}</div></div>
        ${inds.length ? `<div class="cab-field full"><label>${esc(c('rel_ind'))}</label><div class="rp-tags" style="gap:10px">${inds.map(i => `<label style="text-transform:none;letter-spacing:0;font-family:var(--sans);font-size:13px;display:flex;gap:6px;align-items:center"><input type="checkbox" data-ind="${i.id}" ${(d.indicator_ids || []).includes(i.id) ? 'checked' : ''}> <span class="rp-ind-code">${esc(i.code)}</span> ${esc(i.name)}</label>`).join('')}</div></div>` : ''}
      </div>
      <div class="cab-bar"><button class="btn btn-outline" id="b-draft" type="button">${esc(c('save_draft'))}</button>
        <button class="btn btn-primary" id="b-submit" type="button">${esc(staff ? c('publish') : c('submit'))}</button><span class="grow"></span>
        <button class="rp-linkbtn" id="b-cancel" type="button">${esc(c('cancel'))}</button></div></div>`;
    bindForm(body);
  }

  function setBind(path, val) {
    const [kind, a, b] = path.split(':');
    if (kind === 'r') draft[a] = val;
    else if (kind === 't') { draft[a][b] = val; }
    else if (kind === 'd') { if (val === '') delete draft.data[a]; else draft.data[a] = val; }
    else if (kind === 'di') { draft.data[a] = draft.data[a] || {}; draft.data[a][b] = val; }
    else if (kind === 'kw') draft.keywords = val.split(',').map(x => x.trim()).filter(Boolean);
  }

  async function upload(file) {
    const fd = new FormData(); fd.append('file', file);
    toast(c('uploading'));
    return R.api('/upload/resource', { method: 'POST', form: fd });
  }

  function bindForm(body) {
    body.oninput = e => { const b = e.target.dataset && e.target.dataset.b; if (b) setBind(b, e.target.value); };
    body.onchange = e => {
      const b = e.target.dataset && e.target.dataset.b; if (b) setBind(b, e.target.value);
      if (e.target.id === 'f-theme') { draft.indicator_ids = []; render(); }
      if (e.target.dataset.ind) {
        const id = Number(e.target.dataset.ind), set = new Set(draft.indicator_ids || []);
        e.target.checked ? set.add(id) : set.delete(id); draft.indicator_ids = [...set];
      }
    };
    body.querySelector('#f-section').onchange = e => { const keep = { theme: draft.theme, year: draft.year, country: draft.country, title: draft.title, summary: draft.summary }; startDraft(e.target.value); Object.assign(draft, keep); render(); };
    body.querySelectorAll('[data-lang]').forEach(b => b.onclick = () => { draftLang = b.dataset.lang; renderForm(body); });
    const doUp = async (inputId, cb) => {
      body.querySelector(inputId).onchange = async e => {
        const f = e.target.files[0]; if (!f) return;
        try { const r = await upload(f); cb(r); renderForm(body); } catch (err) { toast(err.message, true); }
      };
    };
    doUp('#up-main', r => { draft.file_url = r.file_url; });
    doUp('#up-cover', r => { draft.cover_image = r.file_url; });
    doUp('#up-att', r => { draft.attachments.push({ kind: r.kind, url: r.file_url, name: r.filename }); });
    body.querySelector('#att-add-link').onclick = () => {
      const v = body.querySelector('#att-link').value.trim(); if (!v) return;
      draft.attachments.push({ kind: 'link', url: v, name: v }); renderForm(body);
    };
    body.onclick = e => {
      const rm = e.target.closest('[data-rm]'); if (!rm) return;
      if (rm.dataset.rm === 'main') draft.file_url = ''; else if (rm.dataset.rm === 'cover') draft.cover_image = ''; else draft.attachments.splice(Number(rm.dataset.rm), 1);
      renderForm(body);
    };
    body.querySelector('#b-cancel').onclick = () => { draft = null; tab = 'entries'; render(); };
    body.querySelector('#b-draft').onclick = () => save('draft');
    body.querySelector('#b-submit').onclick = () => save('submit');
  }

  async function save(action) {
    if (!Object.values(draft.title).some(v => (v || '').trim())) { toast(c('missing_title'), true); return; }
    const payload = {
      section: draft.section, resource_type: draft.resource_type || null, theme: draft.theme || null,
      title: draft.title, summary: draft.summary, data: draft.data, keywords: draft.keywords, indicator_ids: draft.indicator_ids,
      year: draft.year ? Number(draft.year) : null, country: draft.country || null,
      file_url: draft.file_url || null, external_url: draft.external_url || null, cover_image: draft.cover_image || null,
      attachments: draft.attachments, action,
    };
    try {
      const r = await R.api(draft.id ? '/resources/' + draft.id : '/resources', { method: draft.id ? 'PUT' : 'POST', body: payload });
      toast(action === 'draft' ? c('saved') : (r.status === 'published' ? c('published') : c('submitted')));
      draft = null; tab = 'entries'; st.entriesStatus = ''; render();
    } catch (e) { toast(e.message, true); }
  }

  // ---------------------------------------------------------------- INDICATOR VALUES
  async function renderIndicators(body) {
    const years = []; for (let y = new Date().getFullYear(); y >= 2015; y--) years.push(y);
    body.innerHTML = `<div class="cab-card"><div class="cab-grid" style="grid-template-columns:2fr 1fr 1fr">
        <div class="cab-field"><label>${esc(c('theme'))}</label><select class="rp-select" id="i-theme">${themeOpts(st.indTheme, true)}</select></div>
        <div class="cab-field"><label>${esc(c('year'))}</label><select class="rp-select" id="i-year">${years.map(y => `<option ${y === Number(st.indYear) ? 'selected' : ''}>${y}</option>`).join('')}</select></div>
        <div class="cab-field"><label>${esc(c('period'))}</label><select class="rp-select" id="i-period"><option value="annual">${esc(c('annual'))}</option>${['Q1', 'Q2', 'Q3', 'Q4'].map(q => `<option ${st.indPeriod === q ? 'selected' : ''}>${q}</option>`).join('')}</select></div>
      </div><p class="rp-muted" style="margin:0 0 16px;font-size:13px">${esc(c('year_range_hint'))}</p><div id="i-table"></div></div>`;
    body.querySelector('#i-theme').onchange = e => { st.indTheme = e.target.value; renderIndicators(body); };
    body.querySelector('#i-year').onchange = e => { st.indYear = e.target.value; renderIndicators(body); };
    body.querySelector('#i-period').onchange = e => { st.indPeriod = e.target.value; renderIndicators(body); };
    const box = body.querySelector('#i-table');
    if (!st.indTheme) { box.innerHTML = `<div class="rp-empty">${esc(c('choose_theme'))}</div>`; return; }
    if (!R.getUser().institution_id && !staff) { box.innerHTML = `<div class="cab-note">${esc(c('no_inst'))}</div>`; return; }
    const [inds, vals] = await Promise.all([R.api('/indicators', { query: { theme: st.indTheme } }),
      R.api('/indicators/values', { query: { mine: 'true', theme: st.indTheme, year: st.indYear } })]);
    const shown = inds.filter(i => i.frequency === 'quarterly' || st.indPeriod === 'annual');
    if (!shown.length) { box.innerHTML = `<div class="rp-empty">${esc(inds.length ? c('annual') + ' / Q' : c('no_indicators'))}</div>`; return; }
    const byInd = {}; vals.filter(v => v.period === st.indPeriod).forEach(v => { byInd[v.indicator_id] = v; });
    box.innerHTML = `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${esc(c('indicator'))}</th><th>${esc(c('unit'))}</th><th>${esc(c('value'))}</th><th>${esc(c('note'))}</th><th>${esc(c('status'))}</th></tr></thead><tbody>
      ${shown.map(i => { const v = byInd[i.id] || {}; return `<tr data-ind="${i.id}"><td><span class="rp-ind-code">${esc(i.code)}</span> ${esc(i.name)}</td><td>${esc(i.unit || '')}${i.data_type === 'percent' ? ' %' : ''}</td>
        <td><input class="rp-input" type="number" step="any" data-f="value" value="${v.value ?? ''}"></td>
        <td><input class="rp-input" type="text" data-f="note" maxlength="1000" value="${esc(v.note || '')}"></td>
        <td>${v.status ? `<span class="rp-status ${esc(v.status)}">${esc(R.statusLabel(v.status))}</span>` : ''}${v.review_note ? `<div class="rp-muted" style="font-size:12px">${esc(v.review_note)}</div>` : ''}</td></tr>`; }).join('')}
      </tbody></table></div>
      <div class="cab-bar"><button class="btn btn-outline" id="iv-draft">${esc(c('save_draft'))}</button><button class="btn btn-primary" id="iv-submit">${esc(staff ? c('publish') : c('submit'))}</button></div>`;
    const collect = () => [...box.querySelectorAll('tr[data-ind]')].map(tr => {
      const raw = tr.querySelector('[data-f=value]').value;
      return { indicator_id: Number(tr.dataset.ind), year: Number(st.indYear), period: st.indPeriod, value: raw === '' ? null : Number(raw), note: tr.querySelector('[data-f=note]').value.trim() || null };
    });
    const send = async action => {
      try { const r = await R.api('/indicators/values', { method: 'PUT', body: { action, items: collect() } }); toast(action === 'draft' ? c('saved') : (r.status === 'published' ? c('published') : c('submitted'))); renderIndicators(body); }
      catch (e) { toast(e.message, true); }
    };
    box.querySelector('#iv-draft').onclick = () => send('draft');
    box.querySelector('#iv-submit').onclick = () => send('submit');
  }

  // ---------------------------------------------------------------- REVIEW (staff)
  async function renderReview(body) {
    const statuses = ['pending', 'published', 'hidden', 'rejected', 'draft'];
    body.innerHTML = `<div class="cab-card"><div style="display:flex;gap:12px;flex-wrap:wrap;margin-bottom:18px">
      <select class="rp-select" id="r-kind" style="max-width:260px"><option value="resources" ${st.reviewKind === 'resources' ? 'selected' : ''}>${esc(c('resources'))}</option><option value="values" ${st.reviewKind === 'values' ? 'selected' : ''}>${esc(c('ind_values'))}</option></select>
      <select class="rp-select" id="r-status" style="max-width:220px">${statuses.filter(s => st.reviewKind === 'resources' || s !== 'hidden').map(s => `<option value="${s}" ${st.reviewStatus === s ? 'selected' : ''}>${esc(R.statusLabel(s))}</option>`).join('')}</select></div><div id="r-list"></div></div>`;
    body.querySelector('#r-kind').onchange = e => { st.reviewKind = e.target.value; render(); };
    body.querySelector('#r-status').onchange = e => { st.reviewStatus = e.target.value; render(); };
    const box = body.querySelector('#r-list');
    if (st.reviewKind === 'resources') {
      const res = await R.api('/resources', { query: { status: st.reviewStatus, size: 100, sort_by: '-updated_at' } });
      if (!res.items.length) { box.innerHTML = `<div class="rp-empty">${esc(c('nothing_review'))}</div>`; return; }
      box.innerHTML = `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${esc(c('title'))}</th><th>${esc(c('institution'))}</th><th>${esc(c('section'))}</th><th>${esc(c('translations'))}</th><th></th></tr></thead><tbody>
        ${res.items.map(r => `<tr><td><strong>${esc(r.title)}</strong><div class="rp-muted" style="font-size:12px">${esc(r.author || '')} · ${esc(R.themeLabel(cat, r.theme))}</div></td><td>${esc(r.institution || '—')}</td>
          <td>${esc(R.sectionLabel(cat, r.section))}</td><td>${CL.map(l => `<span class="rp-tag ${r.translations.includes(l) ? '' : 'gray'}">${l.toUpperCase()}</span>`).join(' ')}</td>
          <td style="white-space:nowrap"><button class="rp-linkbtn" data-open="${r.id}">${esc(c('view'))}</button>
            ${r.status !== 'published' ? `<button class="rp-linkbtn" data-act="approve" data-id="${r.id}">${esc(c('approve'))}</button>` : `<button class="rp-linkbtn" data-act="hide" data-id="${r.id}">${esc(c('hide'))}</button>`}
            ${r.status === 'hidden' ? `<button class="rp-linkbtn" data-act="unhide" data-id="${r.id}">${esc(c('unhide'))}</button>` : ''}
            ${['pending', 'published'].includes(r.status) ? `<button class="rp-linkbtn danger" data-act="reject" data-id="${r.id}">${esc(c('reject'))}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>`;
      box.querySelectorAll('[data-open]').forEach(b => b.onclick = () => R.openDetail(b.dataset.open));
      box.querySelectorAll('[data-act]').forEach(b => b.onclick = async () => {
        let note = '';
        if (b.dataset.act === 'reject') { note = prompt(c('reason')) || ''; if (!note.trim()) return; }
        try { await R.api(`/resources/${b.dataset.id}/review`, { method: 'POST', body: { action: b.dataset.act, note } }); toast(c('saved')); render(); } catch (e) { toast(e.message, true); }
      });
    } else {
      const vals = await R.api('/indicators/values', { query: { status: st.reviewStatus } });
      if (!vals.length) { box.innerHTML = `<div class="rp-empty">${esc(c('nothing_review'))}</div>`; return; }
      box.innerHTML = `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th><input type="checkbox" id="v-all" aria-label="all"></th><th>${esc(c('institution'))}</th><th>${esc(c('indicator'))}</th><th>${esc(c('year'))}</th><th>${esc(c('value'))}</th><th>${esc(c('note'))}</th></tr></thead><tbody>
        ${vals.map(v => `<tr><td><input type="checkbox" data-vid="${v.id}"></td><td>${esc(v.institution || '')}</td><td><span class="rp-ind-code">${esc(v.indicator_code)}</span> ${esc(v.indicator_name)}</td><td>${esc(v.year)} ${v.period !== 'annual' ? esc(v.period) : ''}</td><td class="num">${esc(v.value)}</td><td>${esc(v.note || '')}</td></tr>`).join('')}</tbody></table></div>
        <div class="cab-bar"><button class="btn btn-primary btn-sm" id="v-ok">${esc(c('approve_sel'))}</button><button class="btn btn-outline btn-sm" id="v-no">${esc(c('reject_sel'))}</button></div>`;
      box.querySelector('#v-all').onchange = e => box.querySelectorAll('[data-vid]').forEach(x => { x.checked = e.target.checked; });
      const act = async action => {
        const ids = [...box.querySelectorAll('[data-vid]:checked')].map(x => Number(x.dataset.vid)); if (!ids.length) return;
        let note = ''; if (action === 'reject') { note = prompt(c('reason')) || ''; if (!note.trim()) return; }
        try { await R.api('/indicators/values/review', { method: 'POST', body: { ids, action, note } }); toast(c('saved')); render(); } catch (e) { toast(e.message, true); }
      };
      box.querySelector('#v-ok').onclick = () => act('approve'); box.querySelector('#v-no').onclick = () => act('reject');
    }
  }

  // ---------------------------------------------------------------- INDICATOR SETUP (staff)
  function parseCSV(text) {
    const rows = []; let row = [], cur = '', q = false;
    for (let i = 0; i < text.length; i++) {
      const ch = text[i];
      if (q) { if (ch === '"' && text[i + 1] === '"') { cur += '"'; i++; } else if (ch === '"') q = false; else cur += ch; }
      else if (ch === '"') q = true;
      else if (ch === ',') { row.push(cur); cur = ''; }
      else if (ch === '\n' || ch === '\r') { if (ch === '\r' && text[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some(x => x.trim())) rows.push(row); row = []; }
      else cur += ch;
    }
    row.push(cur); if (row.some(x => x.trim())) rows.push(row);
    return rows;
  }
  async function renderSetup(body) {
    const inds = await R.api('/indicators', { query: { theme: st.setupTheme, include_inactive: 'true' } });
    const e = st.editInd || { theme: st.setupTheme, code: '', name: {}, unit: '', data_type: 'number', frequency: 'annual', sort_order: 0, is_active: true };
    body.innerHTML = `<div class="cab-card"><h3>${esc(st.editInd ? c('edit') : c('add_ind'))}</h3><div class="cab-grid">
        <div class="cab-field"><label>${esc(c('theme'))}</label><select class="rp-select" id="s-theme">${themeOpts(e.theme, true)}</select></div>
        <div class="cab-field"><label>${esc(c('code'))}</label><input class="rp-input" id="s-code" value="${esc(e.code)}" maxlength="40" placeholder="WAT-01"></div>
        ${CL.map(l => `<div class="cab-field"><label>${esc(c('indicator'))} · ${l.toUpperCase()}</label><input class="rp-input" data-n="${l}" value="${esc((e.name_i18n || e.name || {})[l] || '')}"></div>`).join('')}
        <div class="cab-field"><label>${esc(c('unit'))}</label><input class="rp-input" id="s-unit" value="${esc(e.unit || '')}" placeholder="ha, %, t, USD"></div>
        <div class="cab-field"><label>${esc(c('data_type'))}</label><select class="rp-select" id="s-dt">${['number', 'integer', 'percent'].map(x => `<option ${e.data_type === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
        <div class="cab-field"><label>${esc(c('frequency'))}</label><select class="rp-select" id="s-fr">${['annual', 'quarterly'].map(x => `<option ${e.frequency === x ? 'selected' : ''}>${x}</option>`).join('')}</select></div>
      </div><div class="cab-bar"><button class="btn btn-primary btn-sm" id="s-save">${esc(c('save_ind'))}</button>${st.editInd ? `<button class="rp-linkbtn" id="s-cancel">${esc(c('cancel'))}</button>` : ''}</div></div>
      <div class="cab-card"><h3>${esc(c('import_csv'))}</h3><p class="rp-muted" style="font-size:13px">${esc(c('import_hint'))}</p>
        <textarea class="rp-textarea" id="s-csv" style="min-height:130px;font-family:var(--mono);font-size:12px" placeholder="theme,code,name_en,name_ru,name_uz,unit,data_type,frequency,sort_order&#10;water-management,WAT-01,Irrigated area,Орошаемая площадь,Sug'oriladigan maydon,ha,number,annual,1"></textarea>
        <div class="cab-bar"><button class="btn btn-outline btn-sm" id="s-import">${esc(c('do_import'))}</button></div></div>
      <div class="cab-card"><div style="margin-bottom:14px"><select class="rp-select" id="s-filter" style="max-width:340px"><option value="">${esc(c('theme'))}: ${esc(R.t('all_themes'))}</option>${cat.themes.filter(t => t.has_indicators).map(t => `<option value="${esc(t.slug)}" ${st.setupTheme === t.slug ? 'selected' : ''}>${esc(R.L(t.label))}</option>`).join('')}</select></div>
      ${inds.length ? `<div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${esc(c('code'))}</th><th>${esc(c('indicator'))}</th><th>${esc(c('theme'))}</th><th>${esc(c('unit'))}</th><th>${esc(c('data_type'))}</th><th>${esc(c('frequency'))}</th><th></th></tr></thead><tbody>
        ${inds.map(i => `<tr><td><span class="rp-ind-code">${esc(i.code)}</span></td><td>${esc(i.name)}${i.is_active ? '' : ` <span class="rp-status hidden">${esc(c('deactivate_info'))}</span>`}</td><td>${esc(R.themeLabel(cat, i.theme))}</td><td>${esc(i.unit || '')}</td><td>${esc(i.data_type)}</td><td>${esc(i.frequency)}</td>
        <td style="white-space:nowrap"><button class="rp-linkbtn" data-ie="${i.id}">${esc(c('edit'))}</button><button class="rp-linkbtn danger" data-id="${i.id}">${esc(c('del'))}</button></td></tr>`).join('')}</tbody></table></div>` : `<div class="rp-empty">${esc(c('no_indicators'))}</div>`}</div>`;
    body.querySelector('#s-filter').onchange = ev => { st.setupTheme = ev.target.value; renderSetup(body); };
    const cancel = body.querySelector('#s-cancel'); if (cancel) cancel.onclick = () => { st.editInd = null; renderSetup(body); };
    body.querySelector('#s-save').onclick = async () => {
      const name = {}; body.querySelectorAll('[data-n]').forEach(x => { if (x.value.trim()) name[x.dataset.n] = x.value.trim(); });
      const payload = { theme: body.querySelector('#s-theme').value, code: body.querySelector('#s-code').value.trim(), name, unit: body.querySelector('#s-unit').value.trim() || null,
        data_type: body.querySelector('#s-dt').value, frequency: body.querySelector('#s-fr').value, sort_order: e.sort_order || 0, is_active: true };
      try { await R.api(st.editInd ? '/indicators/' + st.editInd.id : '/indicators', { method: st.editInd ? 'PUT' : 'POST', body: payload }); toast(c('saved')); st.editInd = null; delete indicatorsByTheme[payload.theme]; renderSetup(body); }
      catch (err) { toast(err.message, true); }
    };
    body.querySelector('#s-import').onclick = async () => {
      const rows = parseCSV(body.querySelector('#s-csv').value); if (rows.length < 2) return;
      const head = rows[0].map(x => x.trim().toLowerCase());
      const items = rows.slice(1).map(r => { const o = {}; head.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
        return { theme: o.theme, code: o.code, name: { en: o.name_en, ru: o.name_ru, uz: o.name_uz }, unit: o.unit || null, data_type: o.data_type || 'number', frequency: o.frequency || 'annual', sort_order: Number(o.sort_order) || 0, is_active: true }; });
      try { const r = await R.api('/indicators/import', { method: 'POST', body: items }); toast(`+${r.created} / ↻${r.updated}`); indicatorsByTheme = {}; renderSetup(body); }
      catch (err) { toast(err.message, true); }
    };
    body.querySelectorAll('[data-ie]').forEach(b => b.onclick = () => { st.editInd = inds.find(i => i.id === Number(b.dataset.ie)); renderSetup(body); window.scrollTo({ top: 0, behavior: 'smooth' }); });
    body.querySelectorAll('[data-id]').forEach(b => b.onclick = async () => {
      if (!confirm(c('confirm_del'))) return;
      try { const r = await R.api('/indicators/' + b.dataset.id, { method: 'DELETE' }); toast(r.message); indicatorsByTheme = {}; renderSetup(body); } catch (err) { toast(err.message, true); }
    });
  }

  // ---------------------------------------------------------------- CATALOG (staff)
  async function renderCatalog(body) {
    cat = await R.refreshCatalog();
    const slug = st.catSection || cat.sections[0].slug, sec = sectionOf(slug);
    st.catSection = slug;
    const tag = x => `<span class="rp-tag ${x.custom ? 'gold' : 'gray'}">${esc(c(x.custom ? 'cat_custom' : 'cat_builtin'))}</span>`;
    body.innerHTML = `<div class="cab-card"><div class="cab-field" style="max-width:520px"><label>${esc(c('section'))}</label>
        <select class="rp-select" id="k-sec">${cat.sections.map(x => `<option value="${esc(x.slug)}" ${x.slug === slug ? 'selected' : ''}>${esc(R.L(x.label))}</option>`).join('')}</select></div>
        <p class="rp-muted" style="font-size:13px">${esc(c('cat_note'))}</p></div>
      <div class="cab-card"><h3>${esc(c('cat_types'))}</h3><div class="rp-table-wrap"><table class="rp-table"><tbody>
        ${sec.types.map(x => `<tr><td><span class="rp-ind-code">${esc(x.value)}</span></td><td>${esc(R.L(x.label))}</td><td>${tag(x)}</td><td>${x.custom ? `<button class="rp-linkbtn danger" data-rt="${x.id}">${esc(c('del'))}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <h3 style="margin-top:26px">${esc(c('cat_add_type'))}</h3><div class="cab-grid" style="grid-template-columns:1fr 1fr 1fr 1fr">
        <div class="cab-field"><label>${esc(c('cat_code'))}</label><input class="rp-input" id="kt-code" maxlength="40"></div>
        ${CL.map(l => `<div class="cab-field"><label>${esc(c('cat_name'))} · ${l.toUpperCase()}</label><input class="rp-input" data-kt="${l}"></div>`).join('')}</div>
        <div class="cab-bar"><button class="btn btn-primary btn-sm" id="kt-add">${esc(c('cat_add_type'))}</button></div></div>
      <div class="cab-card"><h3>${esc(c('cat_fields'))}</h3><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>${esc(c('code'))}</th><th>${esc(c('cat_name'))}</th><th>${esc(c('data_type'))}</th><th>${esc(c('unit'))}</th><th>${esc(c('linked_ind'))}</th><th></th><th></th></tr></thead><tbody>
        ${sec.fields.map(f => `<tr><td><span class="rp-ind-code">${esc(f.key)}</span></td><td>${esc(R.L(f.label))}${f.required ? ' *' : ''}${f.i18n ? ' · EN/RU/UZ' : ''}</td><td>${esc(c('ft_' + f.type))}</td><td>${esc(f.unit || '')}</td><td>${esc(f.indicator_code || '')}</td><td>${tag(f)}</td>
          <td>${f.custom ? `<button class="rp-linkbtn danger" data-rf="${f.id}">${esc(c('del'))}</button>` : ''}</td></tr>`).join('')}</tbody></table></div>
        <h3 style="margin-top:26px">${esc(c('cat_add_field'))}</h3><div class="cab-grid">
        <div class="cab-field"><label>${esc(c('cat_code'))}</label><input class="rp-input" id="kf-key" maxlength="40"></div>
        <div class="cab-field"><label>${esc(c('data_type'))}</label><select class="rp-select" id="kf-type">${['text', 'textarea', 'number', 'date', 'url', 'select'].map(x => `<option value="${x}">${esc(c('ft_' + x))}</option>`).join('')}</select></div>
        ${CL.map(l => `<div class="cab-field"><label>${esc(c('cat_name'))} · ${l.toUpperCase()}</label><input class="rp-input" data-kf="${l}"></div>`).join('')}
        <div class="cab-field"><label>${esc(c('unit'))}</label><input class="rp-input" id="kf-unit" maxlength="40" placeholder="ha, %, t, USD"></div>
        <div class="cab-field"><label>${esc(c('cat_ind'))}</label><input class="rp-input" id="kf-ind" maxlength="40" placeholder="WATER-05"></div>
        <div class="cab-field full"><label>${esc(c('cat_options'))}</label><textarea class="rp-textarea" id="kf-opts" placeholder="open|Open|Открыто|Ochiq&#10;closed|Closed|Закрыто|Yopiq"></textarea></div>
        <div class="cab-field"><label><input type="checkbox" id="kf-tr"> ${esc(c('cat_translatable'))}</label></div>
        <div class="cab-field"><label><input type="checkbox" id="kf-req"> ${esc(c('cat_required'))}</label></div></div>
        <div class="cab-bar"><button class="btn btn-primary btn-sm" id="kf-add">${esc(c('cat_add_field'))}</button></div></div>`;
    body.querySelector('#k-sec').onchange = e => { st.catSection = e.target.value; renderCatalog(body); };
    const names = attr => { const o = {}; body.querySelectorAll(`[data-${attr}]`).forEach(x => { if (x.value.trim()) o[x.dataset[attr]] = x.value.trim(); }); return o; };
    body.querySelector('#kt-add').onclick = async () => {
      try { await R.api('/catalog/types', { method: 'POST', body: { section: slug, value: body.querySelector('#kt-code').value.trim(), label: names('kt') } }); toast(c('saved')); renderCatalog(body); } catch (e) { toast(e.message, true); }
    };
    body.querySelector('#kf-add').onclick = async () => {
      const options = body.querySelector('#kf-opts').value.split('\n').map(l => l.trim()).filter(Boolean).map(l => { const [value, en, ru, uz] = l.split('|').map(x => (x || '').trim()); return { value, label: { en: en || value, ru, uz } }; });
      try {
        await R.api('/catalog/fields', { method: 'POST', body: { section: slug, key: body.querySelector('#kf-key').value.trim(), ftype: body.querySelector('#kf-type').value, label: names('kf'),
          translatable: body.querySelector('#kf-tr').checked, required: body.querySelector('#kf-req').checked, options, unit: body.querySelector('#kf-unit').value.trim() || null, indicator_code: body.querySelector('#kf-ind').value.trim() || null } });
        toast(c('saved')); renderCatalog(body);
      } catch (e) { toast(e.message, true); }
    };
    body.querySelectorAll('[data-rt]').forEach(b => b.onclick = async () => { if (!confirm(c('confirm_del'))) return; try { await R.api('/catalog/types/' + b.dataset.rt, { method: 'DELETE' }); renderCatalog(body); } catch (e) { toast(e.message, true); } });
    body.querySelectorAll('[data-rf]').forEach(b => b.onclick = async () => { if (!confirm(c('confirm_del'))) return; try { await R.api('/catalog/fields/' + b.dataset.rf, { method: 'DELETE' }); renderCatalog(body); } catch (e) { toast(e.message, true); } });
  }

  // ---------------------------------------------------------------- ACCOUNTS (super admin)
  async function renderAccounts(body) {
    const insts = await R.api('/institutions', { query: { size: 100 } });
    const items = insts.items || insts;
    const users = await R.api('/admin/users', { query: { role: 'UNIVERSITY', size: 100 } });
    const list = users.items || users;
    body.innerHTML = `<div class="cab-card"><h3>${esc(c('create_account'))}</h3><div class="cab-grid">
        <div class="cab-field"><label>${esc(c('full_name'))}</label><input class="rp-input" id="a-name"></div>
        <div class="cab-field"><label>Email</label><input class="rp-input" id="a-email" type="email" autocomplete="off"></div>
        <div class="cab-field"><label>${esc(c('password'))}</label><input class="rp-input" id="a-pw" type="password" autocomplete="new-password"><div class="hint">${esc(c('pw_rules'))}</div></div>
        <div class="cab-field"><label>${esc(c('role'))}</label><select class="rp-select" id="a-role"><option>UNIVERSITY</option><option>MODERATOR</option><option>RESEARCHER</option></select></div>
        <div class="cab-field full"><label>${esc(c('institution'))}</label><select class="rp-select" id="a-inst"><option value="">${esc(c('choose'))}</option>${items.map(i => `<option value="${i.id}">${esc(i.name)} (${esc(i.country)})</option>`).join('')}</select></div>
      </div><div class="cab-bar"><button class="btn btn-primary btn-sm" id="a-save">${esc(c('create_account'))}</button></div></div>
      <div class="cab-card"><div class="rp-table-wrap"><table class="rp-table"><thead><tr><th>Email</th><th>${esc(c('full_name'))}</th><th>${esc(c('institution'))}</th></tr></thead><tbody>
      ${list.map(u => `<tr><td>${esc(u.email)}</td><td>${esc(u.full_name || '')}</td><td><select class="rp-select" data-link="${u.id}"><option value="">—</option>${items.map(i => `<option value="${i.id}" ${u.institution_id === i.id ? 'selected' : ''}>${esc(i.name)}</option>`).join('')}</select></td></tr>`).join('')}</tbody></table></div></div>`;
    body.querySelector('#a-save').onclick = async () => {
      const inst = body.querySelector('#a-inst').value;
      try {
        await R.api('/admin/users', { method: 'POST', body: { email: body.querySelector('#a-email').value.trim(), full_name: body.querySelector('#a-name').value.trim(), password: body.querySelector('#a-pw').value,
          role: body.querySelector('#a-role').value, institution_id: inst ? Number(inst) : null } });
        toast(c('account_created')); renderAccounts(body);
      } catch (err) { toast(err.message, true); }
    };
    body.querySelectorAll('[data-link]').forEach(sel => sel.onchange = async () => {
      try { await R.api(`/admin/users/${sel.dataset.link}/institution`, { method: 'PUT', query: { institution_id: sel.value } }); toast(c('saved')); } catch (err) { toast(err.message, true); }
    });
  }

  // ---------------------------------------------------------------- go
  window.addEventListener('languageChanged', () => { if (document.getElementById('cab-body')) render(); });
  render();
})();
