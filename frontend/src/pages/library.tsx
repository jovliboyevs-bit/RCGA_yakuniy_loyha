import { RepoPage } from '../repo/RepoPage';

export default function RoutePage() {
  return <RepoPage page="library" active="hub" title="Knowledge Repository — RCGA"
    crumb={["Bilimlar markazi", "Knowledge Repository", "Центр знаний"]}
    heading={["Mintaqaviy bilimlar va resurslar markazi", "Regional Knowledge Repository and Resource Center", "Региональный центр знаний и ресурсов"]}
    lead={["Yagona elektron kutubxona: ilmiy maqolalar, qo'llanmalar, ilg'or tajribalar, milliy strategiyalar, o'quv materiallari, xizmatlar va talabalar startaplari.", "A single digital library: research papers, guidelines, good practices, national strategies, training materials, services and student start-ups.", "Единая электронная библиотека: научные статьи, руководства, передовой опыт, национальные стратегии, учебные материалы, услуги и студенческие стартапы."]}
    section={null} chips={true} />;
}
