// Renders shared <nav> and <footer> for all pages by reading
// data-page (active link) attribute from <body>.

if (typeof document !== 'undefined' && !window.RCGA_I18N && !window._rcgaI18nScriptInjected) {
  window._rcgaI18nScriptInjected = true;
  const script = document.createElement('script');
  script.src = 'assets/i18n-engine.js';
  document.head.appendChild(script);
}

if (typeof document !== 'undefined' && !document.querySelector('link[href$="assets/repo.css"]')) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = 'assets/repo.css';
  document.head.appendChild(css);
}

(function() {
  const THEMES = [
    { slug: 'pest-disease', uz: "Zararkunandalar va kasalliklarni boshqarish", en: 'Pest and Disease Management', ru: 'Борьба с вредителями и болезнями' },
    { slug: 'crop-production', uz: 'Ekin yetishtirish', en: 'Crop Production', ru: 'Растениеводство' },
    { slug: 'water-management', uz: 'Suv resurslarini boshqarish', en: 'Water Management', ru: 'Управление водными ресурсами' },
    { slug: 'livestock-rangelands', uz: 'Chorvachilik va yaylovlar', en: 'Livestock and Rangelands', ru: 'Животноводство и пастбища' },
    { slug: 'climate-adaptation', uz: "Iqlim o'zgarishiga moslashish", en: 'Climate Adaptation', ru: 'Адаптация к изменению климата' },
    { slug: 'renewable-energy', uz: 'Qayta tiklanuvchi energiya', en: 'Renewable Energy', ru: 'Возобновляемая энергия' },
    { slug: 'food-systems', uz: 'Oziq-ovqat tizimlari va qiymat zanjirlari', en: 'Food Systems and Value Chains', ru: 'Продовольственные системы и цепочки создания стоимости' },
    { slug: 'green-skills', uz: "Yashil ko'nikmalar akademiyasi", en: 'Green Skills Academy', ru: 'Академия зелёных навыков' },
    { slug: 'digital-agri-ai', uz: "Raqamli qishloq xo'jaligi va sun'iy intellekt", en: 'Digital Agriculture and AI', ru: 'Цифровое сельское хозяйство и ИИ' },
  ];

  function getStoredUser() {
    try {
      const user = localStorage.getItem('rcga_user');
      return user ? JSON.parse(user) : null;
    } catch (_) { return null; }
  }

  function navHTML(active, darkHero) {
    const user = getStoredUser();
    const roleNorm = user && user.role ? String(user.role).toUpperCase().replace(/\s+/g, '').replace(/_/g, '') : '';
    const isAdmin = roleNorm === 'SUPERADMIN' || roleNorm === 'MODERATOR' || roleNorm === 'CONTENTEDITOR';

    const isContributor = isAdmin || roleNorm === 'UNIVERSITY' || roleNorm === 'RESEARCHER';

    const links = [
      { id: 'home', label_uz: 'Bosh sahifa', label_en: 'Home', label_ru: 'Главная', href: 'index.html' },
      { id: 'about', label_uz: 'RCGA Haqida', label_en: 'About', label_ru: 'О нас', href: 'about.html' },
      { id: 'themes', label_uz: "Yo'nalishlar", label_en: 'Themes', label_ru: 'Направления', sub: THEMES.map(t => ({
          id: t.slug, label_uz: t.uz, label_en: t.en, label_ru: t.ru, href: 'theme.html?t=' + t.slug })) },
      { id: 'hub', label_uz: 'Bilimlar markazi', label_en: 'Knowledge Hub', label_ru: 'Центр знаний', sub: [
          { id: 'library', label_uz: 'Elektron kutubxona', label_en: 'Digital Library', label_ru: 'Электронная библиотека', href: 'library.html' },
          { id: 'services', label_uz: 'Xizmatlar', label_en: 'Services', label_ru: 'Услуги', href: 'services.html' },
          { id: 'startups', label_uz: 'Talabalar startaplari', label_en: "Students' Start-ups", label_ru: 'Студенческие стартапы', href: 'startups.html' },
          { id: 'policy', label_uz: 'Siyosat, standartlar va moliyalashtirish', label_en: 'Policy, Standards and Finance', label_ru: 'Политика, стандарты и финансирование', href: 'policy.html' },
        ] },
      { id: 'publications', label_uz: 'Nashrlar', label_en: 'Publications', label_ru: 'Публикации', href: 'publications.html' },
      { id: 'news', label_uz: 'Yangiliklar', label_en: 'News', label_ru: 'Новости', href: 'news.html' },
      { id: 'events', label_uz: 'Tadbirlar', label_en: 'Events', label_ru: 'События', href: 'events.html' },
      { id: 'institutions', label_uz: 'Muassasalar', label_en: 'Institutions', label_ru: 'Учреждения', href: 'institutions.html' },
      { id: 'search', label_uz: 'Qidiruv', label_en: 'Search', label_ru: 'Поиск', href: 'search.html' },
      { id: 'chat', label_uz: 'Chat', label_en: 'Chat', label_ru: 'Чат', href: 'chat.html' },
    ];

    if (isContributor) {
      links.push({ id: 'cabinet', label_uz: 'Kabinet', label_en: 'Cabinet', label_ru: 'Кабинет', href: 'cabinet.html' });
    }
    if (isAdmin) {
      links.push({ id: 'admin', label_uz: '👑 Admin Panel', label_en: '👑 Admin Panel', label_ru: '👑 Панель админа', href: 'admin.html' });
    }

    const labelAttrs = l => `data-uz="${l.label_uz}" data-en="${l.label_en}" data-ru="${l.label_ru}"`;
    const linkHTML = l => {
      if (l.sub) {
        const isActive = l.id === active || l.sub.some(x => x.id === active) || (l.id === 'themes' && active === 'themes');
        return `<li class="has-sub">
          <button type="button" class="nav-trigger ${isActive ? 'active' : ''}" aria-haspopup="true" aria-expanded="false" ${labelAttrs(l)}>${l.label_uz}</button>
          <ul class="nav-sub">${l.sub.map(x => `<li><a href="${x.href}" class="${active === x.id ? 'active' : ''}" ${labelAttrs(x)}>${x.label_uz}</a></li>`).join('')}</ul>
        </li>`;
      }
      return `<li><a href="${l.href}" class="${active === l.id ? 'active' : ''}" ${labelAttrs(l)}>${l.label_uz}</a></li>`;
    };

    let authBtnHTML = `<a href="login.html" class="btn btn-primary btn-sm" data-uz="Kirish" data-ru="Войти" data-en="Login">Kirish</a>`;
    if (user) {
      authBtnHTML = `
        <div style="display: flex; align-items: center; gap: 10px;">
          <span class="nav-user-name" style="font-size: 13px; font-weight: 600; color: ${darkHero ? '#fff' : 'var(--ink-900)'};">${user.full_name || user.email} (${user.role})</span>
          <button onclick="localStorage.removeItem('rcga_token'); localStorage.removeItem('rcga_refresh'); localStorage.removeItem('rcga_user'); window.location.reload();" class="btn btn-outline btn-sm" style="padding: 6px 12px; font-size: 12px;" data-uz="Chiqish" data-ru="Выход" data-en="Logout">Chiqish</button>
        </div>
      `;
    }

    return `
      <nav class="nav ${darkHero ? 'dark' : ''}">
        <div class="container-wide nav-inner">
          <a href="index.html" class="brand" aria-label="RCGA — Digital Platform">
            <span class="brand-mark">R</span>
            <span class="brand-text">
              <strong>RCGA</strong>
              <span>Digital Platform</span>
            </span>
          </a>
          <ul class="nav-links">
            ${links.map(linkHTML).join('')}
          </ul>
          <div class="nav-right">
            <div class="lang-selector-group">
              <div class="lang-switch" role="tablist" aria-label="Tezkor til tanlash">
                <button data-lang="uz" title="O'zbekcha">UZ</button>
                <button data-lang="ru" title="Русский">RU</button>
                <button data-lang="en" title="English">EN</button>
              </div>
              <div class="carec-lang-dropdown">
                <select id="carec-lang-select" class="carec-select" aria-label="CAREC Tillari" title="Barcha CAREC mintaqaviy tillari" onchange="window.applyLanguage ? window.applyLanguage(this.value) : null">
                  <option value="" disabled selected>🌐 CAREC...</option>
                  <option value="uz">🇺🇿 O'zbekcha (UZ)</option>
                  <option value="kk">🇰🇿 Қазақша (KK)</option>
                  <option value="ky">🇰🇬 Кыргызча (KY)</option>
                  <option value="tg">🇹🇯 Тоҷикӣ (TG)</option>
                  <option value="tk">🇹🇲 Türkmençe (TK)</option>
                  <option value="az">🇦🇿 Azərbaycan (AZ)</option>
                  <option value="ge">🇬🇪 ქართული (GE)</option>
                  <option value="mn">🇲🇳 Монгол (MN)</option>
                  <option value="zh">🇨🇳 中文 (ZH)</option>
                  <option value="ru">🇷🇺 Русский (RU)</option>
                  <option value="en">🇬🇧 English (EN)</option>
                </select>
              </div>
            </div>
            ${authBtnHTML}
            <button type="button" class="nav-burger" aria-label="Menu" aria-expanded="false"><span></span><span></span><span></span></button>
          </div>
        </div>
      </nav>
    `;
  }

  function footerHTML() {
    return `
      <footer class="footer">
        <div class="container-wide">
          <div class="footer-top">
            <div class="footer-brand">
              <h4>RCGA</h4>
              <p data-uz="Regional Center for Green Agriculture — CAREC mintaqasi bo'ylab yashil qishloq xo'jaligi, iqlimga moslashgan dehqonchilik va raqamli agrosanoat sohasidagi bilim va innovatsiyalar markazi."
                 data-ru="Региональный центр зеленого сельского хозяйства — центр знаний и инноваций в области климатически устойчивого сельского хозяйства в регионе ЦАРИЭС."
                 data-en="Regional Center for Green Agriculture — regional knowledge hub for climate-adaptive agriculture and digital agrarian tech across CAREC countries.">
                Regional Center for Green Agriculture — CAREC mintaqasi bo'ylab yashil qishloq xo'jaligi, iqlimga moslashgan dehqonchilik va raqamli agrosanoat sohasidagi bilim va innovatsiyalar markazi.
              </p>
              <div class="footer-social">
                <a href="#" aria-label="Telegram"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M21.5 4.5L2.5 12l5 1.5L17 7l-7 8 7 5 4.5-15.5z"/></svg></a>
                <a href="#" aria-label="LinkedIn"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M4 4h4v16H4zm2-3a2 2 0 110 4 2 2 0 010-4zm5 7h4v2c.6-1 2-2.5 4-2.5 4 0 5 2.5 5 6V20h-4v-5c0-1.5-.5-3-2-3s-2.5 1-2.5 3v5H11V8z"/></svg></a>
                <a href="#" aria-label="YouTube"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M22 7.5c-.2-1.5-1-2.5-2.5-2.7C17 4.5 12 4.5 12 4.5s-5 0-7.5.3C3 5 2.2 6 2 7.5 1.7 10 1.7 14 2 16.5c.2 1.5 1 2.5 2.5 2.7C7 19.5 12 19.5 12 19.5s5 0 7.5-.3c1.5-.2 2.3-1.2 2.5-2.7.3-2.5.3-6.5 0-9zM10 15V9l5 3-5 3z"/></svg></a>
                <a href="#" aria-label="Facebook"><svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M14 9V7c0-1 1-1 1-1h2V2h-3c-3 0-4 2-4 4v3H8v4h2v9h4v-9h3l1-4h-4z"/></svg></a>
              </div>
            </div>
            <div class="footer-col">
              <h5 data-uz="Platforma" data-ru="Платформа" data-en="Platform">Platforma</h5>
              <ul>
                <li><a href="index.html" data-uz="Bosh sahifa" data-ru="Главная" data-en="Home">Bosh sahifa</a></li>
                <li><a href="library.html" data-uz="Elektron kutubxona" data-ru="Электронная библиотека" data-en="Digital Library">Elektron kutubxona</a></li>
                <li><a href="services.html" data-uz="Xizmatlar" data-ru="Услуги" data-en="Services">Xizmatlar</a></li>
                <li><a href="startups.html" data-uz="Talabalar startaplari" data-ru="Студенческие стартапы" data-en="Students' Start-ups">Talabalar startaplari</a></li>
                <li><a href="policy.html" data-uz="Siyosat va moliyalashtirish" data-ru="Политика и финансирование" data-en="Policy and Finance">Siyosat va moliyalashtirish</a></li>
                <li><a href="publications.html" data-uz="Ilmiy nashrlar" data-ru="Публикации" data-en="Publications">Ilmiy nashrlar</a></li>
                <li><a href="events.html" data-uz="Tadbirlar" data-ru="События" data-en="Events">Tadbirlar</a></li>
                <li><a href="news.html" data-uz="Yangiliklar" data-ru="Новости" data-en="News">Yangiliklar</a></li>
                <li><a href="institutions.html" data-uz="Hamkor muassasalar" data-ru="Учреждения" data-en="Institutions">Hamkor muassasalar</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h5 data-uz="Hamjamiyat" data-ru="Сообщество" data-en="Community">Hamjamiyat</h5>
              <ul>
                <li><a href="about.html" data-uz="RCGA haqida" data-ru="О RCGA" data-en="About RCGA">RCGA haqida</a></li>
                <li><a href="search.html" data-uz="Global qidiruv" data-ru="Глобальный поиск" data-en="Global Search">Global qidiruv</a></li>
                <li><a href="docs" target="_blank" data-uz="API hujjatlar" data-ru="Документация API" data-en="API Docs">API hujjatlar</a></li>
              </ul>
            </div>
            <div class="footer-col">
              <h5 data-uz="Hisob" data-ru="Аккаунт" data-en="Account">Hisob</h5>
              <ul>
                <li><a href="login.html" data-uz="Kirish" data-ru="Войти" data-en="Login">Kirish</a></li>
                <li><a href="login.html#register" data-uz="Ro'yxatdan o'tish" data-ru="Регистрация" data-en="Register">Ro'yxatdan o'tish</a></li>
              </ul>
            </div>
          </div>
          <div class="footer-bottom">
            <div>© 2026 RCGA Digital Platform. CAREC Regional Initiative.</div>
            <div class="footer-bottom-links">
              <span>CAREC Countries (8)</span>
              <span>UZ · RU · EN</span>
              <span>v1.0</span>
            </div>
          </div>
        </div>
      </footer>
    `;
  }

  // Render
  const body = document.body;
  const active = body.dataset.page || '';
  const dark = body.dataset.darkNav === 'true';

  const navMount = document.getElementById('nav-mount');
  const footerMount = document.getElementById('footer-mount');
  if (navMount) navMount.outerHTML = navHTML(active, dark);
  if (footerMount) footerMount.outerHTML = footerHTML();

  // Dropdowns (touch / click) and mobile burger
  const navEl = document.querySelector('nav.nav');
  if (navEl) {
    navEl.querySelectorAll('.has-sub > .nav-trigger').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const li = btn.parentElement, open = !li.classList.contains('open');
        navEl.querySelectorAll('.has-sub.open').forEach(x => { x.classList.remove('open'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
        li.classList.toggle('open', open);
        btn.setAttribute('aria-expanded', String(open));
      });
    });
    document.addEventListener('click', () => navEl.querySelectorAll('.has-sub.open').forEach(x => x.classList.remove('open')));
    document.addEventListener('keydown', e => { if (e.key === 'Escape') navEl.classList.remove('menu-open'); });
    const burger = navEl.querySelector('.nav-burger');
    if (burger) burger.addEventListener('click', () => {
      const open = navEl.classList.toggle('menu-open');
      burger.setAttribute('aria-expanded', String(open));
    });
  }

  // Load floating chatbot widget on all pages except full-screen chat.html
  if (active !== 'chat') {
    const existingWidget = document.getElementById('rcga-chatbot-script');
    if (!existingWidget) {
      const widgetScript = document.createElement('script');
      widgetScript.id = 'rcga-chatbot-script';
      widgetScript.src = 'assets/chatbot-widget.js';
      document.body.appendChild(widgetScript);
    }
  }
})();
