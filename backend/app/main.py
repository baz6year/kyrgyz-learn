import random
from contextlib import asynccontextmanager
from datetime import date, timedelta

from fastapi import Depends, FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session

from . import models
from .db import Base, SessionLocal, engine, get_db
from .morphology import plural
from .seed import seed
from .sm2 import CardState, review
from .morphology import FORMS, fold
from .content import router as content_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    Base.metadata.create_all(engine)
    with SessionLocal() as db:
        seed(db)
    yield


app = FastAPI(title="Kyrgyz Learn API", version="0.2.0", lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(content_router)


def _card_out(c: models.Card) -> dict:
    return {"id": c.id, "kg": c.kg, "ru": c.ru, "en": c.en}


@app.get("/health")
def health() -> dict:
    return {"status": "ok"}


@app.get("/cards/next")
def next_card(db: Session = Depends(get_db)) -> dict:
    """Next due card, otherwise the next new card by frequency rank."""
    P, C = models.Progress, models.Card
    due = (
        db.query(C).join(P, P.card_id == C.id)
        .filter(P.due_date <= date.today())
        .order_by(P.due_date, C.rank).first()
    )
    if due:
        return {**_card_out(due), "is_new": False}
    new = (
        db.query(C).outerjoin(P, P.card_id == C.id)
        .filter(P.card_id.is_(None)).order_by(C.rank).first()
    )
    if new:
        return {**_card_out(new), "is_new": True}
    return {"done": True}


class ReviewIn(BaseModel):
    quality: int = Field(ge=0, le=5)


@app.post("/cards/{card_id}/review")
def post_review(card_id: int, body: ReviewIn, db: Session = Depends(get_db)) -> dict:
    if db.get(models.Card, card_id) is None:
        raise HTTPException(404, "Card not found")
    p = db.get(models.Progress, card_id)
    if p is None:
        p = models.Progress(card_id=card_id, repetitions=0, interval_days=0,
                            ease_factor=2.5, due_date=date.today())
        db.add(p)
    new = review(CardState(p.repetitions, p.interval_days, p.ease_factor), body.quality)
    p.repetitions, p.interval_days, p.ease_factor = (
        new.repetitions, new.interval_days, new.ease_factor)
    p.due_date = date.today() + timedelta(days=new.interval_days)
    db.commit()
    return {"card_id": card_id, "interval_days": p.interval_days,
            "due_date": p.due_date.isoformat(), "ease_factor": round(p.ease_factor, 2)}


@app.get("/stats")
def stats(db: Session = Depends(get_db)) -> dict:
    P = models.Progress
    return {
        "total": db.query(models.Card).count(),
        "started": db.query(P).count(),
        "due_today": db.query(P).filter(P.due_date <= date.today()).count(),
    }


@app.get("/exercises/form")
def form_exercise(kind: str = "plural", db: Session = Depends(get_db)) -> dict:
    if kind not in FORMS:
        raise HTTPException(422, "Unknown form")
    c = random.choice(db.query(models.Card).all())
    return {"kind": kind, "label": FORMS[kind][0], "word": c.kg, "meaning": c.en}


class FormCheck(BaseModel):
    kind: str
    word: str
    answer: str


@app.post("/exercises/form/check")
def form_check(body: FormCheck) -> dict:
    if body.kind not in FORMS:
        raise HTTPException(422, "Unknown form")
    try:
        expected = FORMS[body.kind][1](body.word)
    except ValueError as e:
        raise HTTPException(422, str(e))
    answer = body.answer.strip().lower()
    correct = answer == expected
    almost = (not correct) and fold(answer) == fold(expected)
    stem = body.word.strip().lower()
    return {"correct": correct, "almost": almost, "expected": expected,
            "stem": stem, "suffix": expected[len(stem):]}
