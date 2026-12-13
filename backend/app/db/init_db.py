"""Container start-up: prepare the database schema, then seed initial data.

Fresh database  -> create tables from the models, seed, stamp Alembic at head.
Existing database with Alembic history -> apply pending migrations, then seed.

Run with:  python -m backend.app.db.init_db
"""
import os
import time

from alembic import command
from alembic.config import Config
from sqlalchemy import inspect, text

from backend.app.db.database import engine, Base
import backend.app.db.base  # noqa: F401  (registers every model on Base.metadata)
from backend.app.db.seed import seed_db

PROJECT_ROOT = os.path.dirname(os.path.dirname(os.path.dirname(os.path.dirname(os.path.abspath(__file__)))))


def wait_for_db(timeout: int = 60) -> None:
    deadline = time.time() + timeout
    while True:
        try:
            with engine.connect() as conn:
                conn.execute(text("SELECT 1"))
            return
        except Exception as exc:
            if time.time() > deadline:
                raise
            print(f"Waiting for database... ({exc.__class__.__name__})")
            time.sleep(2)


def main() -> None:
    wait_for_db()
    alembic_cfg = Config(os.path.join(PROJECT_ROOT, "alembic.ini"))
    has_history = inspect(engine).has_table("alembic_version")

    if has_history:
        print("Applying pending Alembic migrations...")
        command.upgrade(alembic_cfg, "head")
        seed_db()
    else:
        print("Fresh database: creating schema from models...")
        Base.metadata.create_all(bind=engine)
        seed_db()
        command.stamp(alembic_cfg, "head")
    print("Database ready.")


if __name__ == "__main__":
    main()
