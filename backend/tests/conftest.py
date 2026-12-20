import os
from pathlib import Path

DB = Path(__file__).parent / "test_app.db"
if DB.exists():
    DB.unlink()
os.environ["DATABASE_URL"] = f"sqlite:///{DB}"
