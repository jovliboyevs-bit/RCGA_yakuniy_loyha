import { Page } from '../Page';
import { Nav, Footer } from '../Layout';
import { initPage } from '../behaviors/chat.js';
import './chat.css';

export default function RoutePage() {
  return <Page page="chat" title="RCGA Assistant — Sun'iy Intellekt Maslahatchisi" description="RCGA sun'iy intellekt agromaslahatchisi: Markaziy Osiyo qishloq xo'jaligi, suv resurslari, tuproq unumdorligi va ilmiy nashrlar bo'yicha interaktiv yordamchi." bodyClass="chat-page" dark={false} initialize={initPage}>
<div>
  {/* Shared RCGA Navigation Mount */}
  <Nav active="chat" dark={false} />
  {/* Main Chat Application Container */}
  <div className="chat-layout">
    {/* Sidebar */}
    <aside className="chat-sidebar" id="chat-sidebar">
      <div className="chat-sidebar-header">
        <button type="button" id="close-chat-sidebar" className="chat-icon-btn" aria-label="Panelni yopish">×</button>
        <button className="chat-new-btn" id="new-chat-btn">
          <span id="txt-new-chat">+ Yangi suhbat</span>
        </button>
      </div>
      <div className="chat-history-container" id="chat-history-container">
        <div className="chat-group-title" id="lbl-group-today">BUGUN</div>
        <div id="sessions-today" />
        <div className="chat-group-title" id="older-title" style={{display: 'none', marginTop: 14}}>OLDIN</div>
        <div id="sessions-older" />
      </div>
      <div className="chat-user-footer">
        <div className="chat-user-profile">
          <div className="chat-user-avatar" id="user-avatar-text">M</div>
          <div>
            <div className="chat-user-name" id="user-display-name">Mehmon foydalanuvchi</div>
          </div>
        </div>
        <button className="chat-config-btn" id="open-settings-btn" title="AI Model & API Sozlamalari">
          <svg width={17} height={17} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx={12} cy={12} r={3} /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" /></svg>
        </button>
      </div>
    </aside>
    {/* Main Chat Container */}
    <main className="chat-main">
      <div className="chat-topbar">
        <div className="chat-top-title">
          <button className="chat-icon-btn" id="toggle-sidebar-btn" title="Yon panelni yopish/ochish">
            <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M3 12h18M3 6h18M3 18h18" /></svg>
          </button>
          <span className="chat-status-dot" />
          <span id="chat-session-title">Suv resurslari haqida ayting</span>
        </div>
        <div className="chat-top-actions">
          <button type="button" className="chat-model-chip" id="chat-model-btn"><span id="chat-model-name">Standart model</span></button>
          <button className="chat-icon-btn" id="export-chat-btn" title="Suhbatni nusxalash">
            <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8M16 6l-4-4-4 4M12 2v13" /></svg>
          </button>
        </div>
      </div>
      {/* Messages Stream */}
      <div className="chat-thread" id="chat-thread">
        <div className="chat-thread-inner" id="messages-container">
          {/* Populated by JavaScript */}
        </div>
      </div>
      {/* Input Area */}
      <div className="chat-input-area">
        <div className="chat-input-container">
          {/* Suggestion pills for quick exploration */}
          <div className="chat-suggestions" id="chat-suggestions" />
          <div className="chat-prompt-box">
            <textarea className="chat-textarea" id="chat-textarea" placeholder="RCGA Assistant'ga savol bering..." rows={1} defaultValue={""} />
            <div className="chat-prompt-actions">
              <button className="chat-send-btn" id="chat-send-btn" title="Yuborish" disabled>
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="M12 19V5M5 12l7-7 7 7" /></svg>
              </button>
            </div>
          </div>
          <div className="chat-disclaimer" id="lbl-disclaimer">RCGA ASSISTANT XATO QILISHI MUMKIN. MUHIM MA'LUMOTLARNI TEKSHIRING.</div>
        </div>
      </div>
    </main>
  </div>
  {/* AI settings: visitor's own OpenRouter key, then the model. Texts are set by behaviors/chat.js */}
  <div className="modal-backdrop" id="settings-modal">
    <div className="modal-card" role="dialog" aria-modal="true" aria-labelledby="lbl-modal-title">
      <div className="ai-modal-head">
        <h3 id="lbl-modal-title">AI modeli sozlamalari</h3>
        <button type="button" id="close-settings-btn" className="ai-modal-close">×</button>
      </div>
      <p id="lbl-modal-desc" className="ai-modal-desc" />
      <div className="ai-label-row">
        <label id="lbl-modal-key" className="ai-label" htmlFor="openrouter-key-input">OpenRouter API kaliti</label>
        <a id="get-key-link" href="https://openrouter.ai/settings/keys" target="_blank" rel="noopener noreferrer" />
      </div>
      <div className="ai-key-row">
        <input type="password" id="openrouter-key-input" className="ai-input" autoComplete="off" spellCheck={false} placeholder="sk-or-v1-..." aria-describedby="ai-key-status" />
        <button type="button" id="check-key-btn" className="btn btn-outline btn-sm">Tekshirish</button>
      </div>
      <p id="ai-key-status" className="ai-status" role="status" />
      <div id="ai-model-block" hidden>
        <label id="lbl-modal-model" className="ai-label" htmlFor="model-search">Model</label>
        <input type="search" id="model-search" className="ai-input" autoComplete="off" />
        <select id="model-select" className="ai-model-select" size={7} aria-labelledby="lbl-modal-model" />
        <p id="model-info" className="ai-model-info" aria-live="polite" />
      </div>
      <div className="ai-modal-actions">
        <button type="button" id="clear-key-btn" className="btn btn-outline btn-sm">Kalitni o'chirish</button>
        <button type="button" id="save-key-btn" className="btn btn-primary btn-sm" disabled>Saqlash</button>
      </div>
    </div>
  </div>
  {/* Dedicated Multilingual Chat Application Logic */}
</div>
  </Page>;
}
