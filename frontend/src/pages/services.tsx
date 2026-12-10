import { RepoPage } from '../repo/RepoPage';

export default function RoutePage() {
  return <RepoPage page="services" active="hub" title="Services — RCGA"
    crumb={["Xizmatlar", "Services", "Услуги"]}
    heading={["Maslahat, konsalting va yuqori texnologiyali laboratoriyalar", "Advisory, consulting and high-tech laboratories", "Консультации, консалтинг и высокотехнологичные лаборатории"]}
    lead={["Hamkor universitetlar taqdim etadigan maslahat xizmatlari, konsalting va laboratoriya sinovlari.", "Advisory services, consulting and laboratory testing offered by partner universities.", "Консультационные услуги, консалтинг и лабораторные испытания партнёрских университетов."]}
    section={"services"} chips={false} />;
}
