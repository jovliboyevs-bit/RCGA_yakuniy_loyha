"""Staff-managed extensions of the library catalog: extra categories (types) and form fields per section."""
import re
from typing import Any, Dict, List, Optional

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from backend.app.api.v1.endpoints.auth import get_current_user
from backend.app.core import catalog, catalog_db
from backend.app.core.i18n import SUPPORTED_LANGUAGES
from backend.app.core.perms import require_staff_user
from backend.app.db.database import get_db
from backend.app.models.resource import CatalogField, CatalogType, Resource
from backend.app.models.user import User

router = APIRouter()
SLUG = re.compile(r"^[a-z][a-z0-9_]{1,39}$")
FIELD_TYPES = ("text", "textarea", "number", "date", "url", "select")


def _bad(msg: str):
    raise HTTPException(status_code=422, detail=msg)


def _labels(d: Optional[Dict[str, str]], what: str) -> Dict[str, str]:
    out = {k.lower(): str(v).strip()[:200] for k, v in (d or {}).items() if k.lower() in SUPPORTED_LANGUAGES and v and str(v).strip()}
    if not out:
        _bad(f"{what}: kamida bitta tilda nom kiriting.")
    return out


class TypeIn(BaseModel):
    section: str
    value: str
    label: Dict[str, str]


class OptionIn(BaseModel):
    value: str
    label: Dict[str, str]


class FieldIn(BaseModel):
    section: str
    key: str
    ftype: str = "text"
    label: Dict[str, str]
    translatable: bool = False
    required: bool = False
    options: List[OptionIn] = Field(default_factory=list)
    unit: Optional[str] = Field(None, max_length=40)
    indicator_code: Optional[str] = Field(None, max_length=40)
    sort_order: int = 100


def _builtin_keys(section: str) -> set:
    s = catalog.get_section(section)
    return {f["key"] for f in s["fields"]} if s else set()


@router.post("/types", status_code=201, summary="Add a category (type) to a library section (staff)")
def add_type(body: TypeIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    if not catalog.get_section(body.section):
        _bad("Noma'lum bo'lim.")
    if not SLUG.match(body.value):
        _bad("Kod: kichik lotin harflari, raqam va _ (2–40 belgi), harf bilan boshlanishi kerak.")
    if body.value in catalog.section_type_values(body.section) or db.query(CatalogType).filter_by(section=body.section, value=body.value).first():
        _bad("Bu kodli kategoriya allaqachon mavjud.")
    t = CatalogType(section=body.section, value=body.value, label=_labels(body.label, "Kategoriya"))
    db.add(t)
    db.commit()
    return {"id": t.id}


@router.delete("/types/{type_id}", summary="Deactivate a custom category (existing materials keep their data)")
def remove_type(type_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    t = db.query(CatalogType).filter(CatalogType.id == type_id).first()
    if not t:
        raise HTTPException(status_code=404, detail="Kategoriya topilmadi.")
    used = db.query(Resource).filter(Resource.section == t.section, Resource.resource_type == t.value).count()
    t.is_active = False
    db.commit()
    return {"deactivated": True, "materials_using_it": used}


def _apply_field(f: CatalogField, body: FieldIn):
    if body.ftype not in FIELD_TYPES:
        _bad(f"Maydon turi: {', '.join(FIELD_TYPES)}")
    f.ftype, f.label = body.ftype, _labels(body.label, "Maydon")
    f.translatable = body.translatable and body.ftype in ("text", "textarea")
    f.required, f.unit, f.sort_order = body.required, (body.unit or "").strip() or None, body.sort_order
    f.indicator_code = (body.indicator_code or "").strip() or None
    if body.ftype == "select":
        opts = []
        for o in body.options:
            if not SLUG.match(o.value):
                _bad(f"Variant kodi noto'g'ri: {o.value}")
            opts.append({"value": o.value, "label": _labels(o.label, "Variant")})
        if len(opts) < 2:
            _bad("Tanlov maydoni uchun kamida 2 ta variant kerak.")
        f.options = opts
    else:
        f.options = []


@router.post("/fields", status_code=201, summary="Add a form field to a library section (staff)")
def add_field(body: FieldIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    if not catalog.get_section(body.section):
        _bad("Noma'lum bo'lim.")
    if not SLUG.match(body.key):
        _bad("Kalit: kichik lotin harflari, raqam va _ (2–40 belgi), harf bilan boshlanishi kerak.")
    if body.key in _builtin_keys(body.section) or db.query(CatalogField).filter_by(section=body.section, key=body.key).first():
        _bad("Bu kalitli maydon allaqachon mavjud.")
    f = CatalogField(section=body.section, key=body.key)
    _apply_field(f, body)
    db.add(f)
    db.commit()
    return {"id": f.id}


@router.put("/fields/{field_id}", summary="Edit a custom field (staff)")
def edit_field(field_id: int, body: FieldIn, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    f = db.query(CatalogField).filter(CatalogField.id == field_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Maydon topilmadi.")
    _apply_field(f, body)  # section and key are fixed: stored data is keyed by it
    db.commit()
    return {"id": f.id}


@router.delete("/fields/{field_id}", summary="Deactivate a custom field (stored values are kept)")
def remove_field(field_id: int, user: User = Depends(get_current_user), db: Session = Depends(get_db)):
    require_staff_user(user)
    f = db.query(CatalogField).filter(CatalogField.id == field_id).first()
    if not f:
        raise HTTPException(status_code=404, detail="Maydon topilmadi.")
    f.is_active = False
    db.commit()
    return {"deactivated": True}
