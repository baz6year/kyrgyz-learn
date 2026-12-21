from datetime import date

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from . import models
from .db import get_db
from .morphology import FORMS
from .rules import rules_payload

router = APIRouter()


@router.get("/words")
def list_words(db: Session = Depends(get_db)) -> list[dict]:
    P, C = models.Progress, models.Card
    out = []
    for card, prog in db.query(C, P).outerjoin(P, P.card_id == C.id).order_by(C.rank):
        status = "new" if prog is None else "due" if prog.due_date <= date.today() else "learning"
        out.append({"id": card.id, "kg": card.kg, "ru": card.ru, "en": card.en,
                    "rank": card.rank, "status": status})
    return out


@router.get("/words/{card_id}/forms")
def word_forms(card_id: int, db: Session = Depends(get_db)) -> dict:
    card = db.get(models.Card, card_id)
    if card is None:
        raise HTTPException(404, "Word not found")
    return {"word": card.kg, "forms": [
        {"kind": kind, "label": label, "form": fn(card.kg)}
        for kind, (label, fn) in FORMS.items()]}


@router.get("/rules")
def rules() -> dict:
    return rules_payload()
