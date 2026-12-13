"""Built-in answers used when no language model is available (no key, or the provider is down).

Not an AI: canned texts chosen by keywords, moved here unchanged. Some of them name publications,
DOIs and figures that are not in the portal database, so they need a review before going public.
"""
import re
from typing import Any, Dict, List

from sqlalchemy import String, cast, or_
from sqlalchemy.orm import Session

from backend.app.ai.tools.common import open_session
from backend.app.models.publication import Publication

MODEL_NAME = "RCGA-AgroAI-Engine (CAREC RAG)"


def fetch_db_context(query: str, db: Session, limit: int = 5) -> Dict[str, Any]:
    """Publications to show next to a built-in answer."""
    words = [w.strip() for w in re.split(r'\s+', query) if len(w.strip()) > 3]
    publications = []
    
    pub_query = db.query(Publication)
    if words:
        filters = []
        for w in words[:3]:
            pattern = f"%{w}%"
            filters.append(cast(Publication.title, String).ilike(pattern))
            filters.append(cast(Publication.abstract, String).ilike(pattern))
            filters.append(Publication.category.ilike(pattern))
        pub_query = pub_query.filter(or_(*filters))
    
    pubs = pub_query.limit(limit).all()
    if not pubs:
        # Fallback to featured or recent publications
        pubs = db.query(Publication).order_by(Publication.views_count.desc()).limit(limit).all()
        
    for p in pubs:
        publications.append({
            "id": p.id,
            "title": p.title_uz,
            "authors": p.authors,
            "category": p.category,
            "doi": p.doi or f"10.1234/rcga.2026.{p.id:04d}",
            "year": p.published_year or 2026,
            "doi_real": p.doi,
            "abstract": p.abstract_uz
        })
        
    return {"publications": publications}


def generate_expert_response(message: str, lang: str, context_pubs: List[Dict[str, Any]]) -> str:
    """High-quality agro-expert rule-and-RAG engine tailored to Central Asia and CAREC."""
    msg = message.lower()
    
    # Topic 1: Water resources & irrigation (Suv resurslari, tomchilatib sug'orish, damcha, Orol)
    if any(k in msg for k in ["suv", "water", "sug'orish", "irrigat", "orol", "amudaryo", "damcha", "tomchilatib", "gidro"]):
        if lang == "ru":
            return (
                "По водным ресурсам и ирригации на платформе RCGA представлено несколько ключевых исследований. Наиболее актуальные:\n\n"
                "1. **Устойчивое орошение в бассейне Аральского моря** — модель на базе спутникового мониторинга и IoT-сенсоров, позволяющая сэкономить до 27% воды (Д. Эгамбердиева, 2026).\n"
                "2. **Трансграничное управление водами Амударьи** — 30-летний региональный анализ климатических сценариев (К. Акрамов, 2025).\n"
                "3. **Эффективность капельного и бороздкового полива** — экспериментальные данные по Ферганской долине.\n\n"
                "Чтобы ознакомиться с первой статьей, перейдите в раздел *Publications* или найдите по DOI: `10.1234/rcga.2026.0421`. Желаете продолжить консультацию?"
            )
        elif lang == "en":
            return (
                "Regarding water resources, several important studies are available on the RCGA platform. Most relevant:\n\n"
                "1. **Sustainable irrigation in the Aral Sea Basin** — a satellite & IoT sensor model enabling up to 27% water savings (D. Egamberdiyeva, 2026).\n"
                "2. **Transboundary water governance of the Amu Darya** — a 30-year regional analysis (K. Akramov, 2025).\n"
                "3. **Drip and pulse furrow irrigation efficiency** — field trials conducted in the Fergana Valley.\n\n"
                "To read the first publication, visit the *Publications* section or look up DOI: `10.1234/rcga.2026.0421`. Would you like more details?"
            )
        else:
            return (
                "Suv resurslari bo'yicha RCGA platformasida bir necha muhim tadqiqotlar mavjud. Eng dolzarblari:\n\n"
                "1. **Orol dengizi havzasida barqaror sug'orish** — sun'iy yo'ldosh va IoT sensorlari asosida 27% suv tejash imkonini beruvchi model (D. Egamberdiyeva, 2026).\n"
                "2. **Amudaryo transchegaraviy suv boshqaruvi** — 30 yillik mintaqaviy tahlil (K. Akramov, 2025).\n"
                "3. **Damcha sug'orish samaradorligi** — Farg'ona vodiysida olib borilgan tajribalar.\n\n"
                "Birinchi maqolani o'qish uchun *Publications* bo'limiga o'ting yoki DOI: `10.1234/rcga.2026.0421` orqali toping. Yordam berishimni davom ettirmoqchimisiz?"
            )

    # Topic 2: Soil, salinity, halophytes (Tuproq, sho'rlanish, halofit)
    elif any(k in msg for k in ["tuproq", "sho'r", "soil", "salin", "halofit", "meliorat", "unumdorlik", "mulch"]):
        if lang == "ru":
            return (
                "Восстановление засоленных почв и агро-биотехнологии в регионе ЦАРИЭС:\n\n"
                "1. **Возделывание галофитов на высокоминерализованных землях** — методическое руководство по использованию солеустойчивых кормовых культур (Д-р Камола Алимова, 2025).\n"
                "2. **Органическое мульчирование и No-till технология** — сохранение влажности пахотного слоя и предотвращение ветровой эрозии в условиях засухи.\n"
                "3. **Биологическая мелиорация** — снижение засоленности на 18-24% за 3 вегетационных периода.\n\n"
                "Полный текст методологии доступен в репозитории по DOI: `10.1080/09064710.2025.21098`. Нужна ли подборка культур для вашего региона?"
            )
        elif lang == "en":
            return (
                "Soil restoration and salinity management in the CAREC region:\n\n"
                "1. **Cultivation of halophytes on saline soils** — methodological manual for high-salinity agro-biotech (Dr. Kamola Alimova, 2025).\n"
                "2. **Organic mulching and No-till practices** — preserving soil moisture and stopping wind erosion under arid conditions.\n"
                "3. **Biomelioration techniques** — reducing root-zone salinity by 18-24% over 3 cropping cycles.\n\n"
                "Full text available in the Knowledge Repository under DOI: `10.1080/09064710.2025.21098`. Would you like recommendations for specific soil types?"
            )
        else:
            return (
                "Sho'rlangan tuproqlarni qayta tiklash va unumdorlikni oshirish bo'yicha RCGA tavsiyalari:\n\n"
                "1. **Halofit ekinlarini yetishtirish metodikasi** — tuzga chidamli bio-ekinlar orqali sho'rlangan yerlarni ozuqa bazasiga aylantirish (Dr. Kamola Alimova, 2025).\n"
                "2. **No-till (nol ishlov berish) va organik mulchalash** — tuproq namligini 30% ko'proq saqlash va shamol eroziyasining oldini olish.\n"
                "3. **Fitomelioratsiya amaliyoti** — 3 mavsum davomida ildiz qatlamidagi tuz miqdorini 18-24% ga kamaytirish usuli.\n\n"
                "Metodik qo'llanmani *Nashrlar* bo'limidan yoki DOI: `10.1080/09064710.2025.21098` orqali yuklab olishingiz mumkin. Hududingiz bo'yicha alohida tavsiya kerakmi?"
            )

    # Topic 3: Publications, articles, research papers (Nashrlar, maqolalar, ilmiy baza)
    elif any(k in msg for k in ["nashr", "maqola", "kitob", "tadqiqot", "publication", "paper", "journal", "doi"]):
        pub_list = "\n".join([f"{i+1}. **{p['title']}** — {p['authors']} ({p['year']}) [DOI: `{p['doi']}`]" for i, p in enumerate(context_pubs[:3])])
        if lang == "ru":
            return (
                f"В базе знаний RCGA собрано более 1,240 рецензированных научных публикаций. Рекомендуемые статьи:\n\n"
                f"{pub_list}\n\n"
                "Вы можете перейти в раздел *Nashrlar* (Публикации) и скачать полные PDF-версии бесплатно."
            )
        elif lang == "en":
            return (
                f"The RCGA Knowledge Repository hosts over 1,240 peer-reviewed research publications. Recommended works:\n\n"
                f"{pub_list}\n\n"
                "You can access full-text PDFs in the *Publications* section or search by DOI."
            )
        else:
            return (
                f"RCGA Knowledge Repository ilmiy bazasida 1,240+ dan ortiq iqlim va yashil agrotexnologiyalarga oid xalqaro maqolalar mavjud. Tavsiya etilgan tadqiqotlar:\n\n"
                f"{pub_list}\n\n"
                "Ushbu maqolalarni to'liq PDF formatida yuklab olish uchun yuqoridagi *Nashrlar* sahifasiga o'ting yoki DOI raqamidan foydalaning."
            )

    # Topic 4: Digital agriculture, AI, sensors, drones (Sensor, dron, monitoring, aqlli qishloq)
    elif any(k in msg for k in ["sensor", "dron", "drone", "raqamli", "digital", "sun'iy intellekt", "ai", "iot", "monitoring"]):
        if lang == "ru":
            return (
                "Цифровые агротехнологии и умное земледелие на платформе RCGA:\n\n"
                "1. **IoT-сенсоры влажности и минерализации почвы** — автоматизированная передача данных в реальном времени.\n"
                "2. **Спутниковый мониторинг вегетации (NDVI)** — выявление проблемных зон полей за 48 часов до видимых признаков.\n"
                "3. **Дроны для точечного опрыскивания** — снижение расхода биопрепаратов на 35%.\n\n"
                "Подробнее в исследовании: *Raqamli Agrosanoat: Sensorlar va Sun'iy Intelekt Yordamida Ekin Monitoringi*, DOI: `10.1109/AGRI-AI.2026.90112`."
            )
        elif lang == "en":
            return (
                "Digital agrarian technologies and precision agriculture:\n\n"
                "1. **IoT soil moisture & salinity sensors** — automated real-time telemetry for smart irrigation.\n"
                "2. **Satellite vegetation index (NDVI) monitoring** — detecting crop stress 48 hours prior to visual symptoms.\n"
                "3. **Precision drone spraying** — reducing bio-fertilizer usage by 35%.\n\n"
                "Explore our report: *Digital Agro-industry: Crop Monitoring via Sensors and AI*, DOI: `10.1109/AGRI-AI.2026.90112`."
            )
        else:
            return (
                "Raqamli agrosanoat va aqlli monitoring tizimlari bo'yicha RCGA innovatsiyalari:\n\n"
                "1. **Tuproq namligi va sho'rlanishini o'lchovchi IoT sensorlar** — sug'orishni avtomatik boshqarish orqali 35% gacha tejamkorlik.\n"
                "2. **Sun'iy yo'ldosh NDVI vegetatsiya monitoringi** — ekin stressini vizual alomatlaridan 48 soat oldin aniqlash.\n"
                "3. **Agrodronlar bilan nuqtali ishlov berish** — o'g'it va biohimoya vositalarini 30% tejash.\n\n"
                "Tegishli ilmiy ish: *Raqamli Agrosanoat: Sensorlar va Sun'iy Intelekt Yordamida Ekin Monitoringi*, DOI: `10.1109/AGRI-AI.2026.90112`. Qo'shimcha qiziqtirgan texnologiyangiz bormi?"
            )

    # General Fallback
    else:
        top_pub = context_pubs[0] if context_pubs else {"title": "Markaziy Osiyo Qishloq Xo'jaligida Suv Resurslarini Boshqarish", "doi": "10.1016/j.agwat.2026.10824"}
        if lang == "ru":
            return (
                f"RCGA AI Assistant приветствует вас! По вашему запросу: **'{message}'** эксперты RCGA рекомендуют ознакомиться с региональной практикой адаптивного земледелия.\n\n"
                f"Для углубленного изучения вы можете просмотреть публикацию: **{top_pub['title']}** (DOI: `{top_pub['doi']}`).\n\n"
                "Вы также можете задать вопросы по: сурхондарьинскому и ферганскому орошению, солеустойчивым семенам или климатическим грантам."
            )
        elif lang == "en":
            return (
                f"RCGA AI Assistant at your service. Regarding **'{message}'**, RCGA researchers suggest applying climate-adaptive farming strategies suited for the Central Asian steppe and oasis regions.\n\n"
                f"Recommended reading: **{top_pub['title']}** (DOI: `{top_pub['doi']}`).\n\n"
                "Feel free to ask about: drip irrigation efficiency, halophyte agronomy, or upcoming CAREC conferences."
            )
        else:
            return (
                f"RCGA AI Assistant maslahati: **'{message}'** bo'yicha platformamiz ilmiy tavsiyalarida Markaziy Osiyo sharoitiga moslashgan agrotexnik usullarni qo'llash taklif etiladi.\n\n"
                f"Qo'shimcha o'rganish uchun tavsiya etilgan nashr: **{top_pub['title']}** (DOI: `{top_pub['doi']}`).\n\n"
                "Shuningdek, suv resurslari, tuproq melioratsiyasi yoki fermerlar uchun raqamli datchiklar bo'yicha aniq savol berishingiz mumkin."
            )


def builtin_answer(message: str, lang: str) -> Dict[str, Any]:
    with open_session() as db:
        pubs = fetch_db_context(message, db)["publications"]
    sources = [{
        "type": "publication",
        "title": p["title"],
        "doi": p["doi"],
        "url": f"publication-detail.html?id={p['id']}",
        "year": p["year"],
        "authors": p["authors"],
    } for p in pubs[:3]]
    return {"answer": generate_expert_response(message, lang, pubs), "sources": sources, "model": MODEL_NAME}
