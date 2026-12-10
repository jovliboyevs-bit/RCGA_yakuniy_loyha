import { RepoPage } from '../repo/RepoPage';

export default function RoutePage() {
  return <RepoPage page="policy" active="hub" title="Policy, Standards and Finance — RCGA"
    crumb={["Siyosat va moliyalashtirish", "Policy and finance", "Политика и финансирование"]}
    heading={["Siyosat, standartlar va moliyalashtirish", "Policy, standards and finance", "Политика, стандарты и финансирование"]}
    lead={["Siyosiy hujjatlar, standartlar, me'yoriy hujjatlar va moliyalashtirish imkoniyatlari.", "Policy documents, standards, regulations and financing opportunities.", "Политические документы, стандарты, нормативные акты и возможности финансирования."]}
    section={"policy-finance"} chips={false} />;
}
