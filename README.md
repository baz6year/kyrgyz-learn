# Adaptive Kyrgyz Vocabulary and Morphology Learning Application

Bachelor thesis project, Ala-Too International University, Faculty of Engineering and Informatics (2026–2027).
Author: Bazarbekova Aliman (comse-23).

A web application (PWA) for learning Kyrgyz: frequency-based flashcards, spaced repetition
(SM-2 and FSRS-style scheduling for comparison) and automatically generated morphology exercises
(vowel harmony, case, plural, possessive, verb tense).

## Research question
Does frequency-ordered vocabulary with spaced repetition and generated morphology exercises improve
retention of Kyrgyz words and accuracy of word forms, and how do SM-2 and FSRS compare in a student pilot?

## Repository structure
- `backend/` – FastAPI service (API, schedulers, exercise generator)
- `frontend/` – React + TypeScript PWA
- `docs/` – requirements, architecture, diagrams, AI-use log
- `.github/workflows/` – CI (tests on every push)

## Quick start (backend)
```bash
cd backend
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
pytest
uvicorn app.main:app --reload
```
Open http://localhost:8000/docs for the API documentation.

## Quick start (frontend)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173 (backend must be running on port 8000).

## Run with Docker
```bash
cp .env.example .env
docker compose up --build
```

## Status
Work in progress. See `docs/requirements.md` and `docs/ai-log.md`.
