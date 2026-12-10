"""Regional Knowledge Repository, statistical indicators and catalog extensions

Revision ID: a1c4f7e2b901
Revises: 85ce352f7bc1
"""
from typing import Sequence, Union

from alembic import op

revision: str = 'a1c4f7e2b901'
down_revision: Union[str, Sequence[str], None] = '85ce352f7bc1'
branch_labels = None
depends_on = None

TABLES = ("resources", "indicators", "indicator_values", "catalog_types", "catalog_fields")


def _tables():
    # Importing the models registers them on Base.metadata (same definitions the app uses).
    from backend.app.db.base import Base
    import backend.app.models.resource  # noqa: F401
    return [Base.metadata.tables[n] for n in TABLES]


def upgrade() -> None:
    bind = op.get_bind()
    for t in _tables():
        t.create(bind=bind, checkfirst=True)


def downgrade() -> None:
    bind = op.get_bind()
    for t in reversed(_tables()):
        t.drop(bind=bind, checkfirst=True)
