"""V2 Near-Erasmian converter for KoineVox (Modern Greek phonetic respelling).

Rewrites polytonic SBLGNT Greek into monotonic Modern Greek orthography tuned
for Piper el_GR-rapunzelina-medium:
- Rough breathing -> prepended 'χ'
- Diphthongs: αι->αη, ει->εη, οι->οη, υι->υη, αυ->αου, ευ/ηυ->εου, ου->ου
- η -> ε/έ (with standalone ἦν -> έεν)
- γν -> γκν (with acute accent on final unstressed vowel after γν, e.g., ἔγνω -> έγκνώ)
- Vowel-hiatus commas on stressed-vowel / high-vowel collisions (e.g., τί, ούν)
"""

from __future__ import annotations

import re
import unicodedata
from dataclasses import dataclass

ACUTE = "\u0301"
GRAVE = "\u0300"
CIRCUMFLEX_MARKS = {"\u0342", "\u0302", "\u0303"}
ACCENT_MARKS = {ACUTE, GRAVE} | CIRCUMFLEX_MARKS
ROUGH_BREATHING = "\u0314"
DIAERESIS = "\u0308"
IOTA_SUBSCRIPT = "\u0345"

VOWELS = set("αεηιουω")
DIPHTHONGS = {"αι", "ει", "οι", "υι", "αυ", "ευ", "ηυ", "ου"}
ACCENTED_VOWEL = {"α": "ά", "ε": "έ", "η": "ή", "ι": "ί", "ο": "ό", "υ": "ύ", "ω": "ώ"}

PUNCT_MAP = {
    ";": "?",
    "\u037e": "?",
    "·": ".",
    "\u0387": ".",
    "•": ",",
    "’": "",
    "'": "",
    "ʼ": "",
    "᾽": "",
    "᾿": "",
}

_NO_HIATUS_COMMA_PREV = {
    "τό", "τά", "τέ", "τώ", "τού", "δέ", "χό", "χέ", "χά", "χού", "χώ",
    "διά", "παρά", "περί", "κατά", "μετά", "από", "υπό", "επί", "πρό", "ουδέ", "μεδέ",
}
_HIATUS_COLLISION_RE = re.compile(
    r"\b([α-ωάέήίόύώς]*[ίύ])\s+([αεηιουωάέήίόύώ][α-ωάέήίόύώς]*)\b"
    r"|\b([α-ωάέήίόύώς]*[άέήίόύώ])\s+([άέήίόύώ][α-ωάέήίόύώς]*)\b"
)
_TOKEN_RE = re.compile(r"([\u0370-\u03ff\u1f00-\u1fff]+)|([^\u0370-\u03ff\u1f00-\u1fff]+)")


@dataclass
class _GChar:
    base: str
    accent: bool
    rough: bool
    diaeresis: bool
    iota_sub: bool
    is_final_sigma: bool = False


def _parse_greek_word(word: str) -> list[_GChar]:
    nfd = unicodedata.normalize("NFD", word)
    out: list[_GChar] = []
    i = 0
    while i < len(nfd):
        ch = nfd[i]
        if unicodedata.combining(ch):
            i += 1
            continue
        lower = ch.lower()
        is_final_sigma = lower == "ς"
        base = "σ" if is_final_sigma else lower
        marks: set[str] = set()
        j = i + 1
        while j < len(nfd) and unicodedata.combining(nfd[j]):
            marks.add(nfd[j])
            j += 1
        if "α" <= base <= "ω":
            out.append(
                _GChar(
                    base=base,
                    accent=bool(marks & ACCENT_MARKS),
                    rough=ROUGH_BREATHING in marks,
                    diaeresis=DIAERESIS in marks,
                    iota_sub=IOTA_SUBSCRIPT in marks,
                    is_final_sigma=is_final_sigma,
                )
            )
        i = j
    return out


def word_to_v2(word: str) -> str:
    chars = _parse_greek_word(word)
    if not chars:
        return ""
    out: list[str] = []
    i = 0
    n = len(chars)
    while i < n:
        c = chars[i]
        if (
            i + 1 < n
            and c.base in VOWELS
            and chars[i + 1].base in VOWELS
            and not c.iota_sub
            and not chars[i + 1].diaeresis
            and (c.base + chars[i + 1].base) in DIPHTHONGS
        ):
            c2 = chars[i + 1]
            pair = c.base + c2.base
            accented = c.accent or c2.accent
            if c.rough or c2.rough:
                out.append("χ")
            if pair == "αι":
                out.append("άη" if accented else "αη")
            elif pair == "ει":
                out.append("έη" if accented else "εη")
            elif pair == "οι":
                out.append("όη" if accented else "οη")
            elif pair == "υι":
                out.append("ύη" if accented else "υη")
            elif pair == "αυ":
                out.append("άου" if accented else "αου")
            elif pair in ("ευ", "ηυ"):
                out.append("έου" if accented else "εου")
            elif pair == "ου":
                out.append("ού" if accented else "ου")
            i += 2
            continue

        if c.base in VOWELS:
            if c.rough:
                out.append("χ")
            if c.base == "η":
                out.append("έ" if c.accent else "ε")
            else:
                out.append(ACCENTED_VOWEL[c.base] if c.accent else c.base)
            i += 1
            continue

        if c.base == "γ" and i + 1 < n and chars[i + 1].base == "ν":
            out.append("γκ")
            if i + 2 == n - 1 and chars[i + 2].base in VOWELS and not chars[i + 2].accent:
                chars[i + 2].accent = True
        elif c.base == "ρ" and c.rough and i == 0:
            out.append("χρ")
        elif c.base == "σ" and (c.is_final_sigma or i == n - 1):
            out.append("ς")
        else:
            out.append(c.base)
        i += 1
    return "".join(out)


def insert_hiatus_commas(text: str) -> str:
    def _repl(m: re.Match) -> str:
        w1 = m.group(1) or m.group(3)
        w2 = m.group(2) or m.group(4)
        if w1 in _NO_HIATUS_COMMA_PREV:
            return m.group(0)
        return f"{w1}, {w2}"

    out = _HIATUS_COLLISION_RE.sub(_repl, text)
    return _HIATUS_COLLISION_RE.sub(_repl, out)


def greek_to_near_erasmian(text: str) -> str:
    text = re.sub(r"\d+", "", text)
    parts: list[str] = []
    for match in _TOKEN_RE.finditer(text):
        greek_word, other = match.groups()
        if greek_word:
            parts.append(word_to_v2(greek_word))
        elif other:
            parts.append("".join(PUNCT_MAP.get(ch, ch) for ch in other))
    result = "".join(parts)
    result = re.sub(r",,+", ",", result)
    result = re.sub(r"[ \t]+", " ", result)
    result = re.sub(r" +([,.;:?!])", r"\1", result)
    result = re.sub(r"\bέν\b", "έεν", result)
    # Prevent Piper from compressing unstressed /u/ in augmented ἤκου- forms into "eux-" (e.g. έκουσεν -> έκούσεν)
    result = result.replace("έκου", "έκού")
    result = insert_hiatus_commas(result)
    return result.strip()
