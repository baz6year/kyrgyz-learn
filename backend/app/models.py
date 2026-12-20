from datetime import date

from sqlalchemy import Date, Float, ForeignKey, Integer, String
from sqlalchemy.orm import Mapped, mapped_column

from .db import Base


class Card(Base):
    __tablename__ = "cards"
    id: Mapped[int] = mapped_column(primary_key=True)
    kg: Mapped[str] = mapped_column(String(100), unique=True)
    ru: Mapped[str] = mapped_column(String(100))
    en: Mapped[str] = mapped_column(String(100))
    rank: Mapped[int] = mapped_column(Integer, index=True)


class Progress(Base):
    """SM-2 state of a card (single learner for now; users come later)."""

    __tablename__ = "progress"
    card_id: Mapped[int] = mapped_column(ForeignKey("cards.id"), primary_key=True)
    repetitions: Mapped[int] = mapped_column(Integer, default=0)
    interval_days: Mapped[int] = mapped_column(Integer, default=0)
    ease_factor: Mapped[float] = mapped_column(Float, default=2.5)
    due_date: Mapped[date] = mapped_column(Date)
