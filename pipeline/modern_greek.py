"""Polytonic Ancient Greek -> clean Monotonic Modern Greek normalizer for KoineVox.

Preserves authentic Modern Greek pronunciation (itacistic vowels η/υ/ει/οι -> /i/,
αι -> /e/, αυ/ευ -> /av, af, ev, ef/, silent breathings) while applying the same
punctuation cleanup, γν final-vowel safety, and hiatus-comma smoothing for Piper el_GR.
"""

from __future__ import annotations

import re
import unicodedata

from erasmian_v2 import ACCENT_MARKS, ACCENTED_VOWEL, DIAERESIS, PUNCT_MAP, VOWELS, insert_hiatus_commas

_TOKEN_RE = re.compile(r"([\u0370-\u03ff\u1f00-\u1fff]+)|([^\u0370-\u03ff\u1f00-\u1fff]+)")


def word_to_monotonic(word: str) -> str:
    nfd = unicodedata.normalize("NFD", word)
    out: list[str] = []
    i = 0
    while i < len(nfd):
        ch = nfd[i]
        if unicodedata.combining(ch):
            i += 1
            continue
        lower = ch.lower()
        marks: set[str] = set()
        j = i + 1
        while j < len(nfd) and unicodedata.combining(nfd[j]):
            marks.add(nfd[j])
            j += 1
        if lower in VOWELS:
            has_acc = bool(marks & ACCENT_MARKS)
            has_dia = DIAERESIS in marks
            if has_dia and has_acc and lower == "ι":
                out.append("ΐ")
            elif has_dia and has_acc and lower == "υ":
                out.append("ΰ")
            elif has_dia and lower == "ι":
                out.append("ϊ")
            elif has_dia and lower == "υ":
                out.append("ϋ")
            elif has_acc:
                out.append(ACCENTED_VOWEL[lower])
            else:
                out.append(lower)
        elif "α" <= lower <= "ω" or lower == "ς":
            out.append(lower)
        i = j
    return "".join(out)


def greek_to_modern_monotonic(text: str) -> str:
    text = re.sub(r"\d+", "", text)
    parts: list[str] = []
    for match in _TOKEN_RE.finditer(text):
        greek_word, other = match.groups()
        if greek_word:
            parts.append(word_to_monotonic(greek_word))
        elif other:
            parts.append("".join(PUNCT_MAP.get(ch, ch) for ch in other))
    result = "".join(parts)
    result = re.sub(r",,+", ",", result)
    result = re.sub(r"[ \t]+", " ", result)
    result = re.sub(r" +([,.;:?!])", r"\1", result)
    result = insert_hiatus_commas(result)
    return result.strip()
