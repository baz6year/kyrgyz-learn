# Requirements (draft)

## Functional (FR-id, priority, acceptance criterion)
| ID | Requirement | Priority | Acceptance criterion |
|----|-------------|----------|----------------------|
| FR-01 | User can register and log in | Must | Valid credentials give a session; invalid are rejected |
| FR-02 | User studies flashcards from a frequency-ordered deck | Must | Cards appear ordered by frequency rank |
| FR-03 | System schedules reviews with SM-2 | Must | Intervals match SM-2 reference cases |
| FR-04 | System schedules reviews with FSRS-style model | Should | Selectable per user group in the pilot |
| FR-05 | System generates morphology exercises | Must | Forms follow vowel harmony; verified against morphological tool |
| FR-06 | Admin/researcher exports pilot data | Should | CSV with reviews and test scores |

## Non-functional (measurable)
| ID | Requirement | Target |
|----|-------------|--------|
| NFR-01 | API response time (95th percentile) | < 500 ms under 50 concurrent users |
| NFR-02 | Passwords stored hashed | bcrypt/argon2, no plaintext |
| NFR-03 | Exercise-form correctness | >= 95% agreement with morphological tool on test set |

(Fill in and extend; add traceability: requirement -> component -> test -> result.)
