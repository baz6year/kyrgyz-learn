import json
from pathlib import Path

from sqlalchemy.orm import Session

from .models import Card

# NOTE: placeholder starter deck. Order is NOT yet a real frequency ranking;
# it will be replaced by a list built from an open Kyrgyz corpus (Objective 3).
WORDS = Path(__file__).parent / "data" / "words.json"


def seed(db: Session) -> None:
    if db.query(Card).count():
        return
    for rank, w in enumerate(json.loads(WORDS.read_text(encoding="utf-8")), 1):
        db.add(Card(kg=w["kg"], ru=w["ru"], en=w["en"], rank=rank))
    db.commit()
