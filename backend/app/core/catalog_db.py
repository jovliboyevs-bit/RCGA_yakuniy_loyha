"""Merges the built-in catalog (core/catalog.py) with admin-defined types and fields stored in the DB."""
import copy
from typing import Any, Dict, List, Optional

from sqlalchemy.orm import Session

from backend.app.core import catalog
from backend.app.models.resource import CatalogField, CatalogType


def _field_dict(f: CatalogField) -> Dict[str, Any]:
    d = {"key": f.key, "type": f.ftype, "label": f.label or {}, "i18n": bool(f.translatable and f.ftype in ("text", "textarea")),
         "required": bool(f.required), "custom": True, "id": f.id}
    if f.ftype == "select":
        d["options"] = f.options or []
    if f.unit:
        d["unit"] = f.unit
    if f.indicator_code:
        d["indicator_code"] = f.indicator_code
    return d


def load_sections(db: Session) -> List[Dict[str, Any]]:
    sections = copy.deepcopy(catalog.SECTIONS)
    by_slug = {s["slug"]: s for s in sections}
    for t in db.query(CatalogType).filter(CatalogType.is_active.is_(True)).order_by(CatalogType.id).all():
        if t.section in by_slug:
            by_slug[t.section]["types"].append({"value": t.value, "label": t.label or {}, "custom": True, "id": t.id})
    for f in db.query(CatalogField).filter(CatalogField.is_active.is_(True)).order_by(CatalogField.sort_order, CatalogField.id).all():
        if f.section in by_slug:
            by_slug[f.section]["fields"].append(_field_dict(f))
    return sections


def get_section(db: Session, slug: str) -> Optional[Dict[str, Any]]:
    return next((s for s in load_sections(db) if s["slug"] == slug), None)
