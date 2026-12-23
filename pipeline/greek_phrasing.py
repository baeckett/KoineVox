"""Syntactic clause-and-parallelism phrasing for Ancient Greek recitation.

Inserts natural commas at true Greek phrase and clause boundaries without
splitting tight syntactic units (article+noun, preposition+object, negation+verb):
- Parallel / contrastive conjunctions: οὐδὲ, μηδὲ, ἀλλὰ/ἀλλ’, ἤ
- Clause-joining καί (when preceded by a clause of >= 2 words, not pairing two single nouns)
- Subordinate, conditional & relative starters: εἰ, ἐὰν, ἵνα, ὅτι, ὅτε, ὅπου, καθὼς, ὥστε, ὃς/ὃν/οὗ/ᾗ/οἵ
- Speech participles: λέγων, λέγοντες, ἀποκριθεὶς
- Prepositional phrases & pivot verbs in longer clauses
"""

from __future__ import annotations

import re
import unicodedata

PREPOSITIONS = {
    "εν", "εισ", "εσ", "προσ", "εκ", "εξ", "απο", "απ", "αφ",
    "δια", "δι", "χωρισ", "παρα", "παρ", "περι", "υπο", "υπ",
    "υπερ", "μετα", "μετ", "μεθ", "κατα", "κατ", "καθ", "επι", "επ", "εφ",
    "συν", "προ",
}

ARTICLES = {
    "ο", "η", "το", "τον", "την", "του", "τησ", "τω", "τη",
    "οι", "αι", "τα", "τουσ", "τασ", "των", "τοισ", "ταισ",
}

NEGATIONS = {"ου", "ουκ", "ουχ", "μη", "ουδε", "μηδε"}

PARALLEL_CONJ = {"ουδε", "μηδε", "αλλα", "αλλ"}

SUBORDINATORS = {
    "ει", "εαν", "ινα", "οτι", "οτε", "οπου", "καθωσ", "ωστε",
    "οσ", "ον", "ου", "οι", "αι", "ων", "οις", "ω", "ο", "η",
}

SPEECH_PARTICIPLES = {"λεγων", "λεγοντεσ", "λεγουσα", "αποκριθεισ", "αποκριθεντεσ"}

PIVOT_VERBS = {"ην", "εστιν", "εστι", "εγενετο", "ηλθεν"}


def _strip_accents(word: str) -> str:
    nfd = unicodedata.normalize("NFD", word)
    plain = "".join(ch for ch in nfd if not unicodedata.combining(ch)).lower()
    plain = re.sub(r"[^\u0370-\u03ff]", "", plain)
    return plain.replace("ς", "σ")


def _has_rough_or_accent(word: str) -> bool:
    nfd = unicodedata.normalize("NFD", word)
    return any(ch in ("\u0301", "\u0300", "\u0342") for ch in nfd)


def phrase_greek_commas(text: str) -> str:
    """Insert syntactic commas into polytonic Greek text for natural study recitation."""
    if "--" in text or "|" in text:
        text = re.sub(r"\s*(?:--|\|)\s*", ", ", text)
        return re.sub(r"([,.·\u0387;?!])\s*,+", r"\1", text).strip()

    clause_re = re.compile(r"([^,.;·\u0387?\n]+)([,.;·\u0387?\n]*)")
    out_parts: list[str] = []

    for m in clause_re.finditer(text):
        clause, punct = m.groups()
        words = clause.strip().split()
        if len(words) < 4:
            out_parts.append(clause.strip() + punct)
            continue

        marked: list[str] = []
        chunk_len = 0
        total = len(words)

        for idx, w in enumerate(words):
            plain = _strip_accents(w)
            prev_plain = _strip_accents(words[idx - 1]) if idx > 0 else ""
            next_plain = _strip_accents(words[idx + 1]) if idx + 1 < total else ""
            remaining = total - idx

            should_break = False
            if idx > 0 and chunk_len >= 2 and remaining >= 2:
                glued_to_prev = (
                    prev_plain in ARTICLES
                    or prev_plain in PREPOSITIONS
                    or prev_plain in NEGATIONS
                    or prev_plain in {"και", "αλλα", "αλλ", "ει", "εαν", "ινα", "οτι"}
                )
                if not glued_to_prev:
                    # 1. Parallel / contrastive items (οὐδὲ Ἠλίας, οὐδὲ ὁ προφήτης, ἀλλὰ...)
                    if plain in PARALLEL_CONJ:
                        should_break = True
                    # 2. Clause-joining καί (avoid splitting short noun pairs like "ἱερεῖς καὶ Λευίτας")
                    elif plain == "και" and chunk_len >= 3 and remaining >= 3:
                        should_break = True
                    # 3. Subordinate / conditional / relative clause starters (εἰ, ἵνα, ὅτι, ὃν, etc.)
                    elif plain in SUBORDINATORS and plain not in ARTICLES:
                        should_break = True
                    # Distinguish relative pronouns (ὃν, οὗ, ὃς, ὃ, ἣ) from articles (which have no accent)
                    elif plain in {"ον", "ου", "οσ", "ο", "η"} and _has_rough_or_accent(w) and chunk_len >= 2:
                        should_break = True
                    # 4. Speech participles (e.g., "ὁ Ἰωάννης, λέγων·")
                    elif plain in SPEECH_PARTICIPLES and chunk_len >= 2:
                        should_break = True
                    # 5. Prepositional phrases in longer clauses (e.g., "Ἐγὼ βαπτίζω, ἐν ὕδατι")
                    elif plain in PREPOSITIONS and chunk_len >= 2 and remaining >= 2:
                        # Avoid breaking right before a tiny 2-word prep phrase at the start of a huge clause
                        if total >= 4:
                            should_break = True
                    # 6. Pivot verb in a long clause (>= 3 words before it)
                    elif plain in PIVOT_VERBS and chunk_len >= 3 and remaining >= 2:
                        should_break = True
                    # 7. Safety breath if a clause runs >= 6 words uninterrupted
                    elif chunk_len >= 6 and len(plain) >= 3 and next_plain not in ARTICLES:
                        should_break = True

            if should_break:
                marked[-1] = marked[-1] + ","
                chunk_len = 0
            marked.append(w)
            chunk_len += 1

        out_parts.append(" ".join(marked) + punct)

    res = " ".join(p.strip() for p in out_parts if p.strip())
    res = re.sub(r"([,.·\u0387;?!])\s*,+", r"\1", res)
    res = re.sub(r"\s+", " ", res).strip()
    return res


if __name__ == "__main__":
    tests = [
        "καὶ ἠρώτησαν αὐτὸν καὶ εἶπαν αὐτῷ· Τί οὖν βαπτίζεις εἰ σὺ οὐκ εἶ ὁ χριστὸς οὐδὲ Ἠλίας οὐδὲ ὁ προφήτης;",
        "ἀπεκρίθη αὐτοῖς ὁ Ἰωάννης λέγων· Ἐγὼ βαπτίζω ἐν ὕδατι· μέσος ὑμῶν ἕστηκεν ὃν ὑμεῖς οὐκ οἴδατε,",
        "ὁ ὀπίσω μου ἐρχόμενος, οὗ οὐκ εἰμὶ ἄξιος ἵνα λύσω αὐτοῦ τὸν ἱμάντα τοῦ ὑποδήματος.",
        "Ἐν ἀρχῇ ἦν ὁ λόγος, καὶ ὁ λόγος ἦν πρὸς τὸν θεόν, καὶ θεὸς ἦν ὁ λόγος.",
    ]
    for t in tests:
        print("IN :", t)
        print("OUT:", phrase_greek_commas(t))
        print()
