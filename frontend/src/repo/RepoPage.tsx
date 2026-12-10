import './repo.css';
import { Page } from '../Page';
import { Nav, Footer } from '../Layout';
import { mountBrowser } from './repo.js';
import type { PageScope } from '../lifecycle';

type Tri = [uz: string, en: string, ru: string];
interface Props { page: string; active: string; title: string; crumb: Tri; heading: Tri; lead: Tri; section: string | null; chips?: boolean; }

const registry = new Map<string, (scope: PageScope) => void>();
function initFor(section: string | null, chips: boolean) {
  const key = `${section}|${chips}`;
  if (!registry.has(key)) {
    registry.set(key, (scope: PageScope) => {
      const root = document.getElementById('repo-root');
      if (root) void mountBrowser(root, { section, sectionChips: chips, pageSize: 12, scope });
    });
  }
  return registry.get(key)!;
}

export function RepoPage({ page, active, title, crumb, heading, lead, section, chips = false }: Props) {
  return <Page page={page} title={title} description="" bodyClass="" dark={false} initialize={initFor(section, chips)}>
    <div>
      <div className="scroll-progress" />
      <Nav active={active} dark={false} />
      <section className="page-hero">
        <div className="container-wide">
          <div className="crumbs">
            <a href="index.html" data-uz="Bosh sahifa" data-en="Home" data-ru="Главная">Bosh sahifa</a>
            <span className="sep">/</span>
            <span data-uz={crumb[0]} data-en={crumb[1]} data-ru={crumb[2]}>{crumb[0]}</span>
          </div>
          <h1 data-uz={heading[0]} data-en={heading[1]} data-ru={heading[2]}>{heading[0]}</h1>
          <p className="lead" data-uz={lead[0]} data-en={lead[1]} data-ru={lead[2]}>{lead[0]}</p>
        </div>
      </section>
      <section className="section-tight" style={{ paddingBottom: 120 }}>
        <div className="container-wide"><div id="repo-root" {...{ translate: 'no' }} /></div>
      </section>
      <Footer />
    </div>
  </Page>;
}
