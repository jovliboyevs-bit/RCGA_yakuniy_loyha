from datetime import datetime
from sqlalchemy import (Column, Integer, String, DateTime, Float, ForeignKey, Text,
                        UniqueConstraint, Boolean)
from sqlalchemy.orm import relationship

from backend.app.db.database import Base
from backend.app.core.i18n import I18nJSON


class Resource(Base):
    """
    One entry of the Regional Knowledge Repository / Central Library
    (research papers, guidelines, good practices, strategies, training,
    services, start-ups, policy & finance ...).

    Section-specific fields live in `data` (validated against core/catalog.py).
    Translatable values are stored as {"en": "...", "ru": "...", "uz": "..."}.
    """
    __tablename__ = "resources"

    id = Column(Integer, primary_key=True, index=True)
    section = Column(String, nullable=False, index=True)         # catalog section slug
    resource_type = Column(String, nullable=True, index=True)    # e.g. policy_brief, advisory, laboratory
    theme = Column(String, nullable=True, index=True)            # catalog theme slug (9 thematic areas)

    title = Column(I18nJSON, nullable=False, default=dict)
    summary = Column(I18nJSON, nullable=True, default=dict)
    data = Column(I18nJSON, nullable=True, default=dict)         # section specific fields
    keywords = Column(I18nJSON, nullable=True, default=list)     # list[str]
    indicator_ids = Column(I18nJSON, nullable=True, default=list)  # related indicators

    year = Column(Integer, nullable=True, index=True)
    country = Column(String, nullable=True, index=True)          # CAREC 2-letter code
    file_url = Column(String, nullable=True)
    external_url = Column(String, nullable=True)
    cover_image = Column(String, nullable=True)
    attachments = Column(I18nJSON, nullable=True, default=list)  # [{kind,url,name}]

    status = Column(String, nullable=False, default="draft", index=True)  # draft|pending|published|hidden|rejected
    review_note = Column(Text, nullable=True)

    institution_id = Column(Integer, ForeignKey("institutions.id", ondelete="SET NULL"), nullable=True, index=True)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True, index=True)
    reviewed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    views_count = Column(Integer, default=0)
    downloads_count = Column(Integer, default=0)

    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)
    published_at = Column(DateTime, nullable=True)

    institution = relationship("Institution", foreign_keys=[institution_id])
    author = relationship("User", foreign_keys=[created_by])


class Indicator(Base):
    """Statistical indicator definition (theme, unit, data type)."""
    __tablename__ = "indicators"

    id = Column(Integer, primary_key=True, index=True)
    theme = Column(String, nullable=False, index=True)
    code = Column(String, nullable=False, unique=True, index=True)   # e.g. PEST-01
    name = Column(I18nJSON, nullable=False, default=dict)
    description = Column(I18nJSON, nullable=True, default=dict)
    unit = Column(String, nullable=True)                              # ha, %, t, t/ha, USD ...
    data_type = Column(String, nullable=False, default="number")     # number | percent | integer
    frequency = Column(String, nullable=False, default="annual")     # annual | quarterly
    sort_order = Column(Integer, default=0)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class IndicatorValue(Base):
    """A value of an indicator reported by an institution for a period."""
    __tablename__ = "indicator_values"
    __table_args__ = (UniqueConstraint("indicator_id", "institution_id", "year", "period", name="uq_indicator_value"),)

    id = Column(Integer, primary_key=True, index=True)
    indicator_id = Column(Integer, ForeignKey("indicators.id", ondelete="CASCADE"), nullable=False, index=True)
    institution_id = Column(Integer, ForeignKey("institutions.id", ondelete="CASCADE"), nullable=False, index=True)
    year = Column(Integer, nullable=False, index=True)
    period = Column(String, nullable=False, default="annual")        # annual | Q1..Q4
    value = Column(Float, nullable=True)
    note = Column(Text, nullable=True)
    source_url = Column(String, nullable=True)

    status = Column(String, nullable=False, default="draft", index=True)  # draft|pending|published|rejected
    review_note = Column(Text, nullable=True)
    created_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    reviewed_by = Column(Integer, ForeignKey("users.id", ondelete="SET NULL"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow, nullable=False)

    indicator = relationship("Indicator")
    institution = relationship("Institution")


class CatalogType(Base):
    """Admin-defined resource type (category) added to a built-in library section."""
    __tablename__ = "catalog_types"
    __table_args__ = (UniqueConstraint("section", "value", name="uq_catalog_type"),)

    id = Column(Integer, primary_key=True, index=True)
    section = Column(String, nullable=False, index=True)
    value = Column(String, nullable=False)
    label = Column(I18nJSON, nullable=False, default=dict)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)


class CatalogField(Base):
    """Admin-defined form field added to a built-in library section."""
    __tablename__ = "catalog_fields"
    __table_args__ = (UniqueConstraint("section", "key", name="uq_catalog_field"),)

    id = Column(Integer, primary_key=True, index=True)
    section = Column(String, nullable=False, index=True)
    key = Column(String, nullable=False)
    ftype = Column(String, nullable=False, default="text")     # text|textarea|number|date|url|select
    label = Column(I18nJSON, nullable=False, default=dict)
    translatable = Column(Boolean, default=False, nullable=False)
    required = Column(Boolean, default=False, nullable=False)
    options = Column(I18nJSON, nullable=True, default=list)    # [{value,label:{}}] for select
    unit = Column(String, nullable=True)
    indicator_code = Column(String, nullable=True)             # links the field to a statistical indicator
    sort_order = Column(Integer, default=100)
    is_active = Column(Boolean, default=True, nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow, nullable=False)
