"""Rule-based Kyrgyz noun plural (first exercise type).

Rules are a simplified first version and MUST be verified against a grammar
reference / native speaker / morphological analyzer (Objective 4). Known gaps:
irregular stems, loanwords, vowel-final stems with contraction.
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
VOWELS = set(VOWEL_HARMONY)
VOICELESS = set("кпстфхцчшщ")
L_AFTER = VOWELS | set("йр")  # -лар after vowels and й, р


def plural(word: str) -> str:
    word = word.strip().lower()
    if not word:
        raise ValueError("empty word")
    last_vowel = next((ch for ch in reversed(word) if ch in VOWELS), None)
    if last_vowel is None:
        raise ValueError("word has no vowel")
    last = word[-1]
    if last in L_AFTER:
        consonant = "л"
    elif last in VOICELESS:
        consonant = "т"
    else:
        consonant = "д"
    return word + consonant + VOWEL_HARMONY[last_vowel] + "р"
