import '../repo/repo.css';
import { Page } from '../Page';
import { Nav, Footer } from '../Layout';

const LOGOS: { src: string; alt: string; dark: boolean; name: [string, string, string]; text: [string, string, string] }[] = [
  {
    "src": "assets/logo/carec-rcga-1-horizontal.svg",
    "alt": "1 · Horizontal",
    "dark": false,
    "name": [
      "Gorizontal",
      "1 · Horizontal",
      "Горизонтальный"
    ],
    "text": [
      "Ikonka + yozuv, CAREC belgisi bilan. Sayt sarlavhasi va hujjatlar uchun.",
      "Icon + wordmark with a CAREC tag. Best for the site header and documents.",
      "Иконка + надпись с меткой CAREC. Для шапки сайта и документов."
    ]
  },
  {
    "src": "assets/logo/carec-rcga-2-emblem.svg",
    "alt": "2 · Circular emblem",
    "dark": false,
    "name": [
      "Doira emblema",
      "2 · Circular emblem",
      "Круглая эмблема"
    ],
    "text": [
      "Muhr uslubidagi emblema, to'liq nom halqa bo'ylab. Sertifikat va muhrlar uchun.",
      "Seal-style emblem with the full name around the ring. Best for certificates and stamps.",
      "Эмблема-печать с полным названием по кругу. Для сертификатов и печатей."
    ]
  },
  {
    "src": "assets/logo/carec-rcga-3-stacked.svg",
    "alt": "3 · Stacked",
    "dark": false,
    "name": [
      "Vertikal",
      "3 · Stacked",
      "Вертикальный"
    ],
    "text": [
      "Plakat, muqova va ijtimoiy tarmoq avatarlari uchun vertikal variant.",
      "Vertical lock-up for posters, covers and social media avatars.",
      "Вертикальная версия для плакатов, обложек и аватаров соцсетей."
    ]
  },
  {
    "src": "assets/logo/carec-rcga-4-monogram.svg",
    "alt": "4 · Monogram (dark)",
    "dark": true,
    "name": [
      "Monogramma (to'q)",
      "4 · Monogram (dark)",
      "Монограмма (тёмная)"
    ],
    "text": [
      "To'q yashil fonda qalqon monogrammasi. Taqdimot va to'q bo'limlar uchun.",
      "Shield monogram on a dark green field. Best for presentations and dark hero sections.",
      "Щит-монограмма на тёмно-зелёном фоне. Для презентаций и тёмных блоков."
    ]
  }
] as never;

export default function RoutePage() {
  return <Page page="logos" title="CAREC RCGA logo — design variants" description="" bodyClass="" dark={false}>
    <div>
      <div className="scroll-progress" />
      <Nav active="logos" dark={false} />
      <section className="page-hero">
        <div className="container-wide">
          <div className="crumbs"><a href="index.html" data-uz="Bosh sahifa" data-en="Home" data-ru="Главная">Bosh sahifa</a><span className="sep">/</span><span>Logo</span></div>
          <h1 data-uz="CAREC RCGA logotipi — dizayn variantlari" data-en="CAREC RCGA logo — design variants" data-ru="Логотип CAREC RCGA — варианты дизайна">CAREC RCGA logotipi — dizayn variantlari</h1>
          <p className="lead" data-uz="Tasdiqlash uchun 4 ta variant. Tanlangandan so'ng ular saytning sarlavhasi va tegishli sahifalariga joriy etiladi." data-en="Four options for approval. Once one is chosen it will be applied to the site header and the relevant pages." data-ru="Четыре варианта на согласование. После выбора вариант будет применён в шапке сайта и на соответствующих страницах.">Tasdiqlash uchun 4 ta variant.</p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingBottom: 120 }}>
        <div className="container-wide"><div className="logo-grid">
          {LOGOS.map(l => <article className="logo-card" key={l.src}>
            <div className={l.dark ? 'logo-stage dark' : 'logo-stage'}><img src={l.src} alt={l.alt} /></div>
            <div className="logo-meta">
              <h4 data-uz={l.name[0]} data-en={l.name[1]} data-ru={l.name[2]}>{l.name[0]}</h4>
              <p data-uz={l.text[0]} data-en={l.text[1]} data-ru={l.text[2]}>{l.text[0]}</p>
              <a className="btn btn-outline btn-sm" href={l.src} download data-uz="SVG yuklab olish" data-en="Download SVG" data-ru="Скачать SVG">Download SVG</a>
            </div>
          </article>)}
        </div></div>
      </section>
      <Footer />
    </div>
  </Page>;
}
