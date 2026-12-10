import { Page } from '../Page';
import { Nav, Footer } from '../Layout';
import { initSearch } from '../repo/search.js';
import '../repo/repo.css';

export default function RoutePage() {
  return <Page page="search" title="Qidiruv — RCGA" description="" bodyClass="" dark={false} initialize={initSearch}>
<div>
  <div className="scroll-progress" />
  <Nav active="search" dark={false} />
  <section className="page-hero">
    <div className="container-wide">
      <div className="crumbs">
        <a href="index.html" data-uz="Bosh sahifa" data-en="Home" data-ru="Главная">Bosh sahifa</a>
        <span className="sep">/</span>
        <span data-uz="Qidiruv" data-en="Search" data-ru="Поиск">Qidiruv</span>
      </div>
      <div className="eyebrow" data-uz="Global qidiruv · 1 240+ nashr · 200+ tadbir" data-en="Global Search · 1,240+ Publications · 200+ Events" data-ru="Глобальный поиск · 1 240+ публикаций · 200+ событий">Global qidiruv · 1 240+ nashr · 200+ tadbir</div>
      <h1>
        <span data-uz="Mintaqa bo'ylab" data-en="What are you" data-ru="Что вы">Mintaqa bo'ylab</span>{' '}
        <em data-uz="nima" data-en="looking for" data-ru="ищете">nima</em>{' '}
        <span data-uz="qidiryapsiz?" data-en="in the region?" data-ru="в регионе?">qidiryapsiz?</span>
      </h1>
      <p className="lead" data-uz="Nashrlar, tadbirlar, yangiliklar, muassasalar va mualliflar bo'yicha bir vaqtning o'zida qidiring." data-en="Search simultaneously across publications, events, news, institutions, and research authors." data-ru="Ищите одновременно среди публикаций, событий, новостей, институтов и авторов.">Nashrlar, tadbirlar, yangiliklar, muassasalar va mualliflar bo'yicha bir vaqtning o'zida qidiring.</p>
      <div className="search-bar reveal" style={{marginTop: 20, padding: '12px 16px'}}>
        <svg width={24} height={24} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2}><circle cx={11} cy={11} r={8} /><path d="M21 21l-4.3-4.3" /></svg>
        <input type="search" enterKeyHint="search" data-uz="Masalan: 'paxta hosildorligi', 'tuproq sho'rlanishi', 'Sentinel-2'..." data-en="E.g., 'cotton yield', 'soil salinity', 'Sentinel-2'..." data-ru="Например: 'урожайность хлопка', 'засоление почв', 'Sentinel-2'..." placeholder="Masalan: 'paxta hosildorligi', 'tuproq sho'rlanishi', 'Sentinel-2'..." style={{fontSize: 18}} defaultValue="" />
        <button id="s-go" className="btn btn-primary" data-uz="Qidirish" data-en="Search" data-ru="Поиск">Qidirish</button>
      </div>
      <div style={{marginTop: 24, fontSize: 13, color: 'var(--ink-500)'}}>
        <span data-uz="Mashhur qidiruvlar:" data-en="Trending searches:" data-ru="Популярные запросы:">Mashhur qidiruvlar:</span>
        <a href="#" style={{color: 'var(--green-700)', margin: '0 6px'}} data-uz="iqlim moslashuvi" data-en="climate adaptation" data-ru="климатическая адаптация">iqlim moslashuvi</a> ·
        <a href="#" style={{color: 'var(--green-700)', margin: '0 6px'}} data-uz="organik o'g'it" data-en="organic fertilizer" data-ru="органические удобрения">organik o'g'it</a> ·
        <a href="#" style={{color: 'var(--green-700)', margin: '0 6px'}} data-uz="bug'doy seleksiyasi" data-en="wheat breeding" data-ru="селекция пшеницы">bug'doy seleksiyasi</a> ·
        <a href="#" style={{color: 'var(--green-700)', margin: '0 6px'}} data-uz="sun'iy yo'ldosh monitoringi" data-en="satellite telemetry" data-ru="спутниковый мониторинг">sun'iy yo'ldosh monitoringi</a>
      </div>
    </div>
  </section>
  {/* RESULTS */}
  <section className="section-sm">
    <div className="container-wide" style={{display: 'grid', gridTemplateColumns: '260px 1fr', gap: 64, alignItems: 'start'}}>
      <aside style={{position: 'sticky', top: 100}}>
        <h4 style={{fontSize: 13, letterSpacing: '.08em', textTransform: 'uppercase', color: 'var(--ink-500)', marginBottom: 16}} data-uz="Turi bo'yicha" data-en="By type" data-ru="По типу">Turi bo'yicha</h4>
        <div id="s-types" style={{display: 'flex', flexDirection: 'column', gap: 12}} {...{translate: 'no'}} />
      </aside>
      <main>
        <div style={{paddingBottom: 20, borderBottom: '1px solid var(--ink-200)', marginBottom: 28}}><strong id="s-count" style={{fontSize: 17}} {...{translate: 'no'}} /></div>
        <div id="s-results" style={{display: 'flex', flexDirection: 'column', gap: 18}} {...{translate: 'no'}} />
      </main>
    </div>
  </section>
  <Footer />
</div>
  </Page>;
}
