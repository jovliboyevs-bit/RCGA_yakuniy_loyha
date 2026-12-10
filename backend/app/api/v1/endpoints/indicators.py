"""
Statistical indicators module.

* Indicator definitions (theme, unit, data type, frequency) are managed by moderators
  (single create/edit or bulk import).
* University accounts enter values per indicator / year / period for their institution.
  Values are moderated: draft -> pending -> published | rejected.
"""
import math
from datetime import datetime
from typing import Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from pydantic import BaseModel, Field
from sqlalchemy import or_
from sqlalchemy.orm import Session, joinedload

from backend.app.api.v1.endpoints.auth import get_current_user
from backend.app.core import catalog
from backend.app.core.i18n import get_language, get_localized_text, SUPPORTED_LANGUAGES
from backend.app.core.perms import get_optional_user, is_staff, require_contributor_user, require_staff_user
from backend.app.db.database import get_db
from backend.app.models.resource import Indicator, IndicatorValue
from backend.app.models.user import User

router = APIRouter()

DATA_TYPES = ("number", "integer", "percent")
FREQUENCIES = ("annual", "quarterly")
QUARTERS = ("Q1", "Q2", "Q3", "Q4")


def _bad(msg: str):
    raise HTTPException(status_code=422, detail=msg)


# ------------------------------------------------------------------ schemas
class IndicatorIn(BaseModel):
    theme: str
    code: str = Field(..., min_length=1, max_length=40)
    name: Dict[str, str]
    description: Optional[Dict[str, str]] = None
    unit: Optional[str] = Field(None, max_length=40)
    data_type: str = "number"
    frequency: str = "annual"
    sort_order: int = 0
    is_active: bool = True


class ValueIn(BaseModel):
    indicator_id: int
    year: int = Field(..., ge=1990, le=2100)
    period: str = "annual"
    value: Optional[float] = None
    note: Optional[str] = Field(None, max_length=1000)
    source_url: Optional[str] = Field(None, max_length=500)


class ValuesBatch(BaseModel):
    action: str = Field("draft", description="draft | submit")
    institution_id: Optional[int] = None        # staff only
    items: List[ValueIn] = Field(..., min_length=1, max_length=500)


class ValuesReview(BaseModel):
    ids: List[int] = Field(..., min_length=1, max_length=500)
    action: str                                  # approve | reject | return
    note: Optional[str] = None


# ------------------------------------------------------------------ helpers
def _clean_name(d: Optional[Dict[str, str]]) -> Dict[str, str]:
    return {l.lower(): str(t).strip()[:400] for l, t in (d or {}).items() if l.lower() in SUPPORTED_LANGUAGES and t and str(t).strip()}


def _apply_indicator(ind: Indicator, body: IndicatorIn):
    if body.theme not in catalog.THEME_SLUGS:
        _bad("Noma'lum tematik yo'nalish.")
    if body.data_type not in DATA_TYPES:
        _bad(f"data_type: {', '.join(DATA_TYPES)}")
    if body.frequency not in FREQUENCIES:
        _bad(f"frequency: {', '.join(FREQUENCIES)}")
    name = _clean_name(body.name)
    if not name:
        _bad("Indikator nomi kamida bitta tilda kiritilishi kerak.")
    ind.theme, ind.code, ind.name = body.theme, body.code.strip(), name
    ind.description = _clean_name(body.description)
    ind.unit, ind.data_type, ind.frequency = (body.unit or "").strip() or None, body.data_type, body.frequency
    ind.sort_order, ind.is_active = body.sort_order, body.is_active


def ser_indicator(i: Indicator, lang: str) -> dict:
    return {"id": i.id, "theme": i.theme, "code": i.code, "name": get_localized_text(i.name, lang), "name_i18n": i.name or {},
            "description": get_localized_text(i.description, lang), "unit": i.unit, "data_type": i.data_type,
            "frequency": i.frequency, "sort_order": i.sort_order, "is_active": i.is_active}


def ser_value(v: IndicatorValue, lang: str, internal: bool) -> dict:
    d = {"id": v.id, "indicator_id": v.indicator_id, "institution_id": v.institution_id,
         "institution": get_localized_text(v.institution.name, lang) if v.institution else None,
         "country": v.institution.country if v.institution else None,
         "year": v.year, "period": v.period, "value": v.value, "note": v.note, "source_url": v.source_url,
         "status": v.status, "updated_at": v.updated_at}
    if internal:
        d["review_note"] = v.review_note
        d["indicator_code"] = v.indicator.code if v.indicator else None
        d["indicator_name"] = get_localized_text(v.indicator.name, lang) if v.indicator else None
        d["theme"] = v.indicator.theme if v.indicator else None
    return d


def _validate_value(ind: Indicator, item: ValueIn):
    allowed = ("annual",) if ind.frequency == "annual" else QUARTERS + ("annual",)
    if item.period not in allowed:
        _bad(f"'{ind.code}' uchun davr: {', '.join(allowed)}")
    v = item.value
    if v is None:
        return
    if not math.isfinite(v):
        _bad(f"'{ind.code}': qiymat son bo'lishi kerak.")
    if ind.data_type == "percent" and not (0 <= v <= 100):
        _bad(f"'{ind.code}': foiz qiymati 0 va 100 orasida bo'lishi kerak.")
    if ind.data_type == "integer" and not float(v).is_integer():
        _bad(f"'{ind.code}': butun son kiritilishi kerak.")


# ------------------------------------------------------------------ indicator definitions
@router.get("", summary="List indicators (optionally by theme)")
def list_indicators(theme: Optional[str] = None, include_inactive: bool = False,
                    lang: str = Depends(get_language), viewer: Optional[User] = Depends(get_optional_user),
                    db: Session = Depends(get_db)):
    q = db.query(Indicator)
    if theme:
        q = q.filter(Indicator.theme == theme)
    if not (include_inactive and is_staff(viewer)):
        q = q.filter(Indicator.is_active.is_(True))
    return [ser_indicator(i, lang) for i in q.order_by(Indicator.theme, Indicator.sort_order, Indicator.code).all()]


@router.post("", status_code=201, summary="Create indicator (staff)")
def create_indicator(body: IndicatorIn, lang: str = Depends(get_language), user: User = Depends(get_current_user),
                     db: Session = Depends(get_db)):
    require_staff_user(user)
    if db.query(Indicator).filter(Indicator.code == body.code.strip()).first():
        _bad("Bu kodli indikator allaqachon mavjud.")
    ind = Indicator()
    _apply_indicator(ind, body)
    db.add(ind)
    db.commit()
    db.refresh(ind)
    return ser_indicator(ind, lang)


@router.post("/import", summary="Bulk create/update indicators by code (staff)")
def import_indicators(items: List[IndicatorIn], user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    created = updated = 0
    for body in items:
        ind = db.query(Indicator).filter(Indicator.code == body.code.strip()).first()
        if ind is None:
            ind = Indicator()
            db.add(ind)
            created += 1
        else:
            updated += 1
        _apply_indicator(ind, body)
    db.commit()
    return {"created": created, "updated": updated}


# NOTE: static paths (/values, /summary) are declared before /{ind_id} on purpose.
# ------------------------------------------------------------------ values
@router.get("/values", summary="Indicator values (public: published only)")
def list_values(theme: Optional[str] = None, indicator_id: Optional[int] = None, year: Optional[int] = None,
                institution_id: Optional[int] = None, status: Optional[str] = None, mine: bool = False,
                lang: str = Depends(get_language), viewer: Optional[User] = Depends(get_optional_user),
                db: Session = Depends(get_db)):
    q = db.query(IndicatorValue).options(joinedload(IndicatorValue.indicator), joinedload(IndicatorValue.institution))
    internal = False
    if mine:
        if viewer is None:
            raise HTTPException(status_code=401, detail="Tizimga kiring.")
        if not viewer.institution_id:
            return []
        q = q.filter(IndicatorValue.institution_id == viewer.institution_id)
        internal = True
        if status and status != "all":
            q = q.filter(IndicatorValue.status == status)
    elif viewer is not None and is_staff(viewer) and status:
        internal = True
        if status != "all":
            q = q.filter(IndicatorValue.status == status)
    else:
        q = q.filter(IndicatorValue.status == "published")
    if indicator_id:
        q = q.filter(IndicatorValue.indicator_id == indicator_id)
    if theme:
        q = q.join(Indicator, Indicator.id == IndicatorValue.indicator_id).filter(Indicator.theme == theme)
    if year:
        q = q.filter(IndicatorValue.year == year)
    if institution_id:
        q = q.filter(IndicatorValue.institution_id == institution_id)
    rows = q.order_by(IndicatorValue.year.desc(), IndicatorValue.indicator_id).limit(5000).all()
    return [ser_value(v, lang, internal) for v in rows]


@router.put("/values", summary="Enter / update values for my institution (draft or submit for review)")
def save_values(body: ValuesBatch, lang: str = Depends(get_language), user: User = Depends(get_current_user),
                db: Session = Depends(get_db)):
    require_contributor_user(user)
    if body.action not in ("draft", "submit"):
        _bad("action: draft | submit")
    inst_id = body.institution_id if (is_staff(user) and body.institution_id) else user.institution_id
    if not inst_id:
        raise HTTPException(status_code=400, detail="Hisobingiz muassasaga biriktirilmagan. Administratorga murojaat qiling.")
    staff = is_staff(user)
    new_status = "draft" if body.action == "draft" else ("published" if staff else "pending")

    ids = {i.indicator_id for i in body.items}
    inds = {i.id: i for i in db.query(Indicator).filter(Indicator.id.in_(ids)).all()}
    saved = []
    for item in body.items:
        ind = inds.get(item.indicator_id)
        if ind is None or not ind.is_active:
            _bad(f"Indikator topilmadi: {item.indicator_id}")
        _validate_value(ind, item)
        row = db.query(IndicatorValue).filter_by(indicator_id=ind.id, institution_id=inst_id, year=item.year,
                                                 period=item.period).first()
        if item.value is None:
            if row is not None and row.status != "published":
                db.delete(row)
            continue
        if row is None:
            row = IndicatorValue(indicator_id=ind.id, institution_id=inst_id, year=item.year, period=item.period,
                                 created_by=user.id)
            db.add(row)
        row.value, row.note, row.source_url = item.value, item.note, item.source_url
        row.status = "pending" if (not staff and row.status == "published" and new_status == "draft") else new_status
        row.review_note = None
        if row.status == "published":
            row.reviewed_by = user.id
        saved.append(row)
    db.commit()
    return {"saved": len(saved), "status": new_status}


@router.post("/values/review", summary="Moderate values (staff)")
def review_values(body: ValuesReview, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    action = body.action.lower()
    if action not in ("approve", "reject", "return"):
        _bad("action: approve | reject | return")
    if action in ("reject", "return") and not (body.note or "").strip():
        _bad("Sababni yozing.")
    rows = db.query(IndicatorValue).filter(IndicatorValue.id.in_(body.ids)).all()
    for v in rows:
        v.status = {"approve": "published", "reject": "rejected", "return": "draft"}[action]
        v.review_note = None if action == "approve" else body.note.strip()[:1000]
        v.reviewed_by = user.id
    db.commit()
    return {"updated": len(rows), "status": {"approve": "published", "reject": "rejected", "return": "draft"}[action]}


@router.get("/summary", summary="Published values grouped by indicator (public)")
def summary(theme: str, year: Optional[int] = None, lang: str = Depends(get_language), db: Session = Depends(get_db)):
    inds = db.query(Indicator).filter(Indicator.theme == theme, Indicator.is_active.is_(True)) \
        .order_by(Indicator.sort_order, Indicator.code).all()
    q = db.query(IndicatorValue).options(joinedload(IndicatorValue.institution)) \
        .filter(IndicatorValue.status == "published", IndicatorValue.indicator_id.in_([i.id for i in inds] or [0]))
    if year:
        q = q.filter(IndicatorValue.year == year)
    by_ind: Dict[int, List[IndicatorValue]] = {}
    for v in q.order_by(IndicatorValue.year.desc()).all():
        by_ind.setdefault(v.indicator_id, []).append(v)
    out = []
    for i in inds:
        vals = by_ind.get(i.id, [])
        latest_year = max((v.year for v in vals), default=None)
        latest = [v for v in vals if v.year == latest_year and v.value is not None]
        agg = None
        if latest:
            nums = [v.value for v in latest]
            agg = round(sum(nums) / len(nums), 4) if i.data_type == "percent" else round(sum(nums), 4)
        out.append({**ser_indicator(i, lang), "latest_year": latest_year, "aggregate": agg,
                    "aggregate_kind": "average" if i.data_type == "percent" else "sum",
                    "values": [ser_value(v, lang, False) for v in vals]})
    return out


# ------------------------------------------------------------------ single indicator (after static paths)
@router.put("/{ind_id}", summary="Update indicator (staff)")
def update_indicator(ind_id: int, body: IndicatorIn, lang: str = Depends(get_language),
                     user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    ind = db.query(Indicator).filter(Indicator.id == ind_id).first()
    if not ind:
        raise HTTPException(status_code=404, detail="Indikator topilmadi.")
    if db.query(Indicator).filter(Indicator.code == body.code.strip(), Indicator.id != ind_id).first():
        _bad("Bu kodli indikator allaqachon mavjud.")
    _apply_indicator(ind, body)
    db.commit()
    db.refresh(ind)
    return ser_indicator(ind, lang)


@router.delete("/{ind_id}", summary="Delete indicator without values (staff); otherwise deactivate")
def delete_indicator(ind_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    ind = db.query(Indicator).filter(Indicator.id == ind_id).first()
    if not ind:
        raise HTTPException(status_code=404, detail="Indikator topilmadi.")
    if db.query(IndicatorValue).filter(IndicatorValue.indicator_id == ind_id).first():
        ind.is_active = False
        db.commit()
        return {"message": "Indikatorda qiymatlar bor — o'chirilmadi, faolsizlantirildi.", "deactivated": True}
    db.delete(ind)
    db.commit()
    return {"message": "Indikator o'chirildi", "deleted": True}
