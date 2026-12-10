import { RepoPage } from '../repo/RepoPage';

export default function RoutePage() {
  return <RepoPage page="startups" active="hub" title="Students' Start-ups — RCGA"
    crumb={["Startaplar", "Start-ups", "Стартапы"]}
    heading={["Talabalar startaplari va yashil tadbirkorlik", "Students' start-ups and green entrepreneurship", "Студенческие стартапы и зелёное предпринимательство"]}
    lead={["Universitet talabalarining innovatsion loyihalari va yashil biznes g'oyalari.", "Innovative projects and green business ideas by university students.", "Инновационные проекты и идеи зелёного бизнеса студентов университетов."]}
    section={"startups"} chips={false} />;
}
