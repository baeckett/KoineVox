/** Decodes MorphGNT POS + 8-char parsing codes into human-readable English grammar labels. */

const POS_MAP: Record<string, string> = {
  "A-": "Adjective",
  "C-": "Conjunction",
  "D-": "Adverb",
  "I-": "Interjection",
  "N-": "Noun",
  "P-": "Preposition",
  RA: "Article",
  RD: "Demonstrative Pronoun",
  RI: "Interrogative / Indefinite",
  RP: "Personal Pronoun",
  RR: "Relative Pronoun",
  "V-": "Verb",
  "X-": "Particle",
};

const PERSON: Record<string, string> = { "1": "1st", "2": "2nd", "3": "3rd" };
const TENSE: Record<string, string> = {
  P: "Present",
  I: "Imperfect",
  F: "Future",
  A: "Aorist",
  X: "Perfect",
  Y: "Pluperfect",
};
const VOICE: Record<string, string> = {
  A: "Active",
  M: "Middle",
  P: "Passive",
  D: "Middle/Passive",
};
const MOOD: Record<string, string> = {
  I: "Indicative",
  D: "Imperative",
  S: "Subjunctive",
  O: "Optative",
  N: "Infinitive",
  P: "Participle",
};
const CASE: Record<string, string> = {
  N: "Nominative",
  G: "Genitive",
  D: "Dative",
  A: "Accusative",
  V: "Vocative",
};
const NUMBER: Record<string, string> = { S: "Singular", P: "Plural" };
const GENDER: Record<string, string> = { M: "Masculine", F: "Feminine", N: "Neuter" };
const DEGREE: Record<string, string> = { C: "Comparative", S: "Superlative" };

export interface DecodedMorph {
  pos: string;
  summary: string;
  compactTag: string;
}

export function decodeMorph(morphCode: string): DecodedMorph {
  const [rawPos = "", rawParse = "--------"] = morphCode.split(":");
  const pos = POS_MAP[rawPos] ?? "Word";
  const p = rawParse.padEnd(8, "-");

  const [person, tense, voice, mood, gcase, num, gender, degree] = p.split("");
  const parts: string[] = [];

  if (tense !== "-" && TENSE[tense]) parts.push(TENSE[tense]);
  if (voice !== "-" && VOICE[voice]) parts.push(VOICE[voice]);
  if (mood !== "-" && MOOD[mood]) parts.push(MOOD[mood]);

  const nominal: string[] = [];
  if (gcase !== "-" && CASE[gcase]) nominal.push(CASE[gcase]);
  if (person !== "-" && PERSON[person]) nominal.push(PERSON[person]);
  if (num !== "-" && NUMBER[num]) nominal.push(NUMBER[num]);
  if (gender !== "-" && GENDER[gender]) nominal.push(GENDER[gender]);
  if (degree !== "-" && DEGREE[degree]) nominal.push(DEGREE[degree]);

  const detail = [parts.join(" "), nominal.join(" ")].filter(Boolean).join(" · ");
  const summary = detail ? `${pos} · ${detail}` : pos;

  const compactBits = p.replace(/-/g, "");
  const compactTag = compactBits ? `${rawPos.replace("-", "")}-${compactBits}` : rawPos.replace("-", "");

  return { pos, summary, compactTag };
}
