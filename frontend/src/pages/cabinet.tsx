import '../repo/repo.css';
import { Page } from '../Page';
import { Nav, Footer } from '../Layout';
import { initCabinet } from '../repo/cabinet.js';
import type { PageScope } from '../lifecycle';

const init = (scope: PageScope) => { void initCabinet(scope); };

export default function RoutePage() {
  return <Page page="cabinet" title="Data-entry cabinet — RCGA" description="" bodyClass="" dark={false} initialize={init}>
    <div>
      <div className="scroll-progress" />
      <Nav active="cabinet" dark={false} />
      <section className="page-hero" style={{ paddingBottom: 40 }}>
        <div className="container-wide">
          <div className="crumbs">
            <a href="index.html" data-uz="Bosh sahifa" data-en="Home" data-ru="Главная">Bosh sahifa</a>
            <span className="sep">/</span>
            <span data-uz="Kabinet" data-en="Cabinet" data-ru="Кабинет">Kabinet</span>
          </div>
          <h1 data-uz="Ma'lumot kiritish kabineti" data-en="Data-entry cabinet" data-ru="Кабинет ввода данных">Ma'lumot kiritish kabineti</h1>
          <p className="lead" data-uz="Universitetlar uchun: kutubxona materiallari va statistik indikatorlarni kiriting. Moderator tasdiqlagandan so'ng ular saytda e'lon qilinadi." data-en="For universities: enter library materials and statistical indicators. They are published after moderator approval." data-ru="Для университетов: вносите материалы библиотеки и статистические индикаторы. Они публикуются после одобрения модератором.">Universitetlar uchun: kutubxona materiallari va statistik indikatorlarni kiriting. Moderator tasdiqlagandan so'ng ular saytda e'lon qilinadi.</p>
        </div>
      </section>
      <section style={{ padding: '0 0 120px' }}>
        <div className="container-wide"><div id="cab-root" {...{ translate: 'no' }}><p className="rp-muted">…</p></div></div>
      </section>
      <Footer />
    </div>
  </Page>;
}
