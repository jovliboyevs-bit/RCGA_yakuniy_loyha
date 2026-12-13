import { RCGA_API } from '../../assets/api-client.js';
import { setHTML, setMessageHTML, escapeHTML, sourceURL } from '../security';
import { getAIKey, getAIModel, getChatState, getSession, saveChatState, setAIKey } from '../browser-session';
import { formatMarkdown } from '../chat-markdown';

const SOURCE_ICONS = { publication: '📄', resource: '📚', news: '📰', event: '📅', institution: '🏛️', indicator: '📊' };

export function initPage(scope) {

    (function () {
      // 1. Language Dictionary
      const I18N = {
        uz: {
          newChat: "+ Yangi suhbat",
          today: "BUGUN",
          older: "OLDIN",
          guestUser: "Mehmon foydalanuvchi",
          defaultTitle: "Yangi suhbat",
          placeholder: "RCGA Assistant'ga savol bering...",
          disclaimer: "RCGA ASSISTANT XATO QILISHI MUMKIN. MUHIM MA'LUMOTLARNI TEKSHIRING.",
          senderYou: "Siz",
          sourcesTitle: "Foydalanilgan RCGA manbalari",
          error: "Kechirasiz, javob olishda xatolik yuz berdi. Iltimos, qayta urinib ko'ring.",
          modalTitle: "AI modeli sozlamalari",
          modalDesc: "Odatda chat saytning standart modeli bilan ishlaydi. O'zingizning OpenRouter kalitingizni kiritsangiz, modelni o'zingiz tanlaysiz va sarf sizning OpenRouter hisobingizdan yechiladi. Kalit faqat shu brauzer tabida turadi, serverda saqlanmaydi.",
          modalKey: "OpenRouter API kaliti",
          modalGetKey: "Kalit olish",
          modalCheck: "Tekshirish",
          modalChecking: "Kalit tekshirilmoqda...",
          modalKeyOk: "Kalit ishlayapti. Endi modelni tanlang.",
          modalKeyEmpty: "Avval kalitni kiriting.",
          modalSavedKey: "Saqlangan kalit ishlatilyapti",
          modalModel: "Model",
          modalSearch: "Model nomi bo'yicha qidirish",
          modalNoMatch: "Bunday model topilmadi.",
          modelFree: "Bepul",
          modelVaries: "Narxi OpenRouter tanlagan modelga bog'liq",
          modelPrice: "Savol: {in}, javob: {out} (1 million token uchun)",
          defaultModel: "Standart model",
          modelButton: "AI modelini tanlash",
          modalClose: "Yopish",
          modalClear: "Kalitni o'chirish",
          modalSave: "Saqlash",
          chips: [
            { label: "💧 Suv resurslari", query: "Suv resurslari haqida ayting" },
            { label: "🌱 Tuproq sho'rlanishi", query: "Sho'rlangan tuproqlarni tiklash bo'yicha tavsiyalar" },
            { label: "🌾 Halofitlar", query: "Halofit ekinlarini yetishtirish metodikasi" },
            { label: "📡 Raqamli agrotex", query: "Raqamli agrotexnologiyalar va ekin monitoringi" },
            { label: "📚 Nashrlar", query: "RCGA bazasidagi eng dolzarb ilmiy nashrlar" }
          ]
        },
        ru: {
          newChat: "+ Новый диалог",
          today: "СЕГОДНЯ",
          older: "РАНЕЕ",
          guestUser: "Гостевой пользователь",
          defaultTitle: "Новый диалог",
          placeholder: "Задайте вопрос RCGA Assistant...",
          disclaimer: "RCGA ASSISTANT МОЖЕТ ОШИБАТЬСЯ. ПРОВЕРЯЙТЕ ВАЖНУЮ ИНФОРМАЦИЮ.",
          senderYou: "Вы",
          sourcesTitle: "Использованные источники RCGA",
          error: "К сожалению, произошла ошибка. Пожалуйста, повторите попытку.",
          modalTitle: "Настройки ИИ-модели",
          modalDesc: "Обычно чат работает на стандартной модели сайта. Если ввести свой ключ OpenRouter, вы сможете выбрать модель сами, а расходы спишутся с вашего счёта OpenRouter. Ключ хранится только в этой вкладке браузера и не сохраняется на сервере.",
          modalKey: "API-ключ OpenRouter",
          modalGetKey: "Получить ключ",
          modalCheck: "Проверить",
          modalChecking: "Проверяем ключ...",
          modalKeyOk: "Ключ работает. Теперь выберите модель.",
          modalKeyEmpty: "Сначала введите ключ.",
          modalSavedKey: "Используется сохранённый ключ",
          modalModel: "Модель",
          modalSearch: "Поиск по названию модели",
          modalNoMatch: "Такая модель не найдена.",
          modelFree: "Бесплатно",
          modelVaries: "Цена зависит от модели, которую выберет OpenRouter",
          modelPrice: "Вопрос: {in}, ответ: {out} (за 1 млн токенов)",
          defaultModel: "Стандартная модель",
          modelButton: "Выбрать модель ИИ",
          modalClose: "Закрыть",
          modalClear: "Удалить ключ",
          modalSave: "Сохранить",
          chips: [
            { label: "💧 Водные ресурсы", query: "Расскажите о водных ресурсах и орошении" },
            { label: "🌱 Засоление почв", query: "Рекомендации по восстановлению засоленных почв" },
            { label: "🌾 Галофиты", query: "Методика выращивания галофитных культур" },
            { label: "📡 Цифровой агротех", query: "Цифровые агротехнологии и спутниковый мониторинг" },
            { label: "📚 Публикации", query: "Актуальные научные публикации в базе знаний RCGA" }
          ]
        },
        en: {
          newChat: "+ New Chat",
          today: "TODAY",
          older: "PREVIOUS",
          guestUser: "Guest User",
          defaultTitle: "New chat",
          placeholder: "Ask RCGA Assistant a question...",
          disclaimer: "RCGA ASSISTANT MAY MAKE MISTAKES. VERIFY IMPORTANT INFORMATION.",
          senderYou: "You",
          sourcesTitle: "RCGA Sources Referenced",
          error: "Sorry, an error occurred while fetching the response. Please try again.",
          modalTitle: "AI model settings",
          modalDesc: "By default the chat uses the site's standard model. Enter your own OpenRouter key to choose the model yourself; usage is charged to your OpenRouter account. The key stays in this browser tab and is not stored on the server.",
          modalKey: "OpenRouter API key",
          modalGetKey: "Get a key",
          modalCheck: "Check",
          modalChecking: "Checking the key...",
          modalKeyOk: "The key works. Now choose a model.",
          modalKeyEmpty: "Enter a key first.",
          modalSavedKey: "Using the saved key",
          modalModel: "Model",
          modalSearch: "Search by model name",
          modalNoMatch: "No model matches.",
          modelFree: "Free",
          modelVaries: "Price depends on the model OpenRouter picks",
          modelPrice: "Input: {in}, output: {out} (per 1M tokens)",
          defaultModel: "Default model",
          modelButton: "Choose the AI model",
          modalClose: "Close",
          modalClear: "Remove key",
          modalSave: "Save",
          chips: [
            { label: "💧 Water Resources", query: "Tell me about water resources and irrigation" },
            { label: "🌱 Soil Salinity", query: "Recommendations for restoring saline soils" },
            { label: "🌾 Halophytes", query: "Methods for cultivating halophyte crops" },
            { label: "📡 Digital Agritech", query: "Digital agrarian technology and crop monitoring" },
            { label: "📚 Publications", query: "Latest research publications in RCGA repository" }
          ]
        }
      };

      let currentLang = 'uz';
      try {
        currentLang = localStorage.getItem('rcga_lang') || 'uz';
      } catch (_) { }

      // 2. Chat State Management
      getSession();
      const chat = getChatState();
      let sessions = chat.sessions;
      let currentSessionId = chat.activeId;

      function saveSessions(sessions) {
        chat.sessions = sessions;
        saveChatState();
      }

      // Seed initial sample session matching screenshot 1 if completely empty
      if (sessions.length === 0) {
        const initialSession = {
          id: 'session-' + Date.now(),
          title: "Suv resurslari haqida ayting",
          createdAt: new Date().toISOString(),
          messages: [
            {
              role: "user",
              content: "Suv resurslari haqida ayting",
              timestamp: new Date().toISOString()
            },
            {
              role: "assistant",
              content: "Suv resurslari bo'yicha RCGA platformasida bir necha muhim tadqiqotlar mavjud. Eng dolzarblari:\n\n1. **Orol dengizi havzasida barqaror sug'orish** — sun'iy yo'ldosh va IoT sensorlari asosida 27% suv tejash imkonini beruvchi model (D. Egamberdiyeva, 2026).\n2. **Amudaryo transchegaraviy suv boshqaruvi** — 30 yillik mintaqaviy tahlil (K. Akramov, 2025).\n3. **Damcha sug'orish samaradorligi** — Farg'ona vodiysida olib borilgan tajribalar.\n\nBirinchi maqolani o'qish uchun *Publications* bo'limiga o'ting yoki DOI: `10.1234/rcga.2026.0421` orqali toping. Yordam berishimni davom ettirmoqchimisiz?",
              timestamp: new Date().toISOString(),
              sources: [
                { title: "Markaziy Osiyo Qishloq Xo'jaligida Suv Resurslarini Boshqarish", doi: "10.1234/rcga.2026.0421", url: "publications.html" }
              ]
            }
          ]
        };
        sessions.push(initialSession);
        saveSessions(sessions);
        currentSessionId = initialSession.id;
      }

      if (!currentSessionId || !sessions.find(s => s.id === currentSessionId)) {
        currentSessionId = sessions[0].id;
      }
      chat.activeId = currentSessionId;

      // DOM Elements
      const sidebar = document.getElementById('chat-sidebar');
      const toggleSidebarBtn = document.getElementById('toggle-sidebar-btn');
      const newChatBtn = document.getElementById('new-chat-btn');
      const txtNewChat = document.getElementById('txt-new-chat');
      const lblGroupToday = document.getElementById('lbl-group-today');
      const sessionsTodayEl = document.getElementById('sessions-today');
      const sessionsOlderEl = document.getElementById('sessions-older');
      const olderTitleEl = document.getElementById('older-title');
      const sessionTitleEl = document.getElementById('chat-session-title');
      const messagesContainer = document.getElementById('messages-container');
      const chatThread = document.getElementById('chat-thread');
      const textarea = document.getElementById('chat-textarea');
      const sendBtn = document.getElementById('chat-send-btn');
      const exportBtn = document.getElementById('export-chat-btn');
      const suggestionsBox = document.getElementById('chat-suggestions');
      const userDisplayName = document.getElementById('user-display-name');
      const userAvatarText = document.getElementById('user-avatar-text');
      const lblDisclaimer = document.getElementById('lbl-disclaimer');

      // Update User Card info
      function updateUserInfo() {
        try {
          const u = getSession()?.user;
          if (u) {
            userDisplayName.textContent = u.full_name || u.email;
            userAvatarText.textContent = (u.full_name || u.email || 'M').charAt(0).toUpperCase();
          } else {
            userDisplayName.textContent = (I18N[currentLang] || I18N.uz).guestUser;
            userAvatarText.textContent = 'M';
          }
        } catch (_) { }
      }

      // 3. Apply Language to Chat UI
      function updateLanguage(lang) {
        if (!I18N[lang]) lang = 'uz';
        currentLang = lang;
        try { localStorage.setItem('rcga_lang', lang); } catch(_) {}

        const t = I18N[lang];
        if (txtNewChat) txtNewChat.textContent = t.newChat;
        if (lblGroupToday) lblGroupToday.textContent = t.today;
        if (olderTitleEl) olderTitleEl.textContent = t.older;
        if (textarea) textarea.placeholder = t.placeholder;
        if (lblDisclaimer) lblDisclaimer.textContent = t.disclaimer;

        for (const [id, text] of Object.entries({
          'lbl-modal-title': t.modalTitle, 'lbl-modal-desc': t.modalDesc, 'lbl-modal-key': t.modalKey,
          'get-key-link': `${t.modalGetKey} ↗`, 'check-key-btn': t.modalCheck, 'lbl-modal-model': t.modalModel,
          'clear-key-btn': t.modalClear, 'save-key-btn': t.modalSave,
        })) document.getElementById(id).textContent = text;
        modelSearch.placeholder = t.modalSearch;
        closeSettingsBtn.setAttribute('aria-label', t.modalClose);
        openSettingsBtn.title = t.modalTitle;
        modelBtn.title = t.modelButton;
        showModelName();

        // Re-render suggestion chips
        if (suggestionsBox) {
          setHTML(suggestionsBox, t.chips.map(c => `
            <button class="chat-suggestion-chip" data-query="${escapeHtml(c.query)}">
              ${escapeHtml(c.label)}
            </button>
          `).join(''));
        }

        updateUserInfo();
        renderMessages();
      }

      // Listen for navbar language switcher clicks
      scope.listen(document, 'click', (e) => {
        const langBtn = e.target.closest('[data-lang]');
        if (langBtn) {
          const lang = langBtn.dataset.lang;
          if (lang && lang !== currentLang) {
            updateLanguage(lang);
          }
        }
      });

      // 4. Render Functions
      function renderSidebar() {
        setHTML(sessionsTodayEl, '');
        setHTML(sessionsOlderEl, '');

        const now = new Date();
        const todayStr = now.toDateString();

        let olderCount = 0;

        sessions.forEach(sess => {
          const sessDate = new Date(sess.createdAt);
          const isToday = sessDate.toDateString() === todayStr;

          const item = document.createElement('div');
          item.className = 'chat-session-link' + (sess.id === currentSessionId ? ' active' : '');
          setHTML(item, `
            <span class="chat-session-text" title="${escapeHtml(sess.title)}">${escapeHtml(sess.title)}</span>
            <button class="chat-session-del" title="O'chirish" data-id="${escapeHtml(sess.id)}">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          `);

          scope.listen(item, 'click', (e) => {
            if (e.target.closest('.chat-session-del')) return;
            switchSession(sess.id);
          });

          const delBtn = item.querySelector('.chat-session-del');
          scope.listen(delBtn, 'click', (e) => {
            e.stopPropagation();
            deleteSession(sess.id);
          });

          if (isToday) {
            sessionsTodayEl.appendChild(item);
          } else {
            olderCount++;
            sessionsOlderEl.appendChild(item);
          }
        });

        olderTitleEl.style.display = olderCount > 0 ? 'block' : 'none';
      }

      function getCurrentSession() {
        return sessions.find(s => s.id === currentSessionId) || sessions[0];
      }

      function escapeHtml(str) {
        return (str || '').replace(/&/g, '&amp;')
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;');
      }

      function renderMessages() {
        const session = getCurrentSession();
        const t = I18N[currentLang] || I18N.uz;

        sessionTitleEl.textContent = session.title || t.defaultTitle;
        setHTML(messagesContainer, '');

        session.messages.forEach(msg => {
          const msgEl = document.createElement('div');
          msgEl.className = 'chat-msg ' + msg.role;

          if (msg.role === 'user') {
            setMessageHTML(msgEl, `
              <div class="chat-msg-avatar">S</div>
              <div class="chat-msg-content">
                <div class="chat-msg-header">
                  <span class="chat-msg-sender">${t.senderYou}</span>
                </div>
                <div class="chat-msg-text">
                  <p>${escapeHtml(msg.content)}</p>
                </div>
              </div>
            `);
          } else {
            let sourcesHTML = '';
            if (msg.sources && msg.sources.length > 0) {
              sourcesHTML = `
                <div class="chat-sources-block">
                  <div class="chat-sources-title">${t.sourcesTitle}</div>
                  <div class="chat-sources-list">
                    ${msg.sources.map(source => {
                      const href = sourceURL(source?.url);
                      const doi = source?.doi ? ` (DOI: ${escapeHTML(source.doi)})` : '';
                      const label = `${SOURCE_ICONS[source?.type] || '📄'} ${escapeHTML(source?.title)}${doi}`;
                      return href ? `<a href="${escapeHTML(href)}" class="chat-source-item">${label} ↗</a>`
                        : `<span class="chat-source-item">${label}</span>`;
                    }).join('')}
                  </div>
                </div>
              `;
            }

            setMessageHTML(msgEl, `
              <div class="chat-msg-avatar">R</div>
              <div class="chat-msg-content">
                <div class="chat-msg-header">
                  <span class="chat-msg-sender">RCGA Assistant</span>
                  <span class="chat-badge-ai">AI</span>
                </div>
                <div class="chat-msg-text">
                  ${formatMarkdown(msg.content)}
                  ${sourcesHTML}
                </div>
              </div>
            `);
          }

          messagesContainer.appendChild(msgEl);
        });

        chatThread.scrollTop = chatThread.scrollHeight;
      }

      function switchSession(id) {
        sidebar.classList.remove('open');
        currentSessionId = id;
        chat.activeId = id;
        saveChatState();
        renderSidebar();
        renderMessages();
      }

      function deleteSession(id) {
        sessions = sessions.filter(s => s.id !== id);
        if (!sessions.length) {
          createNewSession();
          return;
        }
        if (currentSessionId === id) {
          currentSessionId = sessions[0].id;
          chat.activeId = currentSessionId;
        }
        saveSessions(sessions);
        renderSidebar();
        renderMessages();
      }

      function createNewSession() {
        const t = I18N[currentLang] || I18N.uz;
        const newSess = {
          id: 'session-' + Date.now(),
          title: t.defaultTitle,
          createdAt: new Date().toISOString(),
          messages: []
        };
        sessions.unshift(newSess);
        currentSessionId = newSess.id;
        chat.activeId = currentSessionId;
        saveSessions(sessions);
        renderSidebar();
        renderMessages();
        sidebar.classList.remove('open');
        textarea.focus();
      }

      // 5. Send Message Logic
      async function handleSend() {
        const text = textarea.value.trim();
        if (!text) return;

        const session = getCurrentSession();
        const t = I18N[currentLang] || I18N.uz;

        // Rename session if default title
        if (session.messages.length === 0 || session.title === "Yangi suhbat" || session.title === "Новый диалог" || session.title === "New chat") {
          session.title = text.length > 38 ? text.substring(0, 38) + '...' : text;
          sessionTitleEl.textContent = session.title;
        }

        // Add user message
        const userMsg = {
          role: "user",
          content: text,
          timestamp: new Date().toISOString()
        };
        session.messages.push(userMsg);
        saveSessions(sessions);
        renderSidebar();
        renderMessages();

        textarea.value = '';
        chat.draft = '';
        saveChatState();
        textarea.style.height = 'auto';
        sendBtn.disabled = true;

        // Add typing indicator
        const typingEl = document.createElement('div');
        typingEl.className = 'chat-msg assistant typing-msg';
        setHTML(typingEl, `
          <div class="chat-msg-avatar">R</div>
          <div class="chat-msg-content">
            <div class="chat-msg-header">
              <span class="chat-msg-sender">RCGA Assistant</span>
              <span class="chat-badge-ai">AI</span>
            </div>
            <div class="chat-typing">
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
              <span class="typing-dot"></span>
            </div>
          </div>
        `);
        messagesContainer.appendChild(typingEl);
        chatThread.scrollTop = chatThread.scrollHeight;

        try {
          // Prepare history
          const historyPayload = session.messages.slice(-6).map(m => ({
            role: m.role,
            content: m.content
          }));

          // Pass currentLang so AI answers in selected language
          const responseData = await RCGA_API.askAI(text, currentLang, historyPayload, scope.signal);
          if (!scope.active || chat !== getChatState()) return;
          typingEl.remove();

          const assistantMsg = {
            role: "assistant",
            content: responseData.response,
            timestamp: new Date().toISOString(),
            sources: Array.isArray(responseData.relevant_sources) ? responseData.relevant_sources : []
          };
          session.messages.push(assistantMsg);
          saveSessions(sessions);
          renderMessages();
        } catch (err) {
          if (!scope.active || chat !== getChatState()) return;
          typingEl.remove();
          const errorMsg = {
            role: "assistant",
            content: t.error,
            timestamp: new Date().toISOString()
          };
          session.messages.push(errorMsg);
          saveSessions(sessions);
          renderMessages();
        }
      }

      // Auto-resize textarea and enable button
      scope.listen(textarea, 'input', () => {
        chat.draft = textarea.value;
        textarea.style.height = 'auto';
        textarea.style.height = Math.min(textarea.scrollHeight, 160) + 'px';
        sendBtn.disabled = !textarea.value.trim();
      });

      // Keypress shortcuts: Enter sends, Shift+Enter new line
      scope.listen(textarea, 'keydown', (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
          e.preventDefault();
          handleSend();
        }
      });

      // Shortcut: Cmd/Ctrl + N for new chat
      scope.listen(window, 'keydown', (e) => {
        if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'n') {
          e.preventDefault();
          createNewSession();
        }
      });

      scope.listen(sendBtn, 'click', handleSend);
      scope.listen(newChatBtn, 'click', createNewSession);

      // Suggestions chips delegation
      if (suggestionsBox) {
        scope.listen(suggestionsBox, 'click', (e) => {
          const chip = e.target.closest('.chat-suggestion-chip');
          if (chip) {
            textarea.value = chip.dataset.query;
            textarea.dispatchEvent(new Event('input'));
            handleSend();
          }
        });
      }

      // Toggle Sidebar (mobile / responsive)
      if (toggleSidebarBtn) {
        scope.listen(toggleSidebarBtn, 'click', () => {
          sidebar.classList.toggle('open');
          if (sidebar.classList.contains('open') && window.matchMedia('(max-width: 768px)').matches) {
            document.getElementById('close-chat-sidebar')?.focus();
          }
        });
      }

      scope.listen(document.getElementById('close-chat-sidebar'), 'click', () => {
        sidebar.classList.remove('open');
        toggleSidebarBtn.focus();
      });

      // Export chat to clipboard
      if (exportBtn) {
        scope.listen(exportBtn, 'click', () => {
          const session = getCurrentSession();
          const t = I18N[currentLang] || I18N.uz;
          let transcript = `RCGA ASSISTANT CHAT TRANSCRIPT\n${session.title}\n${new Date().toLocaleString()}\n----------------------------------------\n\n`;
          session.messages.forEach(m => {
            const role = m.role === 'user' ? t.senderYou : 'RCGA Assistant';
            transcript += `[${role}]:\n${m.content}\n\n`;
          });
          if (!navigator.clipboard?.writeText) {
            window.prompt(currentLang === 'en' ? 'Copy the conversation' : currentLang === 'ru' ? 'Скопируйте диалог' : 'Suhbat matnini nusxalang', transcript);
            return;
          }
          navigator.clipboard.writeText(transcript).then(() => {
            alert(currentLang === 'ru' ? "Диалог скопирован в буфер обмена!" : (currentLang === 'en' ? "Chat copied to clipboard!" : "Suhbat to'liq nusxalandi!"));
          }).catch(() => {
            alert("Nusxalashda xatolik.");
          });
        });
      }

      // AI settings: the visitor's own OpenRouter key is checked first, then a model is chosen.
      const settingsModal = document.getElementById('settings-modal');
      const openSettingsBtn = document.getElementById('open-settings-btn');
      const modelBtn = document.getElementById('chat-model-btn');
      const closeSettingsBtn = document.getElementById('close-settings-btn');
      const keyInput = document.getElementById('openrouter-key-input');
      const checkKeyBtn = document.getElementById('check-key-btn');
      const keyStatus = document.getElementById('ai-key-status');
      const modelBlock = document.getElementById('ai-model-block');
      const modelSearch = document.getElementById('model-search');
      const modelSelect = document.getElementById('model-select');
      const modelInfo = document.getElementById('model-info');
      const saveKeyBtn = document.getElementById('save-key-btn');
      const clearKeyBtn = document.getElementById('clear-key-btn');

      let models = [];
      let checkedKey = '';
      let chosenModel = null;
      let checkRun = 0;
      let settingsOpener = null;

      const texts = () => I18N[currentLang] || I18N.uz;

      function showModelName() {
        document.getElementById('chat-model-name').textContent = getAIModel()?.name || texts().defaultModel;
      }

      function setKeyStatus(text, state = '') {
        keyStatus.textContent = text;
        keyStatus.dataset.state = state;
      }

      function describeModel(model) {
        const t = texts();
        if (model.prompt_price === null || model.completion_price === null) return t.modelVaries;
        if (!model.prompt_price && !model.completion_price) return t.modelFree;
        const usd = value => `$${value < 0.1 ? +value.toFixed(4) : value.toFixed(2)}`;
        return t.modelPrice.replace('{in}', usd(model.prompt_price)).replace('{out}', usd(model.completion_price));
      }

      function chooseModel(model) {
        chosenModel = model;
        modelInfo.textContent = model ? `${model.id}. ${describeModel(model)}` : '';
        saveKeyBtn.disabled = !checkedKey || !model;
      }

      function renderModels() {
        const words = modelSearch.value.toLowerCase().split(/\s+/).filter(Boolean);
        const found = models.filter(m => words.every(w => `${m.name} ${m.id}`.toLowerCase().includes(w)));
        modelSelect.replaceChildren(...found.map(m => new Option(m.name, m.id)));
        const shown = found.find(m => m.id === chosenModel?.id) || (words.length ? found[0] : null);
        modelSelect.value = shown?.id ?? '';
        chooseModel(shown || null);
        if (shown) modelSelect.selectedOptions[0]?.scrollIntoView({ block: 'nearest' });
        else if (!found.length) modelInfo.textContent = texts().modalNoMatch;
      }

      function resetKeyCheck() {
        checkRun++;
        checkedKey = '';
        models = [];
        modelBlock.hidden = true;
        modelSearch.value = '';
        checkKeyBtn.disabled = false;
        chooseModel(null);
        setKeyStatus('');
      }

      async function checkKey() {
        const key = keyInput.value.trim() || getAIKey();
        resetKeyCheck();
        if (!key) {
          setKeyStatus(texts().modalKeyEmpty, 'error');
          keyInput.focus();
          return;
        }
        const run = checkRun;
        checkKeyBtn.disabled = true;
        setKeyStatus(texts().modalChecking);
        const result = await RCGA_API.getAIModels(key, currentLang, scope.signal);
        if (!scope.active || run !== checkRun) return;
        checkKeyBtn.disabled = false;
        if (result.error) {
          setKeyStatus(result.error, 'error');
          return;
        }
        checkedKey = key;
        models = result.models;
        const wanted = getAIModel()?.id;
        chosenModel = models.find(m => m.id === wanted) || models.find(m => m.id === result.default_model) || models[0];
        setKeyStatus(key === getAIKey() ? texts().modalSavedKey : texts().modalKeyOk, 'ok');
        modelBlock.hidden = false;
        renderModels();
      }

      function openSettings(event) {
        settingsOpener = event.currentTarget;
        keyInput.value = '';
        resetKeyCheck();
        clearKeyBtn.hidden = !getAIKey();
        settingsModal.classList.add('open');
        keyInput.focus();
        if (getAIKey()) checkKey();
      }

      function closeSettings() {
        checkRun++;
        keyInput.value = '';
        settingsModal.classList.remove('open');
        settingsOpener?.focus();
      }

      scope.listen(openSettingsBtn, 'click', openSettings);
      scope.listen(modelBtn, 'click', openSettings);
      scope.listen(closeSettingsBtn, 'click', closeSettings);
      scope.listen(settingsModal, 'click', (e) => { if (e.target === settingsModal) closeSettings(); });
      scope.listen(settingsModal, 'keydown', (e) => { if (e.key === 'Escape') closeSettings(); });
      scope.listen(keyInput, 'input', resetKeyCheck);
      scope.listen(keyInput, 'keydown', (e) => { if (e.key === 'Enter') checkKey(); });
      scope.listen(checkKeyBtn, 'click', checkKey);
      scope.listen(modelSearch, 'input', renderModels);
      scope.listen(modelSelect, 'change', () => chooseModel(models.find(m => m.id === modelSelect.value) || null));
      scope.listen(saveKeyBtn, 'click', () => {
        setAIKey(checkedKey, { id: chosenModel.id, name: chosenModel.name });
        showModelName();
        closeSettings();
      });
      scope.listen(clearKeyBtn, 'click', () => {
        setAIKey('');
        showModelName();
        closeSettings();
      });

      scope.listen(window, 'pagehide', saveChatState);
      scope.onCleanup(saveChatState);

      // Initial Render & Setup Language
      renderSidebar();
      updateLanguage(currentLang);

      // A draft from the widget stays in this tab and requires a manual send.
      if (chat.draft) {
        textarea.value = chat.draft;
        textarea.dispatchEvent(new Event('input'));
      }

    })();
  
}
