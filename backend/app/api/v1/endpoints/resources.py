"""
Regional Knowledge Repository / Central Library API.

Public:     GET /catalog, GET /resources (published only), GET /resources/{id}, stats
Cabinet:    POST/PUT/DELETE by university / researcher accounts (moderated)
Moderation: POST /resources/{id}/review  (approve | reject | hide | unhide)
"""
import re
from datetime import date, datetime
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import cast, String, func, or_
from sqlalchemy.orm import Session

from backend.app.api.v1.endpoints.auth import get_current_user
from backend.app.core import catalog, catalog_db
from backend.app.core.i18n import get_language, get_localized_text, SUPPORTED_LANGUAGES
from backend.app.core.pagination import apply_sorting, paginate_query
from backend.app.core.perms import (get_optional_user, is_staff, require_contributor_user, require_staff_user)
from backend.app.db.database import get_db
from backend.app.models.resource import Resource, CatalogField, CatalogType
from backend.app.models.user import User, CAREC_COUNTRIES

router = APIRouter()
catalog_router = APIRouter()

MAX_TEXT = 500
MAX_TEXTAREA = 6000
ALLOWED_ATTACHMENT_KINDS = {"pdf", "image", "video", "dataset", "link", "document"}

SORT_FIELDS = {
    "published_at": Resource.published_at, "created_at": Resource.created_at, "updated_at": Resource.updated_at,
    "year": Resource.year, "views": Resource.views_count, "downloads": Resource.downloads_count, "id": Resource.id,
}


# ------------------------------------------------------------------ catalog
@catalog_router.get("/catalog", summary="Themes, library sections and form schemas")
def get_catalog(db: Session = Depends(get_db)):
    return {
        "themes": catalog.THEMES,
        "sections": catalog_db.load_sections(db),
        "statuses": catalog.STATUSES,
        "content_languages": catalog.CONTENT_LANGUAGES,
        "countries": CAREC_COUNTRIES,
    }


# ------------------------------------------------------------------ schemas
class ResourceIn(BaseModel):
    section: Optional[str] = None
    resource_type: Optional[str] = None
    theme: Optional[str] = None
    title: Optional[Dict[str, str]] = None
    summary: Optional[Dict[str, str]] = None
    data: Optional[Dict[str, Any]] = None
    keywords: Optional[List[str]] = None
    indicator_ids: Optional[List[int]] = None
    year: Optional[int] = Field(None, ge=1900, le=2100)
    country: Optional[str] = None
    file_url: Optional[str] = None
    external_url: Optional[str] = None
    cover_image: Optional[str] = None
    attachments: Optional[List[Dict[str, str]]] = None
    institution_id: Optional[int] = None          # staff only
    action: str = Field("draft", description="draft | submit | publish")


class ReviewIn(BaseModel):
    action: str = Field(..., description="approve | reject | hide | unhide | return")
    note: Optional[str] = None


# ------------------------------------------------------------------ validation helpers
def _bad(msg: str):
    raise HTTPException(status_code=422, detail=msg)


def _clean_i18n(value: Any, limit: int) -> Dict[str, str]:
    if value is None:
        return {}
    if isinstance(value, str):
        value = {"en": value}
    if not isinstance(value, dict):
        _bad("Matn maydoni {til: matn} ko'rinishida bo'lishi kerak.")
    out = {}
    for lang, text in value.items():
        lang = str(lang).lower()
        if lang not in SUPPORTED_LANGUAGES or text is None:
            continue
        text = str(text).strip()
        if text:
            out[lang] = text[:limit]
    return out


def _clean_url(value: Optional[str], what: str) -> Optional[str]:
    if value is None:
        return None
    value = value.strip()
    if not value:
        return None
    if value.startswith("/uploads/") or re.match(r"^https?://", value, re.I):
        return value[:1000]
    _bad(f"{what}: faqat http(s) havola yoki yuklangan fayl manzili qabul qilinadi.")


def _clean_data(section: Dict[str, Any], raw: Optional[Dict[str, Any]]) -> Dict[str, Any]:
    raw = raw or {}
    out: Dict[str, Any] = {}
    for f in section["fields"]:
        key, ftype = f["key"], f["type"]
        if key not in raw or raw[key] in (None, "", {}):
            continue
        v = raw[key]
        if f.get("i18n"):
            cleaned = _clean_i18n(v, MAX_TEXTAREA if ftype == "textarea" else MAX_TEXT)
            if cleaned:
                out[key] = cleaned
        elif ftype == "number":
            try:
                num = float(v)
            except (TypeError, ValueError):
                _bad(f"'{f['label']['en']}' raqam bo'lishi kerak.")
            out[key] = int(num) if num.is_integer() else num
        elif ftype == "date":
            try:
                date.fromisoformat(str(v)[:10])
            except ValueError:
                _bad(f"'{f['label']['en']}' sanasi YYYY-MM-DD formatida bo'lishi kerak.")
            out[key] = str(v)[:10]
        elif ftype == "select":
            allowed = [o["value"] for o in f.get("options", [])]
            if str(v) not in allowed:
                _bad(f"'{f['label']['en']}' uchun ruxsat etilgan qiymatlar: {', '.join(allowed)}")
            out[key] = str(v)
        elif ftype == "url":
            out[key] = _clean_url(str(v), f["label"]["en"])
        else:
            out[key] = str(v).strip()[:MAX_TEXTAREA if ftype == "textarea" else MAX_TEXT]
    return out


def _missing_required(section: Dict[str, Any], data: Dict[str, Any]) -> List[str]:
    return [f["label"]["en"] for f in section["fields"] if f.get("required") and not data.get(f["key"])]


def _normalize(payload: ResourceIn, section_slug: str, db: Session) -> Dict[str, Any]:
    """Validate payload and return column values (only for provided fields)."""
    section = catalog_db.get_section(db, section_slug)
    if not section:
        _bad(f"Noma'lum bo'lim: {section_slug}")
    sent = payload.model_fields_set
    vals: Dict[str, Any] = {}

    if "title" in sent:
        vals["title"] = _clean_i18n(payload.title, 400)
    if "summary" in sent:
        vals["summary"] = _clean_i18n(payload.summary, MAX_TEXTAREA)
    if "resource_type" in sent:
        if payload.resource_type and payload.resource_type not in [t["value"] for t in section["types"]]:
            _bad("Ushbu bo'lim uchun noto'g'ri hujjat turi.")
        vals["resource_type"] = payload.resource_type or None
    if "theme" in sent:
        if payload.theme and payload.theme not in catalog.THEME_SLUGS:
            _bad("Noma'lum tematik yo'nalish.")
        vals["theme"] = payload.theme or None
    if "data" in sent:
        vals["data"] = _clean_data(section, payload.data)
    if "keywords" in sent:
        vals["keywords"] = [k.strip()[:60] for k in (payload.keywords or []) if k and k.strip()][:30]
    if "indicator_ids" in sent:
        vals["indicator_ids"] = list(dict.fromkeys(payload.indicator_ids or []))[:50]
    if "year" in sent:
        vals["year"] = payload.year
    if "country" in sent:
        c = (payload.country or "").strip().upper()
        if c and c not in CAREC_COUNTRIES:
            _bad("Mamlakat kodi CAREC ro'yxatiga mos bo'lishi kerak.")
        vals["country"] = c or None
    for col, what in (("file_url", "Fayl"), ("external_url", "Havola"), ("cover_image", "Rasm")):
        if col in sent:
            vals[col] = _clean_url(getattr(payload, col), what)
    if "attachments" in sent:
        atts = []
        for a in (payload.attachments or [])[:30]:
            kind = (a.get("kind") or "document").lower()
            atts.append({
                "kind": kind if kind in ALLOWED_ATTACHMENT_KINDS else "document",
                "url": _clean_url(a.get("url"), "Biriktirma"),
                "name": (a.get("name") or "")[:200],
            })
        vals["attachments"] = [a for a in atts if a["url"]]
    return vals


# ------------------------------------------------------------------ serialization
def _localize_data(section_slug: str, data: Dict[str, Any], lang: str) -> Dict[str, Any]:
    out = {}
    for k, v in (data or {}).items():
        out[k] = get_localized_text(v, lang) if isinstance(v, dict) else v
    return out


def serialize(r: Resource, lang: str, viewer: Optional[User] = None, detail: bool = False) -> Dict[str, Any]:
    can_see_internal = viewer is not None and (is_staff(viewer) or r.created_by == viewer.id or
                                               (r.institution_id and viewer.institution_id == r.institution_id))
    inst_name = get_localized_text(r.institution.name, lang) if r.institution else None
    res = {
        "id": r.id, "section": r.section, "resource_type": r.resource_type, "theme": r.theme,
        "title": get_localized_text(r.title, lang), "title_i18n": r.title or {},
        "summary": get_localized_text(r.summary, lang), "summary_i18n": r.summary or {},
        "translations": [l for l in catalog.CONTENT_LANGUAGES if (r.title or {}).get(l)],
        "year": r.year, "country": r.country, "keywords": r.keywords or [],
        "file_url": r.file_url, "external_url": r.external_url, "cover_image": r.cover_image,
        "institution_id": r.institution_id, "institution": inst_name,
        "status": r.status, "views_count": r.views_count or 0, "downloads_count": r.downloads_count or 0,
        "published_at": r.published_at, "created_at": r.created_at, "updated_at": r.updated_at,
        "data": _localize_data(r.section, r.data, lang),
    }
    if detail or can_see_internal:
        res.update({"data_i18n": r.data or {}, "attachments": r.attachments or [], "indicator_ids": r.indicator_ids or []})
    if can_see_internal:
        res.update({"review_note": r.review_note, "created_by": r.created_by,
                    "author": r.author.full_name or r.author.email if r.author else None})
    return res


def _can_edit(user: User, r: Resource) -> bool:
    if is_staff(user):
        return True
    return r.created_by == user.id or bool(r.institution_id and user.institution_id == r.institution_id)


# ------------------------------------------------------------------ list / detail
@router.get("", summary="List resources (public: published only)")
def list_resources(
    section: Optional[str] = None,
    type: Optional[str] = Query(None, description="resource_type"),
    theme: Optional[str] = None,
    year: Optional[int] = None,
    country: Optional[str] = None,
    institution_id: Optional[int] = None,
    q: Optional[str] = None,
    status: Optional[str] = Query(None, description="staff only: draft|pending|published|hidden|rejected|all"),
    mine: bool = Query(False, description="only my / my institution's entries (any status)"),
    sort_by: str = "-published_at",
    page: int = Query(1, ge=1), size: int = Query(20, ge=1, le=100),
    lang: str = Depends(get_language),
    viewer: Optional[User] = Depends(get_optional_user),
    db: Session = Depends(get_db),
):
    query = db.query(Resource)
    if mine:
        if viewer is None:
            raise HTTPException(status_code=401, detail="Tizimga kiring.")
        cond = [Resource.created_by == viewer.id]
        if viewer.institution_id:
            cond.append(Resource.institution_id == viewer.institution_id)
        query = query.filter(or_(*cond))
        if status and status != "all":
            query = query.filter(Resource.status == status)
    elif viewer is not None and is_staff(viewer) and status:
        if status != "all":
            query = query.filter(Resource.status == status)
    else:
        query = query.filter(Resource.status == "published")

    if section:
        query = query.filter(Resource.section == section)
    if type:
        query = query.filter(Resource.resource_type == type)
    if theme:
        query = query.filter(Resource.theme == theme)
    if year:
        query = query.filter(Resource.year == year)
    if country:
        query = query.filter(Resource.country == country.upper())
    if institution_id:
        query = query.filter(Resource.institution_id == institution_id)
    if q and q.strip():
        pat = f"%{q.strip()}%"
        query = query.filter(or_(cast(Resource.title, String).ilike(pat), cast(Resource.summary, String).ilike(pat),
                                 cast(Resource.keywords, String).ilike(pat), cast(Resource.data, String).ilike(pat)))

    default_col = Resource.published_at if not mine and not status else Resource.updated_at
    query = apply_sorting(query, sort_by, SORT_FIELDS, default_col, default_order="desc")
    paged, meta = paginate_query(query, page=page, size=size)
    return {"items": [serialize(r, lang, viewer) for r in paged.all()], **meta}


@router.get("/stats", summary="Published counts per section and theme")
def resource_stats(viewer: Optional[User] = Depends(get_optional_user), db: Session = Depends(get_db)):
    def counts(col):
        rows = db.query(col, func.count(Resource.id)).filter(Resource.status == "published").group_by(col).all()
        return {k: n for k, n in rows if k}
    res = {"sections": counts(Resource.section), "themes": counts(Resource.theme),
           "total": db.query(func.count(Resource.id)).filter(Resource.status == "published").scalar() or 0}
    if viewer is not None and is_staff(viewer):
        res["pending"] = db.query(func.count(Resource.id)).filter(Resource.status == "pending").scalar() or 0
    return res


@router.get("/{res_id}", summary="Resource detail")
def get_resource(res_id: int, lang: str = Depends(get_language),
                 viewer: Optional[User] = Depends(get_optional_user), db: Session = Depends(get_db)):
    r = db.query(Resource).filter(Resource.id == res_id).first()
    if not r or (r.status != "published" and not (viewer and _can_edit(viewer, r))):
        raise HTTPException(status_code=404, detail="Material topilmadi.")
    if r.status == "published":
        r.views_count = (r.views_count or 0) + 1
        db.commit()
        db.refresh(r)
    return serialize(r, lang, viewer, detail=True)


@router.post("/{res_id}/download", summary="Count a download")
def count_download(res_id: int, db: Session = Depends(get_db)):
    r = db.query(Resource).filter(Resource.id == res_id, Resource.status == "published").first()
    if not r:
        raise HTTPException(status_code=404, detail="Material topilmadi.")
    r.downloads_count = (r.downloads_count or 0) + 1
    db.commit()
    return {"downloads_count": r.downloads_count}


# ------------------------------------------------------------------ create / update / delete
def _apply_action(user: User, action: str, current_status: Optional[str]) -> str:
    """Map the requested action to a status. Non-staff can never publish directly."""
    if action == "draft":
        return "draft"
    if action == "submit":
        return "published" if is_staff(user) else "pending"
    if action == "publish":
        return "published" if is_staff(user) else "pending"
    _bad("action: draft | submit | publish bo'lishi kerak.")


def _check_complete(vals: Dict[str, Any], section: Dict[str, Any]):
    if not (vals.get("title") or {}):
        _bad("Sarlavha kamida bitta tilda kiritilishi kerak.")
    if section["types"] and not vals.get("resource_type"):
        _bad("Hujjat turini tanlang.")
    missing = _missing_required(section, vals.get("data") or {})
    if missing:
        _bad(f"Majburiy maydonlar to'ldirilmagan: {', '.join(missing)}")


@router.post("", status_code=201, summary="Create a resource (draft / submit for review)")
def create_resource(payload: ResourceIn, lang: str = Depends(get_language),
                    user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_contributor_user(user)
    if not payload.section:
        _bad("Bo'lim (section) ko'rsatilishi shart.")
    vals = _normalize(payload, payload.section, db)
    section = catalog_db.get_section(db, payload.section)
    status_ = _apply_action(user, payload.action, None)
    if not (vals.get("title") or {}):
        _bad("Sarlavha kamida bitta tilda kiritilishi kerak (qoralama uchun ham).")
    if status_ != "draft":
        _check_complete(vals, section)

    inst_id = user.institution_id
    if is_staff(user) and payload.institution_id:
        inst_id = payload.institution_id
    r = Resource(section=payload.section, status=status_, institution_id=inst_id, created_by=user.id,
                 published_at=datetime.utcnow() if status_ == "published" else None, **vals)
    if r.country is None and user.country:
        r.country = user.country
    db.add(r)
    db.commit()
    db.refresh(r)
    return serialize(r, lang, user, detail=True)


@router.put("/{res_id}", summary="Update a resource")
def update_resource(res_id: int, payload: ResourceIn, lang: str = Depends(get_language),
                    user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_contributor_user(user)
    r = db.query(Resource).filter(Resource.id == res_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Material topilmadi.")
    if not _can_edit(user, r):
        raise HTTPException(status_code=403, detail="Siz faqat o'z muassasangiz materiallarini tahrirlay olasiz.")

    vals = _normalize(payload, r.section, db)
    for k, v in vals.items():
        setattr(r, k, v)
    if is_staff(user) and payload.institution_id and "institution_id" in payload.model_fields_set:
        r.institution_id = payload.institution_id

    section = catalog_db.get_section(db, r.section)
    if is_staff(user) and payload.action == "draft" and r.status in ("published", "hidden"):
        pass  # staff editing a live item keeps its status
    else:
        new_status = _apply_action(user, payload.action, r.status)
        if not is_staff(user) and r.status == "published":
            new_status = "pending"  # a university edit of live content must be re-approved
        if new_status != "draft":
            _check_complete({"title": r.title, "resource_type": r.resource_type, "data": r.data}, section)
        elif not (r.title or {}):
            _bad("Sarlavha kamida bitta tilda kiritilishi kerak.")
        r.status = new_status
        r.review_note = None if new_status in ("pending", "published") else r.review_note
        if new_status == "published":
            r.published_at = r.published_at or datetime.utcnow()
            r.reviewed_by = user.id
    db.commit()
    db.refresh(r)
    return serialize(r, lang, user, detail=True)


@router.post("/{res_id}/review", summary="Moderation: approve / reject / hide / unhide")
def review_resource(res_id: int, body: ReviewIn, lang: str = Depends(get_language),
                    user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    r = db.query(Resource).filter(Resource.id == res_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Material topilmadi.")
    action = body.action.lower()
    if action in ("approve", "unhide"):
        r.status = "published"
        r.published_at = r.published_at or datetime.utcnow()
        r.review_note = None
    elif action == "reject":
        if not (body.note or "").strip():
            _bad("Rad etish sababini yozing.")
        r.status, r.review_note = "rejected", body.note.strip()[:2000]
    elif action == "return":
        r.status, r.review_note = "draft", (body.note or "").strip()[:2000] or None
    elif action == "hide":
        r.status, r.review_note = "hidden", (body.note or "").strip()[:2000] or None
    else:
        _bad("action: approve | reject | hide | unhide | return")
    r.reviewed_by = user.id
    db.commit()
    db.refresh(r)
    return serialize(r, lang, user, detail=True)


@router.delete("/{res_id}", summary="Delete a resource")
def delete_resource(res_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_contributor_user(user)
    r = db.query(Resource).filter(Resource.id == res_id).first()
    if not r:
        raise HTTPException(status_code=404, detail="Material topilmadi.")
    if not is_staff(user):
        if not _can_edit(user, r) or r.status not in ("draft", "rejected"):
            raise HTTPException(status_code=403, detail="Faqat qoralama yoki rad etilgan materialni o'chirish mumkin.")
    db.delete(r)
    db.commit()
    return {"message": "Material o'chirildi", "id": res_id}
