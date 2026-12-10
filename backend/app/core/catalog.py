"""
RCGA content catalog: the single source of truth for
  * the 9 thematic areas (main menu "yo'nalishlar"),
  * the Regional Knowledge Repository / Central Library sections and their
    data-entry form schemas (fields, data types, units, translatable flag).

The frontend builds its forms and filters from GET /api/v1/catalog, so adding a
field here is enough to make it appear in the university data-entry cabinet.
"""
from typing import Any, Dict, List, Optional

CONTENT_LANGUAGES = ["en", "ru", "uz"]  # languages content can be entered in (more can be added)

STATUSES = ["draft", "pending", "published", "hidden", "rejected"]


def L(en: str, ru: str, uz: str) -> Dict[str, str]:
    return {"en": en, "ru": ru, "uz": uz}


# ---------------------------------------------------------------- THEMES (9)
THEMES: List[Dict[str, Any]] = [
    {"slug": "pest-disease", "label": L("Pest and Disease Management", "Борьба с вредителями и болезнями", "Zararkunandalar va kasalliklarni boshqarish"), "has_indicators": True},
    {"slug": "crop-production", "label": L("Crop Production", "Растениеводство", "Ekin yetishtirish"), "has_indicators": True},
    {"slug": "water-management", "label": L("Water Management", "Управление водными ресурсами", "Suv resurslarini boshqarish"), "has_indicators": True},
    {"slug": "livestock-rangelands", "label": L("Livestock and Rangelands", "Животноводство и пастбища", "Chorvachilik va yaylovlar"), "has_indicators": True},
    {"slug": "climate-adaptation", "label": L("Climate Adaptation", "Адаптация к изменению климата", "Iqlim o'zgarishiga moslashish"), "has_indicators": True},
    {"slug": "renewable-energy", "label": L("Renewable Energy", "Возобновляемая энергия", "Qayta tiklanuvchi energiya"), "has_indicators": True},
    {"slug": "food-systems", "label": L("Food Systems and Value Chains", "Продовольственные системы и цепочки создания стоимости", "Oziq-ovqat tizimlari va qiymat zanjirlari"), "has_indicators": True},
    # No statistical indicator list has been provided for these two (see task document, section 5)
    {"slug": "green-skills", "label": L("Green Skills Academy", "Академия зелёных навыков", "Yashil ko'nikmalar akademiyasi"), "has_indicators": False},
    {"slug": "digital-agri-ai", "label": L("Digital Agriculture and AI", "Цифровое сельское хозяйство и ИИ", "Raqamli qishloq xo'jaligi va sun'iy intellekt"), "has_indicators": False},
]
THEME_SLUGS = [t["slug"] for t in THEMES]


# ---------------------------------------------------------------- field helper
def F(key: str, ftype: str, en: str, ru: str, uz: str, *, i18n: bool = False, required: bool = False,
      options: Optional[List[Dict[str, Any]]] = None, unit: Optional[str] = None,
      help_: Optional[Dict[str, str]] = None) -> Dict[str, Any]:
    """ftype: text | textarea | number | date | url | select"""
    d: Dict[str, Any] = {"key": key, "type": ftype, "label": L(en, ru, uz), "i18n": i18n, "required": required}
    if options:
        d["options"] = options
    if unit:
        d["unit"] = unit
    if help_:
        d["help"] = help_
    return d


def O(value: str, en: str, ru: str, uz: str) -> Dict[str, Any]:
    return {"value": value, "label": L(en, ru, uz)}


STAGE_OPTIONS = [
    O("idea", "Idea", "Идея", "G'oya"), O("prototype", "Prototype", "Прототип", "Prototip"),
    O("pilot", "Pilot", "Пилот", "Pilot"), O("commercialization", "Commercialization", "Коммерциализация", "Tijoratlashtirish"),
]

# ---------------------------------------------------------------- SECTIONS
SECTIONS: List[Dict[str, Any]] = [
    {
        "slug": "research",
        "label": L("Research Papers, Policy Briefs, and Technical Reports", "Научные статьи, аналитические записки и технические отчёты", "Ilmiy maqolalar, siyosiy sharhlar va texnik hisobotlar"),
        "types": [
            {"value": "research_paper", "label": L("Research Paper", "Научная статья", "Ilmiy maqola")},
            {"value": "policy_brief", "label": L("Policy Brief", "Аналитическая записка", "Siyosiy sharh")},
            {"value": "technical_report", "label": L("Technical Report", "Технический отчёт", "Texnik hisobot")},
            {"value": "working_paper", "label": L("Working Paper", "Рабочий документ", "Ishchi hujjat")},
        ],
        "fields": [
            F("authors", "text", "Authors", "Авторы", "Mualliflar", required=True),
            F("organization", "text", "Affiliated institutions", "Организации авторов", "Mualliflar tashkilotlari"),
            F("geographic_coverage", "text", "Geographic coverage", "Географический охват", "Geografik qamrov", i18n=True),
            F("recommendations", "textarea", "Recommendations", "Рекомендации", "Tavsiyalar", i18n=True),
            F("doi", "text", "DOI", "DOI", "DOI"),
        ],
    },
    {
        "slug": "csa-just-transition",
        "label": L("CSA and Just Transition Guidelines", "Руководства по КСХ и справедливому переходу", "Iqlimga mos qishloq xo'jaligi (CSA) va adolatli o'tish qo'llanmalari"),
        "types": [
            {"value": "csa", "label": L("Climate-Smart Agriculture (CSA)", "Климатически оптимальное сельское хозяйство (КСХ)", "Iqlimga mos qishloq xo'jaligi (CSA)")},
            {"value": "just_transition", "label": L("Just Transition Guidelines", "Руководство по справедливому переходу", "Adolatli o'tish qo'llanmasi")},
            {"value": "environmental_management", "label": L("Environmental management", "Экологический менеджмент", "Atrof-muhit boshqaruvi")},
            {"value": "social_inclusion", "label": L("Social inclusion", "Социальная инклюзия", "Ijtimoiy inklyuziya")},
        ],
        "fields": [
            F("topic", "text", "Topic", "Тема", "Mavzu", i18n=True),
            F("target_users", "text", "Target users", "Целевые пользователи", "Maqsadli foydalanuvchilar", i18n=True),
            F("region", "text", "Geographic and agroecological applicability (country, climatic zone)", "Географическая и агроэкологическая применимость (страна, климатическая зона)", "Geografik va agroekologik qo'llanilish doirasi (mamlakat, iqlim zonasi)"),
            F("recommended_practices", "textarea", "Recommended practices", "Рекомендуемые практики", "Tavsiya etilgan amaliyotlar", i18n=True),
            F("expected_benefits", "textarea", "Expected benefits", "Ожидаемые выгоды", "Kutiladigan foyda", i18n=True),
            F("implementation_requirements", "textarea", "Implementation requirements (skills, equipment, estimated costs)", "Требования к внедрению (навыки, оборудование, ориентировочные затраты)", "Joriy etish talablari (ko'nikma, uskuna, taxminiy xarajat)", i18n=True),
            F("developing_institution", "text", "Developing institution", "Разработавшая организация", "Ishlab chiqqan muassasa", i18n=True),
            F("publication_date", "date", "Publication date", "Дата публикации", "Nashr sanasi"),
        ],
    },
    {
        "slug": "good-practices",
        "label": L("Good Practices and Case Studies", "Передовой опыт и кейсы", "Ilg'or tajribalar va amaliy keyslar"),
        "types": [{"value": "good_practice", "label": L("Good Practice", "Передовая практика", "Ilg'or tajriba")},
                  {"value": "case_study", "label": L("Case Study", "Кейс", "Amaliy keys")}],
        "fields": [
            F("country_region", "text", "Country / region", "Страна / регион", "Mamlakat / hudud"),
            F("problem", "textarea", "Problem addressed", "Решаемая проблема", "Muammo", i18n=True),
            F("technology", "text", "Technology", "Технология", "Texnologiya", i18n=True),
            F("implementers", "text", "Implementers and partners", "Исполнители и партнёры", "Ijrochi va hamkorlar", i18n=True),
            F("beneficiaries", "text", "Beneficiaries", "Бенефициары", "Benefitsiarlar", i18n=True),
            F("results", "textarea", "Results", "Результаты", "Natijalar", i18n=True),
            F("costs", "text", "Costs", "Затраты", "Xarajatlar"),
            F("lessons_learned", "textarea", "Lessons learned and replication potential", "Извлечённые уроки и потенциал тиражирования", "Saboqlar va takrorlash imkoniyati", i18n=True),
            F("evidence", "textarea", "Supporting evidence (reports, photos, videos, datasets)", "Подтверждающие материалы (отчёты, фото, видео, данные)", "Tasdiqlovchi dalillar (hisobot, foto, video, ma'lumotlar)", i18n=True),
            F("contact", "text", "Contact institution or expert", "Контактная организация или эксперт", "Aloqa uchun muassasa yoki mutaxassis"),
        ],
    },
    {
        "slug": "national-strategies",
        "label": L("National Strategies and Policy Documents", "Национальные стратегии и политические документы", "Milliy strategiyalar va siyosiy hujjatlar"),
        "types": [{"value": "strategy", "label": L("Strategy", "Стратегия", "Strategiya")},
                  {"value": "policy_document", "label": L("Policy document", "Политический документ", "Siyosiy hujjat")}],
        "fields": [
            F("responsible_body", "text", "Responsible state body", "Ответственный госорган", "Mas'ul davlat tashkiloti", i18n=True),
            F("document_kind", "select", "Document kind", "Вид документа", "Hujjat turi", options=[
                O("strategy", "Strategy", "Стратегия", "Strategiya"), O("action_plan", "Action plan", "План действий", "Harakatlar rejasi"),
                O("law", "Law", "Закон", "Qonun"), O("regulation", "Regulation", "Нормативный акт", "Me'yoriy hujjat"),
                O("program", "Program", "Программа", "Dastur")]),
            F("adopted_date", "date", "Adoption date", "Дата принятия", "Qabul qilingan sana"),
            F("valid_until", "date", "Valid until", "Срок действия", "Amal qilish muddati"),
            F("objectives", "textarea", "Objectives", "Цели", "Maqsadlar", i18n=True),
            F("indicators_text", "textarea", "Indicators", "Индикаторы", "Indikatorlar", i18n=True),
            F("implementation_status", "select", "Implementation status", "Статус реализации", "Ijro holati", options=[
                O("draft", "Draft", "Проект", "Loyiha"), O("adopted", "Adopted", "Принят", "Qabul qilingan"),
                O("under_implementation", "Under implementation", "Реализуется", "Ijro etilmoqda"), O("expired", "Expired", "Срок истёк", "Muddati o'tgan")]),
            F("csa_jt_relevance", "textarea", "Relevance to CSA and Just Transition", "Связь с КСХ и справедливым переходом", "CSA va adolatli o'tishga aloqadorligi", i18n=True),
        ],
    },
    {
        "slug": "training",
        "label": L("Training Manuals, Extension Materials, and Academic Courses", "Учебные пособия, консультационные материалы и академические курсы", "O'quv qo'llanmalari, amaliy ta'lim materiallari va akademik kurslar"),
        "types": [
            {"value": "academic_course", "label": L("Academic course", "Академический курс", "Akademik kurs")},
            {"value": "module", "label": L("Module", "Модуль", "Modul")},
            {"value": "training_manual", "label": L("Training manual", "Учебное пособие", "O'quv qo'llanma")},
            {"value": "extension_guide", "label": L("Extension guide / material", "Консультационное руководство / материал", "Amaliy ta'lim qo'llanmasi / materiali")},
            {"value": "video", "label": L("Video", "Видео", "Video")},
            {"value": "e_learning", "label": L("E-learning", "Электронное обучение", "Elektron ta'lim")},
        ],
        "fields": [
            F("university", "text", "University", "Университет", "Universitet"),
            F("study_field", "text", "Field of study", "Направление", "Yo'nalish", i18n=True),
            F("audience", "text", "Audience", "Аудитория", "Auditoriya", i18n=True),
            F("learning_objectives", "textarea", "Learning objectives", "Цели обучения", "O'quv maqsadi", i18n=True),
            F("duration", "text", "Course duration (hours / credits)", "Продолжительность (часы / кредиты)", "Davomiyligi (soat / kredit)"),
            F("delivery_format", "select", "Delivery format", "Форма обучения", "Ta'lim shakli", options=[
                O("online", "Online", "Онлайн", "Onlayn"), O("face_to_face", "Face-to-face", "Очно", "Yuzma-yuz"), O("blended", "Blended", "Смешанная", "Aralash"), O("practical", "Practical", "Практическая", "Amaliy")]),
            F("course_language", "text", "Language of instruction", "Язык обучения", "Ta'lim tili"),
            F("certification", "text", "Certification (yes/no; certificate type)", "Сертификация (да/нет; тип сертификата)", "Sertifikatlash (ha/yo'q; sertifikat turi)"),
            F("regional_availability", "select", "Availability for regional use or adaptation", "Доступность для регионального использования или адаптации", "Hududiy foydalanish yoki moslashtirish imkoniyati", options=[
                O("open_access", "Open access", "Открытый доступ", "Ochiq kirish"), O("restricted", "Restricted", "Ограниченный", "Cheklangan"), O("permission", "Permission required", "Требуется разрешение", "Ruxsat talab etiladi")]),
            F("responsible_person", "text", "Contact person or course coordinator", "Контактное лицо или координатор курса", "Mas'ul shaxs yoki kurs koordinatori"),
        ],
    },
    {
        "slug": "services",
        "label": L("Services: Advisory, Consulting, and High-Tech Laboratories", "Услуги: консультации, консалтинг и высокотехнологичные лаборатории", "Xizmatlar: maslahat, konsalting va yuqori texnologiyali laboratoriyalar"),
        "types": [
            {"value": "advisory", "label": L("Advisory", "Консультационные услуги", "Maslahat xizmatlari")},
            {"value": "consulting", "label": L("Consulting", "Консалтинг", "Konsalting xizmatlari")},
            {"value": "laboratory", "label": L("High-Tech Laboratory / laboratory testing", "Высокотехнологичная лаборатория / лабораторные испытания", "Yuqori texnologiyali laboratoriya / sinovlar")},
            {"value": "research", "label": L("Research", "Исследования", "Tadqiqot")},
            {"value": "technical_training", "label": L("Technical training", "Техническое обучение", "Texnik o'qitish")},
        ],
        "fields": [
            F("university", "text", "University", "Университет", "Universitet"),
            F("department", "text", "Department / unit", "Подразделение", "Bo'lim", i18n=True),
            F("specialization", "text", "Specialization", "Специализация", "Ixtisoslashuv", i18n=True),
            F("services_offered", "textarea", "Services and tests", "Услуги и испытания", "Xizmatlar va sinovlar", i18n=True),
            F("equipment", "textarea", "Equipment", "Оборудование", "Uskunalar", i18n=True),
            F("clients", "text", "Clients", "Клиенты", "Mijozlar", i18n=True),
            F("availability", "select", "Service availability", "Доступность услуги", "Xizmat mavjudligi", options=[
                O("external", "Available to external users", "Доступна внешним пользователям", "Tashqi foydalanuvchilarga ochiq"), O("university_only", "University only", "Только для университета", "Faqat universitet uchun"), O("by_agreement", "By agreement", "По договорённости", "Kelishuv asosida")]),
            F("price", "text", "Service costs (free, fee-based, quotation required)", "Стоимость (бесплатно, платно, по запросу)", "Xizmat narxi (bepul, pullik, so'rov bo'yicha)"),
            F("joint_research", "textarea", "Possibilities for joint research and regional cooperation", "Возможности совместных исследований и регионального сотрудничества", "Qo'shma tadqiqot va hududiy hamkorlik imkoniyatlari", i18n=True),
            F("accreditation", "text", "Laboratory accreditation or certification", "Аккредитация или сертификация лаборатории", "Laboratoriya akkreditatsiyasi yoki sertifikati"),
            F("contact", "text", "Location and contact information (address, email, website)", "Адрес и контакты (адрес, email, сайт)", "Manzil va aloqa (manzil, email, veb-sayt)"),
        ],
    },
    {
        "slug": "startups",
        "label": L("Students' Start-ups and Green Entrepreneurship", "Студенческие стартапы и зелёное предпринимательство", "Talabalar startaplari va yashil tadbirkorlik"),
        "types": [{"value": "startup", "label": L("Start-up", "Стартап", "Startap")}],
        "fields": [
            F("university", "text", "University", "Университет", "Universitet"),
            F("founded_year", "number", "Year founded", "Год основания", "Tashkil etilgan yil"),
            F("business_field", "text", "Field", "Направление", "Yo'nalish", i18n=True),
            F("product_service", "textarea", "Product or service", "Продукт или услуга", "Mahsulot yoki xizmat", i18n=True),
            F("problem_solved", "textarea", "Agricultural or environmental challenge addressed", "Решаемая сельскохозяйственная или экологическая проблема", "Hal qilinayotgan qishloq xo'jaligi yoki ekologik muammo", i18n=True),
            F("stage", "select", "Stage of development", "Стадия развития", "Rivojlanish bosqichi", options=STAGE_OPTIONS),
            F("customers", "text", "Target customers or beneficiaries", "Целевые клиенты или бенефициары", "Maqsadli mijozlar yoki benefitsiarlar", i18n=True),
            F("benefits", "textarea", "Environmental and social benefits (with evidence)", "Экологические и социальные выгоды (с подтверждением)", "Ekologik va ijtimoiy foyda (dalillar bilan)", i18n=True),
            F("investment", "text", "Funding or investment received (amount, source)", "Полученное финансирование или инвестиции (сумма, источник)", "Olingan moliyalashtirish yoki investitsiya (miqdor, manba)"),
            F("support_required", "textarea", "Support required (mentorship, technical assistance, financing, partnerships)", "Необходимая поддержка (наставничество, техпомощь, финансирование, партнёрства)", "Zarur yordam (murabbiylik, texnik yordam, moliyalashtirish, hamkorlik)", i18n=True),
            F("contact", "text", "Start-up website and contact information", "Сайт и контакты стартапа", "Startap veb-sayti va aloqa ma'lumotlari"),
        ],
    },
    {
        "slug": "policy-finance",
        "label": L("Policy, Standards and Finance", "Политика, стандарты и финансирование", "Siyosat, standartlar va moliyalashtirish"),
        "types": [
            {"value": "policy", "label": L("Policy", "Политика", "Siyosat")},
            {"value": "standard", "label": L("Standard", "Стандарт", "Standart")},
            {"value": "regulation", "label": L("Regulatory document", "Нормативный документ", "Me'yoriy hujjat")},
            {"value": "financing", "label": L("Financing", "Финансирование", "Moliyalashtirish")},
        ],
        "fields": [
            F("issuing_body", "text", "Issuing body", "Издающий орган", "Hujjat beruvchi tashkilot", i18n=True),
            F("document_number", "text", "Document number", "Номер документа", "Hujjat raqami"),
            F("adopted_date", "date", "Adoption date", "Дата принятия", "Qabul qilingan sana"),
            F("scope", "textarea", "Scope", "Сфера применения", "Qo'llanish doirasi", i18n=True),
            F("funding_source", "text", "Funding source", "Источник финансирования", "Moliyalashtirish manbai", i18n=True),
            F("funding_amount", "text", "Funding amount", "Объём финансирования", "Moliyalashtirish hajmi"),
            F("eligibility", "textarea", "Eligibility", "Условия участия", "Ishtirok shartlari", i18n=True),
            F("deadline", "date", "Application deadline", "Крайний срок подачи", "Ariza topshirish muddati"),
        ],
    },
]
SECTION_BY_SLUG = {s["slug"]: s for s in SECTIONS}


def get_section(slug: str) -> Optional[Dict[str, Any]]:
    return SECTION_BY_SLUG.get(slug)


def section_type_values(slug: str) -> List[str]:
    s = SECTION_BY_SLUG.get(slug)
    return [t["value"] for t in s["types"]] if s else []
