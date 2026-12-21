"""Rule-based Kyrgyz noun morphology (first exercise type).

Rules are a simplified first version and MUST be verified against a grammar
reference / native speaker / morphological analyzer (Objective 4). Known gaps:
irregular stems, loanwords, vowel-final stems with contraction, and stem-final
voicing (к -> г, п -> б, т -> д) before vowel-initial possessive suffixes.
"""

# Vowel harmony: the last vowel of the stem decides the suffix vowel
# (а, ы, у -> а; о -> о; е, э, и -> е; ө, ү -> ө).
VOWEL_HARMONY = {
    "а": "а", "ы": "а", "я": "а",
    "э": "е", "е": "е", "и": "е",
    "о": "о", "ё": "о",
    "у": "а", "ю": "а",
    "ө": "ө", "ү": "ө",
}

# Narrow harmony for accusative (-ы/-и/-у/-ү) and genitive (-нын/-нин/-нун/-нүн)
NARROW_HARMONY = {
    "а": "ы", "я": "ы",
    "э": "и", "е": "и", "и": "и",
    "ы": "ы",
    "о": "у", "ё": "у",
    "у": "у", "ю": "у",
    "ө": "ү", "ү": "ү",
}

VOWELS = set(VOWEL_HARMONY)
VOICELESS = set("кпстфхцчшщ")
L_AFTER = VOWELS | set("йр")  # -лар after vowels and й, р


def _prepare(word: str) -> tuple[str, str]:
    word = word.strip().lower()
    if not word:
        raise ValueError("empty word")
    last_vowel = next((ch for ch in reversed(word) if ch in VOWELS), None)
    if last_vowel is None:
        raise ValueError("word has no vowel")
    return word, last_vowel


def plural(word: str) -> str:
    """Plural (-лар/-лер/-лор/-лөр, -тар/..., -дар/...)."""
    word, last_vowel = _prepare(word)
    last = word[-1]
    if last in L_AFTER:
        consonant = "л"
    elif last in VOICELESS:
        consonant = "т"
    else:
        consonant = "д"
    return word + consonant + VOWEL_HARMONY[last_vowel] + "р"


def dative(word: str) -> str:
    """Dative / Барыш (-га/-ге/-го/-гө, -ка/-ке/-ко/-кө)."""
    word, last_vowel = _prepare(word)
    consonant = "к" if word[-1] in VOICELESS else "г"
    return word + consonant + VOWEL_HARMONY[last_vowel]


def locative(word: str) -> str:
    """Locative / Жатыш (-да/-де/-до/-дө, -та/-те/-то/-тө)."""
    word, last_vowel = _prepare(word)
    consonant = "т" if word[-1] in VOICELESS else "д"
    return word + consonant + VOWEL_HARMONY[last_vowel]


def ablative(word: str) -> str:
    """Ablative / Чыгыш (-дан/-ден/-дон/-дөн, -тан/-тен/-тон/-төн)."""
    word, last_vowel = _prepare(word)
    consonant = "т" if word[-1] in VOICELESS else "д"
    return word + consonant + VOWEL_HARMONY[last_vowel] + "н"


def genitive(word: str) -> str:
    """Genitive / Илик (-нын/-нин/-нун/-нүн, -тын/..., -дын/...)."""
    word, last_vowel = _prepare(word)
    last = word[-1]
    if last in VOWELS:
        consonant = "н"
    elif last in VOICELESS:
        consonant = "т"
    else:
        consonant = "д"
    return word + consonant + NARROW_HARMONY[last_vowel] + "н"


def accusative(word: str) -> str:
    """Accusative / Табыш (-ны/-ни/-ну/-нү, -ты/..., -ды/...)."""
    word, last_vowel = _prepare(word)
    last = word[-1]
    if last in VOWELS:
        consonant = "н"
    elif last in VOICELESS:
        consonant = "т"
    else:
        consonant = "д"
    return word + consonant + NARROW_HARMONY[last_vowel]


_FOLD = str.maketrans({"ө": "о", "ү": "у", "ң": "н"})


def fold(text: str) -> str:
    """Replace the special Kyrgyz letters with their plain look-alikes."""
    return text.strip().lower().translate(_FOLD)

FORMS = {
    "plural": ("Plural", plural),
    "dative": ("Dative (Барыш)", dative),
    "locative": ("Locative (Жатыш)", locative),
    "ablative": ("Ablative (Чыгыш)", ablative),
    "genitive": ("Genitive (Илик)", genitive),
    "accusative": ("Accusative (Табыш)", accusative),
}