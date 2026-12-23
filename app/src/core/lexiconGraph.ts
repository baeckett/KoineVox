import type { LexiconEntry, LexiconFile, VerseRecord } from "./types";

export interface RelatedWordItem {
  lemma: string;
  gloss: string;
  strongs: string;
}

export interface WordRelations {
  cognates: RelatedWordItem[];
  synonyms: RelatedWordItem[];
  antonyms: RelatedWordItem[];
}

export interface BookOccurrence {
  slideIdx: number;
  ch: number;
  v: number;
}

export interface EtymologyPart {
  label: string;
  lemma?: string;
  gloss: string;
}

export interface WordEtymology {
  parts: EtymologyPart[];
}

export type EtymologySegment =
  | { type: "text"; text: string }
  | { type: "greek"; text: string }
  | { type: "link"; display: string; lemma: string; gloss: string; strongs: string };

const STOP_WORDS = new Set([
  "the", "and", "for", "with", "that", "this", "from", "into", "upon", "about",
  "have", "has", "had", "not", "but", "one", "all", "are", "was", "were", "been",
  "also", "out", "over", "under", "through", "before", "after", "make", "made",
  "thing", "person", "someone", "something", "very", "more", "most", "much",
]);

const GREEK_PREFIXES = [
  "ἀμφι", "ἀνα", "ἀντι", "ἀπο", "δια", "εἰσ", "ἐκ", "ἐξ", "ἐν", "ἐπι",
  "κατα", "μετα", "παρα", "περι", "προσ", "προ", "συν", "συμ", "ὑπερ", "ὑπο",
  "εὐ", "δυσ", "ἀν",
];

// Curated high-frequency Koine Greek antonym / contrast pairs
const ANTONYM_PAIRS: [string, string][] = [
  ["φῶς", "σκοτία"],
  ["φῶς", "σκότος"],
  ["ζωή", "θάνατος"],
  ["ζάω", "ἀποθνῄσκω"],
  ["ἀλήθεια", "ψεῦδος"],
  ["ἀληθής", "ψευδής"],
  ["ἀγάπη", "μῖσος"],
  ["ἀγαπάω", "μισέω"],
  ["ἀγαθός", "πονηρός"],
  ["ἀγαθός", "κακός"],
  ["καλός", "κακός"],
  ["πίστις", "ἀπιστία"],
  ["πιστός", "ἄπιστος"],
  ["δίκαιος", "ἄδικος"],
  ["δικαιοσύνη", "ἀδικία"],
  ["οὐρανός", "γῆ"],
  ["πνεῦμα", "σάρξ"],
  ["πνευματικός", "σαρκικός"],
  ["δοῦλος", "ἐλεύθερος"],
  ["πρῶτος", "ἔσχατος"],
  ["ἀρχή", "τέλος"],
  ["εἰρήνη", "πόλεμος"],
  ["χαρά", "λύπη"],
  ["χαίρω", "κλαίω"],
  ["σοφία", "μωρία"],
  ["σοφός", "μωρός"],
  ["εἰσέρχομαι", "ἐξέρχομαι"],
  ["ἀναβαίνω", "καταβαίνω"],
  ["δίδωμι", "λαμβάνω"],
  ["ἡμέρα", "νύξ"],
  ["πλούσιος", "πτωχός"],
  ["μέγας", "μικρός"],
  ["πολύς", "ὀλίγος"],
  ["ἄνω", "κάτω"],
  ["ἔσω", "ἔξω"],
  ["νῦν", "τότε"],
  ["πατήρ", "υἱός"],
  ["κύριος", "δοῦλος"],
  ["φίλος", "ἐχθρός"],
  ["εὐλογέω", "καταράομαι"],
  ["σῴζω", "ἀπόλλυμι"],
  ["λύω", "δέω"],
  ["ἀνοίγω", "κλείω"],
  ["ὑψόω", "ταπεινόω"],
  ["καθαρός", "ἀκάθαρτος"],
  ["ἅγιος", "κοινός"],
  ["νεκρός", "ζάω"],
];

function stripGreek(s: string): string {
  return s
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ς/g, "σ");
}

function greekStem(lemma: string): string {
  let bare = stripGreek(lemma);
  for (const pre of GREEK_PREFIXES) {
    const bp = stripGreek(pre);
    if (bare.startsWith(bp) && bare.length - bp.length >= 4) {
      bare = bare.slice(bp.length);
      break;
    }
  }
  return bare.slice(0, Math.min(5, bare.length));
}

function glossKeywords(entry: LexiconEntry): string[] {
  const words = `${entry.gloss}`
    .toLowerCase()
    .replace(/[^a-z\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 4 && !STOP_WORDS.has(w));
  return Array.from(new Set(words));
}

interface LexiconIndex {
  byStem: Map<string, string[]>;
  byKeyword: Map<string, string[]>;
  byBare: Map<string, string>;
  byStrongs: Map<string, string>;
  antonyms: Map<string, string[]>;
}

let cachedIndex: LexiconIndex | null = null;
const relationsCache = new Map<string, WordRelations>();
const etymologyCache = new Map<string, WordEtymology | null>();

// Prefix table: [bare_form, canonical_lemma_or_null, short_gloss]
// Ordered longest-first so e.g. "προσ" matches before "προ"
const ETYM_PREFIXES: [string, string | null, string][] = [
  ["αμφι", "ἀμφί", "around"],
  ["αμφ", "ἀμφί", "around"],
  ["αντι", "ἀντί", "against, instead of"],
  ["αντ", "ἀντί", "against, instead of"],
  ["ανθ", "ἀντί", "against, instead of"],
  ["υπερ", "ὑπέρ", "over, above, for"],
  ["προσ", "πρός", "toward, to"],
  ["παρα", "παρά", "beside, alongside"],
  ["παρ", "παρά", "beside, alongside"],
  ["περι", "περί", "around, about"],
  ["κατα", "κατά", "down, against, according to"],
  ["κατ", "κατά", "down, against"],
  ["καθ", "κατά", "down, against"],
  ["μετα", "μετά", "with, after, change"],
  ["μετ", "μετά", "with, after"],
  ["μεθ", "μετά", "with, after"],
  ["ανα", "ἀνά", "up, again"],
  ["απο", "ἀπό", "from, away"],
  ["απ", "ἀπό", "from, away"],
  ["αφ", "ἀπό", "from, away"],
  ["δια", "διά", "through, across"],
  ["δι", "διά", "through, across"],
  ["εισ", "εἰς", "into, in"],
  ["επι", "ἐπί", "upon, over, to"],
  ["επ", "ἐπί", "upon, over"],
  ["εφ", "ἐπί", "upon, over"],
  ["προ", "πρό", "before, forth"],
  ["συν", "σύν", "with, together"],
  ["συμ", "σύν", "with, together"],
  ["συγ", "σύν", "with, together"],
  ["συλ", "σύν", "with, together"],
  ["συρ", "σύν", "with, together"],
  ["υπο", "ὑπό", "under, beneath"],
  ["υπ", "ὑπό", "under, beneath"],
  ["υφ", "ὑπό", "under, beneath"],
  ["εκ", "ἐκ", "out of, from"],
  ["εξ", "ἐκ", "out of, from"],
  ["εν", "ἐν", "in, within"],
  ["εμ", "ἐν", "in, within"],
  ["εγ", "ἐν", "in, within"],
  ["ελ", "ἐν", "in, within"],
  ["ευ", null, "well, good"],
  ["δυσ", null, "ill, hard, bad"],
  ["φιλο", "φίλος", "loving, friend"],
  ["φιλ", "φίλος", "loving, friend"],
  ["ψευδο", "ψεῦδος", "false"],
  ["θεο", "θεός", "God"],
  ["παντο", "πᾶς", "all"],
  ["πολυ", "πολύς", "many, much"],
  ["κακο", "κακός", "evil, bad"],
  ["αγαθο", "ἀγαθός", "good"],
  ["αν", null, "not, without (alpha privative)"],
  ["α", null, "not, without (alpha privative)"],
];

function normStrongs(code: string): string {
  const m = /^G0*(\d+)/i.exec((code || "").trim());
  return m ? `G${parseInt(m[1], 10)}` : "";
}

function getIndex(lexicon: LexiconFile): LexiconIndex {
  if (cachedIndex) return cachedIndex;
  const byStem = new Map<string, string[]>();
  const byKeyword = new Map<string, string[]>();
  const byBare = new Map<string, string>();
  const byStrongs = new Map<string, string>();
  const antonyms = new Map<string, string[]>();

  for (const [lemma, entry] of Object.entries(lexicon.entries)) {
    const bare = stripGreek(lemma);
    const prev = byBare.get(bare);
    if (!prev || (entry.ntCount ?? 0) > (lexicon.entries[prev]?.ntCount ?? 0)) {
      byBare.set(bare, lemma);
    }
    const g = normStrongs(entry.strongs);
    if (g && !byStrongs.has(g)) {
      byStrongs.set(g, lemma);
    }
    const stem = greekStem(lemma);
    if (stem.length >= 4) {
      const arr = byStem.get(stem) ?? [];
      arr.push(lemma);
      byStem.set(stem, arr);
    }
    for (const kw of glossKeywords(entry)) {
      const arr = byKeyword.get(kw) ?? [];
      arr.push(lemma);
      byKeyword.set(kw, arr);
    }
  }

  for (const [a, b] of ANTONYM_PAIRS) {
    if (lexicon.entries[a] && lexicon.entries[b]) {
      const la = antonyms.get(a) ?? [];
      if (!la.includes(b)) la.push(b);
      antonyms.set(a, la);

      const lb = antonyms.get(b) ?? [];
      if (!lb.includes(a)) lb.push(a);
      antonyms.set(b, lb);
    }
  }

  cachedIndex = { byStem, byKeyword, byBare, byStrongs, antonyms };
  return cachedIndex;
}

/**
 * Parse Strong's derivation text such as "from G3844 (παρά) and G2983 (λαμβάνω)"
 * into inline text and hover/click-navigable Greek word links.
 */
export function parseEtymologySegments(
  etymText: string | undefined,
  lexicon: LexiconFile
): EtymologySegment[] | null {
  if (!etymText || !etymText.trim()) return null;
  const idx = getIndex(lexicon);
  const re = /G0*(\d+)\s*\(([^)]+)\)/g;
  const segments: EtymologySegment[] = [];
  let last = 0;
  let match: RegExpExecArray | null;

  const pushTextWithGreek = (chunk: string) => {
    const grcRe = /([\u0370-\u03FF\u1F00-\u1FFF]+)/g;
    let p = 0;
    let gm: RegExpExecArray | null;
    while ((gm = grcRe.exec(chunk)) !== null) {
      if (gm.index > p) segments.push({ type: "text", text: chunk.slice(p, gm.index) });
      const word = gm[1];
      const found = idx.byBare.get(stripGreek(word));
      if (found && lexicon.entries[found]) {
        const shortGloss = lexicon.entries[found].gloss.split(/[;,]/)[0].trim();
        segments.push({
          type: "link",
          display: word,
          lemma: found,
          gloss: shortGloss,
          strongs: lexicon.entries[found].strongs || "",
        });
      } else {
        segments.push({ type: "greek", text: word });
      }
      p = grcRe.lastIndex;
    }
    if (p < chunk.length) segments.push({ type: "text", text: chunk.slice(p) });
  };

  while ((match = re.exec(etymText)) !== null) {
    if (match.index > last) {
      pushTextWithGreek(etymText.slice(last, match.index));
    }
    const gKey = `G${parseInt(match[1], 10)}`;
    const displayWord = match[2].trim();
    const targetLemma =
      idx.byStrongs.get(gKey) ?? idx.byBare.get(stripGreek(displayWord)) ?? "";

    if (targetLemma && lexicon.entries[targetLemma]) {
      const shortGloss = lexicon.entries[targetLemma].gloss.split(/[;,]/)[0].trim();
      segments.push({
        type: "link",
        display: displayWord,
        lemma: targetLemma,
        gloss: shortGloss,
        strongs: gKey,
      });
    } else {
      segments.push({ type: "greek", text: displayWord });
    }
    last = re.lastIndex;
  }

  if (last < etymText.length) {
    pushTextWithGreek(etymText.slice(last));
  }
  return segments.length ? segments : null;
}

export function getWordEtymology(lemma: string, lexicon: LexiconFile): WordEtymology | null {
  if (etymologyCache.has(lemma)) return etymologyCache.get(lemma) ?? null;
  if (!lemma || !lexicon.entries[lemma]) return null;

  const idx = getIndex(lexicon);
  const bare = stripGreek(lemma);
  if (bare.length < 5) {
    etymologyCache.set(lemma, null);
    return null;
  }

  const makePrefixPart = (pLemma: string | null, pBare: string, pGloss: string): EtymologyPart => {
    if (pLemma && lexicon.entries[pLemma]) {
      const shortG = lexicon.entries[pLemma].gloss.split(/[;,]/)[0].trim();
      return { label: pLemma, lemma: pLemma, gloss: shortG || pGloss };
    }
    return { label: `${pBare}-`, gloss: pGloss };
  };

  const makeRootPart = (rootLemma: string): EtymologyPart => {
    const e = lexicon.entries[rootLemma];
    const shortG = (e?.gloss ?? "").split(/[;,]/)[0].trim();
    return { label: rootLemma, lemma: rootLemma, gloss: shortG };
  };

  // Helper: look up a remainder directly (or with Greek ρ-doubling undone: περιρρέω -> ρέω)
  const findBase = (rem: string): string | null => {
    if (rem.length < 3) return null;
    const direct = idx.byBare.get(rem);
    if (direct && direct !== lemma) return direct;
    if (rem.startsWith("ρρ") && rem.length >= 4) {
      const singleR = idx.byBare.get(rem.slice(1));
      if (singleR && singleR !== lemma) return singleR;
    }
    return null;
  };

  // 1. Try single prefix + exact lexicon root (e.g. παραλαμβάνω -> παρά + λαμβάνω)
  for (const [pBare, pLemma, pGloss] of ETYM_PREFIXES) {
    if (!bare.startsWith(pBare)) continue;
    const rem = bare.slice(pBare.length);
    // Avoid false alpha-privative splits on short words
    if ((pBare === "α" || pBare === "αν") && rem.length < 4) continue;
    const base = findBase(rem);
    if (base) {
      const res: WordEtymology = {
        parts: [makePrefixPart(pLemma, pBare, pGloss), makeRootPart(base)],
      };
      etymologyCache.set(lemma, res);
      return res;
    }
  }

  // 2. Try double compound: prefix1 + prefix2 + exact lexicon root (e.g. συμπαραλαμβάνω -> σύν + παρά + λαμβάνω)
  for (const [p1Bare, p1Lemma, p1Gloss] of ETYM_PREFIXES) {
    if (p1Bare.length < 2 || !bare.startsWith(p1Bare)) continue;
    const rem1 = bare.slice(p1Bare.length);
    if (rem1.length < 5) continue;
    for (const [p2Bare, p2Lemma, p2Gloss] of ETYM_PREFIXES) {
      if (p2Bare.length < 2 || !rem1.startsWith(p2Bare)) continue;
      const rem2 = rem1.slice(p2Bare.length);
      const base = findBase(rem2);
      if (base) {
        const res: WordEtymology = {
          parts: [
            makePrefixPart(p1Lemma, p1Bare, p1Gloss),
            makePrefixPart(p2Lemma, p2Bare, p2Gloss),
            makeRootPart(base),
          ],
        };
        etymologyCache.set(lemma, res);
        return res;
      }
    }
  }

  etymologyCache.set(lemma, null);
  return null;
}

export function getWordRelations(lemma: string, lexicon: LexiconFile): WordRelations {
  const cached = relationsCache.get(lemma);
  if (cached) return cached;

  const entry = lexicon.entries[lemma];
  if (!entry) return { cognates: [], synonyms: [], antonyms: [] };

  const idx = getIndex(lexicon);
  const toItem = (lem: string): RelatedWordItem => {
    const e = lexicon.entries[lem];
    return { lemma: lem, gloss: e?.gloss ?? "", strongs: e?.strongs ?? "" };
  };

  // 1. Antonyms
  const antLemmas = (idx.antonyms.get(lemma) ?? []).slice(0, 4);
  const used = new Set<string>([lemma, ...antLemmas]);

  // 2. Cognates (same Greek root/stem, sorted by NT frequency)
  const stem = greekStem(lemma);
  const cogCandidates = (idx.byStem.get(stem) ?? [])
    .filter((l) => !used.has(l))
    .sort((a, b) => (lexicon.entries[b]?.ntCount ?? 0) - (lexicon.entries[a]?.ntCount ?? 0))
    .slice(0, 5);
  cogCandidates.forEach((l) => used.add(l));

  // 3. Semantic neighbors / synonyms (shared English gloss keywords)
  const kwScore = new Map<string, number>();
  for (const kw of glossKeywords(entry)) {
    const list = idx.byKeyword.get(kw);
    if (!list || list.length > 80) continue; // skip overly broad words
    for (const cand of list) {
      if (used.has(cand)) continue;
      kwScore.set(cand, (kwScore.get(cand) ?? 0) + 1);
    }
  }
  const synCandidates = Array.from(kwScore.entries())
    .sort((a, b) => {
      if (b[1] !== a[1]) return b[1] - a[1];
      return (lexicon.entries[b[0]]?.ntCount ?? 0) - (lexicon.entries[a[0]]?.ntCount ?? 0);
    })
    .slice(0, 5)
    .map(([l]) => l);

  const result: WordRelations = {
    cognates: cogCandidates.map(toItem),
    synonyms: synCandidates.map(toItem),
    antonyms: antLemmas.map(toItem),
  };
  relationsCache.set(lemma, result);
  return result;
}

export function findBookOccurrences(
  lemma: string,
  verses: VerseRecord[],
  currentSlideIdx: number,
  limit = 8
): BookOccurrence[] {
  if (!lemma) return [];
  const out: BookOccurrence[] = [];
  for (let i = 0; i < verses.length; i++) {
    if (i === currentSlideIdx) continue;
    if (verses[i].tokens.some((t) => t[1] === lemma)) {
      out.push({ slideIdx: i, ch: verses[i].ch, v: verses[i].v });
      if (out.length >= limit) break;
    }
  }
  return out;
}

export function explainMorphGrammar(morphCode: string): string | null {
  if (!morphCode) return null;
  const [rawPos = "", rawParse = "--------"] = morphCode.split(":");
  const p = rawParse.padEnd(8, "-");
  const [, tense, , mood, gcase] = p.split("");

  const notes: string[] = [];
  if (rawPos === "V-") {
    if (tense === "A") notes.push("Aorist: views the action as a complete whole (default narrative tense).");
    else if (tense === "P") notes.push("Present: portrays ongoing, continuous, or habitual action.");
    else if (tense === "I") notes.push("Imperfect: ongoing or repeated action in past time.");
    else if (tense === "X") notes.push("Perfect: completed action with enduring present results.");
    else if (tense === "F") notes.push("Future: action anticipated in time to come.");

    if (mood === "S") notes.push("Subjunctive: expresses purpose, possibility, or exhortation.");
    else if (mood === "P") notes.push("Participle: verbal adjective modifying a noun or main verb.");
    else if (mood === "D") notes.push("Imperative: direct command or entreaty.");
    else if (mood === "N") notes.push("Infinitive: verbal noun ('to ...').");
  } else {
    if (gcase === "N") notes.push("Nominative: grammatical subject or predicate noun.");
    else if (gcase === "G") notes.push("Genitive: possession, source, description ('of ...').");
    else if (gcase === "D") notes.push("Dative: indirect object, means, or location ('to/for/with ...').");
    else if (gcase === "A") notes.push("Accusative: direct object or extent/direction.");
    else if (gcase === "V") notes.push("Vocative: direct address.");
  }

  return notes.length ? notes.join(" ") : null;
}
