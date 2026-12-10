import '../repo/repo.css';
import { Page } from '../Page';
import { Nav, Footer } from '../Layout';
import { initTheme } from '../repo/theme.js';
import type { PageScope } from '../lifecycle';

const init = (scope: PageScope) => { void initTheme(scope); };

export default function RoutePage() {
  return <Page page="themes" title="Thematic areas — RCGA" description="" bodyClass="" dark={false} initialize={init}>
    <div>
      <div className="scroll-progress" />
      <Nav active="themes" dark={false} />
      <section className="page-hero">
        <div className="container-wide">
          <div className="crumbs">
            <a href="index.html" data-uz="Bosh sahifa" data-en="Home" data-ru="Главная">Bosh sahifa</a>
            <span className="sep">/</span>
            <span data-uz="Tematik yo'nalishlar" data-en="Thematic areas" data-ru="Тематические направления">Tematik yo'nalishlar</span>
          </div>
          <div className="th-hero-num" id="th-num" {...{ translate: 'no' }} />
          <h1 id="th-title" data-uz="Tematik yo'nalishlar" data-en="Thematic areas" data-ru="Тематические направления">Tematik yo'nalishlar</h1>
          <p className="lead" id="th-lead" data-uz="RCGA ning 9 ta tematik yo'nalishi bo'yicha bilim, statistika va universitetlar ma'lumotlari." data-en="Knowledge, statistics and university data across RCGA's 9 thematic areas." data-ru="Знания, статистика и данные университетов по 9 тематическим направлениям RCGA.">RCGA ning 9 ta tematik yo'nalishi bo'yicha bilim, statistika va universitetlar ma'lumotlari.</p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingBottom: 120 }}>
        <div className="container-wide">
          <div id="th-list" {...{ translate: 'no' }} />
          <div id="th-ind" {...{ translate: 'no' }} style={{ marginBottom: 64 }} />
          <h2 className="th-sec-title" id="th-res-title" hidden />
          <div id="repo-root" {...{ translate: 'no' }} />
        </div>
      </section>
      <Footer />
    </div>
  </Page>;
}
