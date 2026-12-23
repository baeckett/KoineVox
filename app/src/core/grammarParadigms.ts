import { buildVerbTableForLemma, declineNominal } from "./greekInflector";
import { decodeMorph } from "./morphDecoder";

export type GrammarLensRole =
  | "nom"
  | "gen"
  | "dat"
  | "acc"
  | "verb"
  | "participle"
  | null;

export type ParadigmId =
  | "article"
  | "noun-12"
  | "noun-3"
  | "pronoun"
  | "pronoun-autos"
  | "pronoun-houtos"
  | "pronoun-ekeinos"
  | "pronoun-heautou"
  | "verb-overview"
  | "verb-eimi"
  | "verb-pres-ind"
  | "verb-impf-ind"
  | "verb-fut-ind"
  | "verb-aor-ind"
  | "verb-perf-ind"
  | "verb-plup-opt"
  | "verb-subj"
  | "verb-imp"
  | "verb-inf"
  | "verb-part"
  | "verb-part-decl"
  | "verb-part-aor-act"
  | "verb-part-aor-pass"
  | "verb-part-perf-act";

export interface ParadigmCell {
  text: string;
  linkId?: ParadigmId;
  linkTip?: string;
}

export interface ParadigmTableSpec {
  id: ParadigmId;
  title: string;
  subtitle: string;
  columns: string[];
  rows: { label: string; cells: (string | ParadigmCell)[] }[];
  highlightRow?: number;
  highlightCol?: number;
  note?: string;
  relatedLinks?: { id: ParadigmId; label: string }[];
}

/** Parse MorphGNT colon-delimited code ("V-:3IAI----", "N-:----NSM-", "RA:----GSF-"). */
export function splitMorph(morph: string): {
  rawPos: string;
  person: string;
  tense: string;
  voice: string;
  mood: string;
  gcase: string;
  num: string;
  gender: string;
  degree: string;
} {
  const [rawPos = "", rawParse = "--------"] = morph.split(":");
  const p = rawParse.padEnd(8, "-");
  return {
    rawPos,
    person: p[0],
    tense: p[1],
    voice: p[2],
    mood: p[3],
    gcase: p[4],
    num: p[5],
    gender: p[6],
    degree: p[7],
  };
}

/** Classify a MorphGNT token into a Grammar Lens role for color-coding on the live verse. */
export function getGrammarLensRole(morph: string): GrammarLensRole {
  if (!morph) return null;
  const { rawPos, mood, gcase } = splitMorph(morph);

  if (rawPos === "V-") {
    if (mood === "P" || mood === "N") return "participle";
    return "verb";
  }

  if (gcase === "N") return "nom";
  if (gcase === "G") return "gen";
  if (gcase === "D") return "dat";
  if (gcase === "A") return "acc";
  return null;
}

/** Static library of linked Koine Greek paradigm tables, automatically inflecting the actual lemma when provided. */
export function getParadigmById(
  id: ParadigmId,
  subtitle = "",
  highlightRow?: number,
  highlightCol?: number,
  lemma?: string,
  pos?: string
): ParadigmTableSpec {
  // If a real verb lemma is provided and a verb table is requested, conjugate the actual verb!
  if (
    lemma &&
    id.startsWith("verb-") &&
    id !== "verb-eimi" &&
    !id.startsWith("verb-part-")
  ) {
    const liveVerb = buildVerbTableForLemma(lemma, id, subtitle, highlightRow, highlightCol);
    if (liveVerb) return liveVerb;
  }
  // If a real noun/adj/pronoun lemma is provided and noun-12/noun-3 is requested, decline the actual word!
  if (lemma && (id === "noun-12" || id === "noun-3") && !["ὁ"].includes(lemma)) {
    const liveNom = declineNominal(lemma, pos || "noun", subtitle, highlightRow, highlightCol);
    if (liveNom && (id === "noun-12" || liveNom.id === id)) return liveNom;
  }

  switch (id) {
    case "article":
      return {
        id,
        title: "Definite Article (ὁ, ἡ, τό)",
        subtitle: subtitle || "1 lemma · 24 inflected forms (Case × Number × Gender)",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["ὁ", "ἡ", "τό", "οἱ", "αἱ", "τά"] },
          { label: "Gen", cells: ["τοῦ", "τῆς", "τοῦ", "τῶν", "τῶν", "τῶν"] },
          { label: "Dat", cells: ["τῷ", "τῇ", "τῷ", "τοῖς", "ταῖς", "τοῖς"] },
          { label: "Acc", cells: ["τόν", "τήν", "τό", "τούς", "τάς", "τά"] },
        ],
        highlightRow,
        highlightCol,
        note: "The article agrees with its noun in case, number, and gender.",
        relatedLinks: [
          { id: "noun-12", label: "1st & 2nd Declension →" },
          { id: "noun-3", label: "3rd Declension →" },
        ],
      };

    case "noun-12":
      return {
        id,
        title: "Noun & Adjective Declension (1st & 2nd Decl.)",
        subtitle: subtitle || "Endings by Case, Number & Gender (e.g. λόγος, ἀρχή, ἔργον)",
        columns: ["1st F.Sg", "2nd M.Sg", "2nd N.Sg", "1st F.Pl", "2nd M.Pl", "2nd N.Pl"],
        rows: [
          { label: "Nom", cells: ["-η / -α", "-ος", "-ον", "-αι", "-οι", "-α"] },
          { label: "Gen", cells: ["-ης / -ας", "-ου", "-ου", "-ων", "-ων", "-ων"] },
          { label: "Dat", cells: ["-ῃ / -ᾳ", "-ῳ", "-ῳ", "-αις", "-οις", "-οις"] },
          { label: "Acc", cells: ["-ην / -αν", "-ον", "-ον", "-ας", "-ους", "-α"] },
          { label: "Voc", cells: ["-η / -α", "-ε", "-ον", "-αι", "-οι", "-α"] },
        ],
        highlightRow,
        highlightCol,
        note: "Adjectives like ἀγαθός, -ή, -όν use all three gender columns above.",
        relatedLinks: [
          { id: "noun-3", label: "3rd Declension →" },
          { id: "article", label: "Article ὁ, ἡ, τό →" },
        ],
      };

    case "noun-3":
      return {
        id,
        title: "3rd Declension Noun Endings (Consonant Stems)",
        subtitle: subtitle || "e.g. σάρξ, πνεῦμα, πατήρ, βασιλεύς, πίστις",
        columns: ["M/F Sg", "Neut Sg", "M/F Pl", "Neut Pl"],
        rows: [
          { label: "Nom", cells: ["-ς / —", "—", "-ες", "-α"] },
          { label: "Gen", cells: ["-ος", "-ος", "-ων", "-ων"] },
          { label: "Dat", cells: ["-ι", "-ι", "-σι(ν)", "-σι(ν)"] },
          { label: "Acc", cells: ["-α / -ν", "—", "-ας", "-α"] },
        ],
        highlightRow,
        highlightCol,
        note: "Always check the genitive singular (-ος) to find the true stem.",
        relatedLinks: [
          { id: "noun-12", label: "1st & 2nd Declension →" },
          { id: "article", label: "Article ὁ, ἡ, τό →" },
        ],
      };

    case "pronoun":
      return {
        id,
        title: "Personal Pronouns — 1st & 2nd Person (ἐγώ, σύ)",
        subtitle: subtitle || "1st & 2nd person have one form for all genders; click 3rd Person below for Masc., Fem. & Neut.",
        columns: ["1st Sg (I)", "1st Pl (we)", "2nd Sg (you)", "2nd Pl (you all)"],
        rows: [
          { label: "Nom", cells: ["ἐγώ", "ἡμεῖς", "σύ", "ὑμεῖς"] },
          { label: "Gen", cells: ["μου / ἐμοῦ", "ἡμῶν", "σου / σοῦ", "ὑμῶν"] },
          { label: "Dat", cells: ["μοι / ἐμοί", "ἡμῖν", "σοι / σοί", "ὑμῖν"] },
          { label: "Acc", cells: ["με / ἐμέ", "ἡμᾶς", "σε / σέ", "ὑμᾶς"] },
        ],
        highlightRow,
        highlightCol,
        note: "3rd person personal pronoun (αὐτός, αὐτή, αὐτό) inflects across Masculine, Feminine & Neuter in Singular & Plural.",
        relatedLinks: [
          { id: "pronoun-autos", label: "3rd Person αὐτός / αὐτή / αὐτό (M/F/N) →" },
          { id: "pronoun-houtos", label: "οὗτος (this) →" },
          { id: "pronoun-ekeinos", label: "ἐκεῖνος (that) →" },
          { id: "pronoun-heautou", label: "ἑαυτοῦ (reflexive) →" },
        ],
      };

    case "pronoun-autos":
      return {
        id,
        title: "3rd-Person Personal Pronoun: αὐτός, αὐτή, αὐτό",
        subtitle: subtitle || "Complete Masculine, Feminine & Neuter × Singular & Plural",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["αὐτός", "αὐτή", "αὐτό", "αὐτοί", "αὐταί", "αὐτά"] },
          { label: "Gen", cells: ["αὐτοῦ", "αὐτῆς", "αὐτοῦ", "αὐτῶν", "αὐτῶν", "αὐτῶν"] },
          { label: "Dat", cells: ["αὐτῷ", "αὐτῇ", "αὐτῷ", "αὐτοῖς", "αὐταῖς", "αὐτοῖς"] },
          { label: "Acc", cells: ["αὐτόν", "αὐτήν", "αὐτό", "αὐτούς", "αὐτάς", "αὐτά"] },
        ],
        highlightRow,
        highlightCol,
        note: "Also used as an intensive (“himself/herself/itself”) and with the article as “the same”.",
        relatedLinks: [
          { id: "pronoun", label: "1st & 2nd Person (ἐγώ, σύ) →" },
          { id: "pronoun-houtos", label: "οὗτος (this) →" },
          { id: "pronoun-ekeinos", label: "ἐκεῖνος (that) →" },
        ],
      };

    case "pronoun-houtos":
      return {
        id,
        title: "Demonstrative Pronoun: οὗτος, αὕτη, τοῦτο (“this, these”)",
        subtitle: subtitle || "Complete Masculine, Feminine & Neuter × Singular & Plural",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["οὗτος", "αὕτη", "τοῦτο", "οὗτοι", "αὗται", "ταῦτα"] },
          { label: "Gen", cells: ["τούτου", "ταύτης", "τούτου", "τούτων", "τούτων", "τούτων"] },
          { label: "Dat", cells: ["τούτῳ", "ταύτῃ", "τούτῳ", "τούτοις", "ταύταις", "τούτοις"] },
          { label: "Acc", cells: ["τοῦτον", "ταύτην", "τοῦτο", "τούτους", "ταύτας", "ταῦτα"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "pronoun-ekeinos", label: "ἐκεῖνος (that) →" },
          { id: "pronoun-autos", label: "αὐτός (he/she/it) →" },
        ],
      };

    case "pronoun-ekeinos":
      return {
        id,
        title: "Demonstrative Pronoun: ἐκεῖνος, ἐκείνη, ἐκεῖνο (“that, those”)",
        subtitle: subtitle || "Complete Masculine, Feminine & Neuter × Singular & Plural",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["ἐκεῖνος", "ἐκείνη", "ἐκεῖνο", "ἐκεῖνοι", "ἐκεῖναι", "ἐκεῖνα"] },
          { label: "Gen", cells: ["ἐκείνου", "ἐκείνης", "ἐκείνου", "ἐκείνων", "ἐκείνων", "ἐκείνων"] },
          { label: "Dat", cells: ["ἐκείνῳ", "ἐκείνῃ", "ἐκείνῳ", "ἐκείνοις", "ἐκείναις", "ἐκείνοις"] },
          { label: "Acc", cells: ["ἐκεῖνον", "ἐκείνην", "ἐκεῖνο", "ἐκείνους", "ἐκείνας", "ἐκεῖνα"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "pronoun-houtos", label: "οὗτος (this) →" },
          { id: "pronoun-autos", label: "αὐτός (he/she/it) →" },
        ],
      };

    case "pronoun-heautou":
      return {
        id,
        title: "Reflexive Pronoun: ἑαυτοῦ, -ῆς, -οῦ (“himself, herself, itself”)",
        subtitle: subtitle || "Complete Masculine, Feminine & Neuter × Singular & Plural",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Gen", cells: ["ἑαυτοῦ", "ἑαυτῆς", "ἑαυτοῦ", "ἑαυτῶν", "ἑαυτῶν", "ἑαυτῶν"] },
          { label: "Dat", cells: ["ἑαυτῷ", "ἑαυτῇ", "ἑαυτῷ", "ἑαυτοῖς", "ἑαυταῖς", "ἑαυτοῖς"] },
          { label: "Acc", cells: ["ἑαυτόν", "ἑαυτήν", "ἑαυτό", "ἑαυτούς", "ἑαυτάς", "ἑαυτά"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "pronoun-autos", label: "αὐτός (he/she/it) →" }],
      };

    case "verb-part-decl":
      return {
        id,
        title: "Present Active Participle Declension (λύων, λύουσα, λῦον)",
        subtitle: subtitle || "Complete Masculine (3rd), Feminine (1st) & Neuter (3rd) × Sg & Pl",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["λύων", "λύουσα", "λῦον", "λύοντες", "λύουσαι", "λύοντα"] },
          { label: "Gen", cells: ["λύοντος", "λυούσης", "λύοντος", "λυόντων", "λυουσῶν", "λυόντων"] },
          { label: "Dat", cells: ["λύοντι", "λυούσῃ", "λύοντι", "λύουσι(ν)", "λυούσαις", "λύουσι(ν)"] },
          { label: "Acc", cells: ["λύοντα", "λύουσαν", "λῦον", "λύοντας", "λυούσας", "λύοντα"] },
        ],
        highlightRow,
        highlightCol,
        note: "Middle/Passive participles (λυόμενος, -η, -ον) decline like 1st & 2nd Declension adjectives.",
        relatedLinks: [
          { id: "verb-part-aor-act", label: "Aorist Active (-σας) →" },
          { id: "verb-part-aor-pass", label: "Aorist Passive (-θείς) →" },
          { id: "verb-part-perf-act", label: "Perfect Active (-κώς) →" },
          { id: "verb-part", label: "Back to Participles →" },
        ],
      };

    case "verb-part-aor-act":
      return {
        id,
        title: "Aorist Active Participle Declension (λύσας, λύσασα, λῦσαν)",
        subtitle: subtitle || "Complete Masculine (3rd), Feminine (1st) & Neuter (3rd) × Sg & Pl",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["λύσας", "λύσασα", "λῦσαν", "λύσαντες", "λύσασαι", "λύσαντα"] },
          { label: "Gen", cells: ["λύσαντος", "λυσάσης", "λύσαντος", "λυσάντων", "λυσασῶν", "λυσάντων"] },
          { label: "Dat", cells: ["λύσαντι", "λυσάσῃ", "λύσαντι", "λύσασι(ν)", "λυσάσαις", "λύσασι(ν)"] },
          { label: "Acc", cells: ["λύσαντα", "λύσασαν", "λῦσαν", "λύσαντας", "λυσάσας", "λύσαντα"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-part-decl", label: "Present Active (-ων) →" },
          { id: "verb-part-aor-pass", label: "Aorist Passive (-θείς) →" },
          { id: "verb-part-perf-act", label: "Perfect Active (-κώς) →" },
        ],
      };

    case "verb-part-aor-pass":
      return {
        id,
        title: "Aorist Passive Participle Declension (λυθείς, λυθεῖσα, λυθέν)",
        subtitle: subtitle || "Complete Masculine (3rd), Feminine (1st) & Neuter (3rd) × Sg & Pl",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["λυθείς", "λυθεῖσα", "λυθέν", "λυθέντες", "λυθεῖσαι", "λυθέντα"] },
          { label: "Gen", cells: ["λυθέντος", "λυθείσης", "λυθέντος", "λυθέντων", "λυθεισῶν", "λυθέντων"] },
          { label: "Dat", cells: ["λυθέντι", "λυθείσῃ", "λυθέντι", "λυθεῖσι(ν)", "λυθείσαις", "λυθεῖσι(ν)"] },
          { label: "Acc", cells: ["λυθέντα", "λυθεῖσαν", "λυθέν", "λυθέντας", "λυθείσας", "λυθέντα"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-part-decl", label: "Present Active (-ων) →" },
          { id: "verb-part-aor-act", label: "Aorist Active (-σας) →" },
          { id: "verb-part-perf-act", label: "Perfect Active (-κώς) →" },
        ],
      };

    case "verb-part-perf-act":
      return {
        id,
        title: "Perfect Active Participle Declension (λελυκώς, λελυκυῖα, λελυκός)",
        subtitle: subtitle || "Complete Masculine (3rd), Feminine (1st) & Neuter (3rd) × Sg & Pl",
        columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
        rows: [
          { label: "Nom", cells: ["λελυκώς", "λελυκυῖα", "λελυκός", "λελυκότες", "λελυκυῖαι", "λελυκότα"] },
          { label: "Gen", cells: ["λελυκότος", "λελυκυίας", "λελυκότος", "λελυκότων", "λελυκυιῶν", "λελυκότων"] },
          { label: "Dat", cells: ["λελυκότι", "λελυκυίᾳ", "λελυκότι", "λελυκόσι(ν)", "λελυκυίαις", "λελυκόσι(ν)"] },
          { label: "Acc", cells: ["λελυκότα", "λελυκυῖαν", "λελυκός", "λελυκότας", "λελυκυίας", "λελυκότα"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-part-decl", label: "Present Active (-ων) →" },
          { id: "verb-part-aor-act", label: "Aorist Active (-σας) →" },
          { id: "verb-part-aor-pass", label: "Aorist Passive (-θείς) →" },
        ],
      };

    case "verb-plup-opt":
      return {
        id,
        title: "Pluperfect & Optative (model: λύω — Rare in NT)",
        subtitle: subtitle || "Pluperfect = past completed state · Optative = wish/prayer (e.g. μὴ γένοιτο)",
        columns: ["Pluperfect Act", "Pres Optative Act", "Aor Optative Act"],
        rows: [
          { label: "1st Sg", cells: ["ἐλελύκειν", "λύοιμι", "λύσαιμι"] },
          { label: "2nd Sg", cells: ["ἐλελύκεις", "λύοις", "λύσαις"] },
          { label: "3rd Sg", cells: ["ἐλελύκει", "λύοι", "λύσαι"] },
          { label: "1st Pl", cells: ["ἐλελύκειμεν", "λύοιμεν", "λύσαιμεν"] },
          { label: "2nd Pl", cells: ["ἐλελύκειτε", "λύοιτε", "λύσαιτε"] },
          { label: "3rd Pl", cells: ["ἐλελύκεισαν", "λύοιεν", "λύσαιεν"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-overview":
      return {
        id,
        title: "Verb Tense × Mood Map (model: λύω)",
        subtitle: subtitle || "Hover or click any form below to open its full conjugation table",
        columns: ["Indicative", "Subjunctive", "Imperative", "Infinitive", "Participle"],
        rows: [
          {
            label: "Present",
            cells: [
              { text: "λύω", linkId: "verb-pres-ind", linkTip: "Open Present Indicative paradigm" },
              { text: "λύω / -ῃς", linkId: "verb-subj", linkTip: "Open Subjunctive paradigm" },
              { text: "λῦε", linkId: "verb-imp", linkTip: "Open Imperative paradigm" },
              { text: "λύειν", linkId: "verb-inf", linkTip: "Open Infinitives table" },
              { text: "λύων", linkId: "verb-part", linkTip: "Open Participles table" },
            ],
          },
          {
            label: "Imperfect",
            cells: [
              { text: "ἔλυον", linkId: "verb-impf-ind", linkTip: "Open Imperfect Indicative paradigm" },
              "—",
              "—",
              "—",
              "—",
            ],
          },
          {
            label: "Future",
            cells: [
              { text: "λύσω", linkId: "verb-fut-ind", linkTip: "Open Future Indicative paradigm" },
              "—",
              "—",
              { text: "λύσειν", linkId: "verb-inf", linkTip: "Open Infinitives table" },
              { text: "λύσων", linkId: "verb-part", linkTip: "Open Participles table" },
            ],
          },
          {
            label: "Aorist",
            cells: [
              { text: "ἔλυσα", linkId: "verb-aor-ind", linkTip: "Open Aorist Indicative paradigm" },
              { text: "λύσω / -σῃς", linkId: "verb-subj", linkTip: "Open Subjunctive paradigm" },
              { text: "λῦσον", linkId: "verb-imp", linkTip: "Open Imperative paradigm" },
              { text: "λῦσαι", linkId: "verb-inf", linkTip: "Open Infinitives table" },
              { text: "λύσας", linkId: "verb-part", linkTip: "Open Participles table" },
            ],
          },
          {
            label: "Perfect",
            cells: [
              { text: "λέλυκα", linkId: "verb-perf-ind", linkTip: "Open Perfect Indicative paradigm" },
              { text: "λελυκώς ὦ", linkId: "verb-subj", linkTip: "Open Subjunctive paradigm" },
              "—",
              { text: "λελυκέναι", linkId: "verb-inf", linkTip: "Open Infinitives table" },
              { text: "λελυκώς", linkId: "verb-part", linkTip: "Open Participles table" },
            ],
          },
        ],
        highlightRow,
        highlightCol,
        note: "Every highlighted form above is a live link — hover or click to inspect its full paradigm.",
        relatedLinks: [{ id: "verb-eimi", label: "εἰμί (to be) →" }],
      };

    case "verb-pres-ind":
      return {
        id,
        title: "Present Indicative (model: λύω)",
        subtitle: subtitle || "Ongoing / continuous action in present time",
        columns: ["Active", "Middle / Passive"],
        rows: [
          { label: "1st Sg", cells: ["λύω", "λύομαι"] },
          { label: "2nd Sg", cells: ["λύεις", "λύῃ"] },
          { label: "3rd Sg", cells: ["λύει", "λύεται"] },
          { label: "1st Pl", cells: ["λύομεν", "λυόμεθα"] },
          { label: "2nd Pl", cells: ["λύετε", "λύεσθε"] },
          { label: "3rd Pl", cells: ["λύουσι(ν)", "λύονται"] },
        ],
        highlightRow,
        highlightCol,
        note: "Contract verbs (-άω, -έω, -όω like συμμαρτυρέω) contract the stem vowel with these endings.",
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-impf-ind", label: "Imperfect →" },
          { id: "verb-aor-ind", label: "Aorist →" },
        ],
      };

    case "verb-impf-ind":
      return {
        id,
        title: "Imperfect Indicative (model: ἔλυον)",
        subtitle: subtitle || "Ongoing / repeated action in past time (ε- augment)",
        columns: ["Active", "Middle / Passive"],
        rows: [
          { label: "1st Sg", cells: ["ἔλυον", "ἐλυόμην"] },
          { label: "2nd Sg", cells: ["ἔλυες", "ἐλύου"] },
          { label: "3rd Sg", cells: ["ἔλυε(ν)", "ἐλύετο"] },
          { label: "1st Pl", cells: ["ἐλύομεν", "ἐλυόμεθα"] },
          { label: "2nd Pl", cells: ["ἐλύετε", "ἐλύεσθε"] },
          { label: "3rd Pl", cells: ["ἔλυον", "ἐλύοντο"] },
        ],
        highlightRow,
        highlightCol,
        note: "Imperfect occurs only in the Indicative mood and uses secondary endings with the past augment.",
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-pres-ind", label: "Present →" },
          { id: "verb-aor-ind", label: "Aorist →" },
        ],
      };

    case "verb-fut-ind":
      return {
        id,
        title: "Future Indicative (model: λύσω)",
        subtitle: subtitle || "Future time (-σ- active/mid, -θησ- passive)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "1st Sg", cells: ["λύσω", "λύσομαι", "λυθήσομαι"] },
          { label: "2nd Sg", cells: ["λύσεις", "λύσῃ", "λυθήσῃ"] },
          { label: "3rd Sg", cells: ["λύσει", "λύσεται", "λυθήσεται"] },
          { label: "1st Pl", cells: ["λύσομεν", "λυσόμεθα", "λυθησόμεθα"] },
          { label: "2nd Pl", cells: ["λύσετε", "λύσεσθε", "λυθήσεσθε"] },
          { label: "3rd Pl", cells: ["λύσουσι(ν)", "λύσονται", "λυθήσονται"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-pres-ind", label: "Present →" },
        ],
      };

    case "verb-aor-ind":
      return {
        id,
        title: "Aorist Indicative (model: ἔλυσα)",
        subtitle: subtitle || "Whole / simple event in past time (ε- augment + -σα / -θη-)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "1st Sg", cells: ["ἔλυσα", "ἐλυσάμην", "ἐλύθην"] },
          { label: "2nd Sg", cells: ["ἔλυσας", "ἐλύσω", "ἐλύθης"] },
          { label: "3rd Sg", cells: ["ἔλυσε(ν)", "ἐλύσατο", "ἐλύθη"] },
          { label: "1st Pl", cells: ["ἐλύσαμεν", "ἐλυσάμεθα", "ἐλύθημεν"] },
          { label: "2nd Pl", cells: ["ἐλύσατε", "ἐλύσασθε", "ἐλύθητε"] },
          { label: "3rd Pl", cells: ["ἔλυσαν", "ἐλύσαντο", "ἐλύθησαν"] },
        ],
        highlightRow,
        highlightCol,
        note: "2nd Aorist verbs (e.g. εἶπον, ἦλθον, ἐγένετο) use a changed stem with Imperfect endings.",
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-subj", label: "Subjunctive →" },
          { id: "verb-imp", label: "Imperative →" },
        ],
      };

    case "verb-perf-ind":
      return {
        id,
        title: "Perfect Indicative (model: λέλυκα)",
        subtitle: subtitle || "Completed action with continuing result (reduplication λε-)",
        columns: ["Active", "Middle / Passive"],
        rows: [
          { label: "1st Sg", cells: ["λέλυκα", "λέλυμαι"] },
          { label: "2nd Sg", cells: ["λέλυκας", "λέλυσαι"] },
          { label: "3rd Sg", cells: ["λέλυκε(ν)", "λέλυται"] },
          { label: "1st Pl", cells: ["λελύκαμεν", "λελύμεθα"] },
          { label: "2nd Pl", cells: ["λελύκατε", "λέλυσθε"] },
          { label: "3rd Pl", cells: ["λελύκασι(ν)", "λέλυνται"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-aor-ind", label: "Aorist →" },
        ],
      };

    case "verb-subj":
      return {
        id,
        title: "Subjunctive Mood (Present & Aorist)",
        subtitle: subtitle || "Probability, purpose (ἵνα), exhortation — marked by lengthened ω / η",
        columns: ["Pres Act", "Pres M/P", "Aor Act", "Aor Pass"],
        rows: [
          { label: "1st Sg", cells: ["λύω", "λύωμαι", "λύσω", "λυθῶ"] },
          { label: "2nd Sg", cells: ["λύῃς", "λύῃ", "λύσῃς", "λυθῇς"] },
          { label: "3rd Sg", cells: ["λύῃ", "λύηται", "λύσῃ", "λυθῇ"] },
          { label: "1st Pl", cells: ["λύωμεν", "λυώμεθα", "λύσωμεν", "λυθῶμεν"] },
          { label: "2nd Pl", cells: ["λύητε", "λύησθε", "λύσητε", "λυθῆτε"] },
          { label: "3rd Pl", cells: ["λύωσι(ν)", "λύωνται", "λύσωσι(ν)", "λυθῶσι(ν)"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-imp":
      return {
        id,
        title: "Imperative Mood (Commands)",
        subtitle: subtitle || "Present = ongoing command · Aorist = simple/urgent command",
        columns: ["Pres Act", "Pres M/P", "Aor Act", "Aor Pass"],
        rows: [
          { label: "2nd Sg", cells: ["λῦε", "λύου", "λῦσον", "λύθητι"] },
          { label: "3rd Sg", cells: ["λυέτω", "λυέσθω", "λυσάτω", "λυθήτω"] },
          { label: "2nd Pl", cells: ["λύετε", "λύεσθε", "λύσατε", "λύθητε"] },
          { label: "3rd Pl", cells: ["λυέτωσαν", "λυέσθωσαν", "λυσάτωσαν", "λυθήτωσαν"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-inf":
      return {
        id,
        title: "Greek Infinitives (Verbal Nouns)",
        subtitle: subtitle || "Indeclinable verbal nouns (e.g. “to loose”)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "Present", cells: ["λύειν", "λύεσθαι", "λύεσθαι"] },
          { label: "Aorist", cells: ["λῦσαι", "λύσασθαι", "λυθῆναι"] },
          { label: "Perfect", cells: ["λελυκέναι", "λελύσθαι", "λελύσθαι"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-part":
      return {
        id,
        title: "Greek Participles (Verbal Adjectives)",
        subtitle: subtitle || "Decline by Case, Number & Gender (Nom. Sg. M / F / N shown)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "Present", cells: ["λύων, -ουσα, -ον", "λυόμενος, -η, -ον", "λυόμενος, -η, -ον"] },
          { label: "Aorist", cells: ["λύσας, -ασα, -αν", "λυσάμενος, -η, -ον", "λυθείς, -εῖσα, -έν"] },
          { label: "Perfect", cells: ["λελυκώς, -υῖα, -ός", "λελυμένος, -η, -ον", "λελυμένος, -η, -ον"] },
        ],
        highlightRow,
        highlightCol,
        note: "Active & Aorist Passive participles use 3rd-declension (M/N) + 1st-declension (F); Middle/Passive use 2-1-2.",
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "noun-12", label: "1st & 2nd Declension →" },
          { id: "noun-3", label: "3rd Declension →" },
        ],
      };

    case "verb-eimi":
      return {
        id,
        title: "Verb εἰμί (“to be” — 2,456× in NT)",
        subtitle: subtitle || "Present, Imperfect & Future Indicative",
        columns: ["Present", "Imperfect", "Future"],
        rows: [
          { label: "1st Sg", cells: ["εἰμί", "ἤμην", "ἔσομαι"] },
          { label: "2nd Sg", cells: ["εἶ", "ἦς", "ἔσῃ"] },
          { label: "3rd Sg", cells: ["ἐστίν", "ἦν", "ἔσται"] },
          { label: "1st Pl", cells: ["ἐσμέν", "ἦμεν", "ἐσόμεθα"] },
          { label: "2nd Pl", cells: ["ἐστέ", "ἦτε", "ἔσεσθε"] },
          { label: "3rd Pl", cells: ["εἰσίν", "ἦσαν", "ἔσονται"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "Regular Verb Patterns →" }],
      };
  }
}

/** Build the best initial contextual paradigm table for a word (works both with MorphGNT tags and lemma-only POS). */
export function buildWordParadigm(
  lemma: string,
  morph: string,
  fallbackPos?: string
): ParadigmTableSpec | null {
  // Case A: Full MorphGNT parsing tag present
  if (morph) {
    const decoded = decodeMorph(morph);
    const { rawPos, person, tense, voice, mood, gcase, num, gender } = splitMorph(morph);

    // 1. Definite Article
    if (rawPos === "RA" || lemma === "ὁ") {
      const kaseIdx = { N: 0, G: 1, D: 2, A: 3 }[gcase];
      const genOffset = { M: 0, F: 1, N: 2 }[gender];
      const colIdx = genOffset !== undefined ? genOffset + (num === "P" ? 3 : 0) : undefined;
      return getParadigmById("article", decoded.summary, kaseIdx, colIdx);
    }

    // 2. Personal Pronouns
    if (rawPos === "RP" && lemma === "αὐτός") {
      const kaseIdx = { N: 0, G: 1, D: 2, A: 3 }[gcase];
      const genOffset = { M: 0, F: 1, N: 2 }[gender];
      const colIdx = genOffset !== undefined ? genOffset + (num === "P" ? 3 : 0) : undefined;
      const fullAutos = declineNominal("αὐτός", "pron", decoded.summary, kaseIdx, colIdx);
      if (fullAutos) return fullAutos;
    }
    if (rawPos === "RP" && ["ἐγώ", "σύ"].includes(lemma)) {
      const kaseIdx = { N: 0, G: 1, D: 2, A: 3 }[gcase];
      const colIdx =
        lemma === "ἐγώ" ? (num === "P" ? 1 : 0) : num === "P" ? 3 : 2;
      return getParadigmById("pronoun", decoded.summary, kaseIdx, colIdx);
    }

    // 3. Verbs
    if (rawPos === "V-") {
      const pIdx = { "1": 0, "2": 1, "3": 2 }[person];
      const rowIdx = pIdx !== undefined ? pIdx + (num === "P" ? 3 : 0) : undefined;

      if (lemma === "εἰμί") {
        const colIdx = tense === "I" ? 1 : tense === "F" ? 2 : 0;
        return getParadigmById("verb-eimi", decoded.summary, rowIdx, colIdx);
      }

      if (mood === "O") {
        return getParadigmById("verb-plup-opt", decoded.summary, rowIdx, 1, lemma, "verb");
      }
      if (mood === "I") {
        if (tense === "P") return getParadigmById("verb-pres-ind", decoded.summary, rowIdx, voice === "A" ? 0 : 1, lemma, "verb");
        if (tense === "I") return getParadigmById("verb-impf-ind", decoded.summary, rowIdx, voice === "A" ? 0 : 1, lemma, "verb");
        if (tense === "F") return getParadigmById("verb-fut-ind", decoded.summary, rowIdx, voice === "A" ? 0 : voice === "P" ? 2 : 1, lemma, "verb");
        if (tense === "A") return getParadigmById("verb-aor-ind", decoded.summary, rowIdx, voice === "A" ? 0 : voice === "P" ? 2 : 1, lemma, "verb");
        if (tense === "X") return getParadigmById("verb-perf-ind", decoded.summary, rowIdx, voice === "A" ? 0 : 1, lemma, "verb");
        if (tense === "Y") return getParadigmById("verb-plup-opt", decoded.summary, rowIdx, 0, lemma, "verb");
      }
      if (mood === "S") {
        const col = tense === "A" ? 2 : voice === "A" ? 0 : 1;
        return getParadigmById("verb-subj", decoded.summary, rowIdx, col, lemma, "verb");
      }
      if (mood === "D") {
        const impRow = person === "2" ? (num === "P" ? 2 : 0) : person === "3" ? (num === "P" ? 3 : 1) : undefined;
        const col = tense === "A" ? 1 : 0;
        return getParadigmById("verb-imp", decoded.summary, impRow, col, lemma, "verb");
      }
      if (mood === "N") {
        const r = tense === "P" ? 0 : tense === "A" ? 1 : tense === "X" ? 2 : undefined;
        const c = voice === "A" ? 0 : 1;
        return getParadigmById("verb-inf", decoded.summary, r, c, lemma, "verb");
      }
      if (mood === "P") {
        const r = tense === "P" ? 0 : tense === "A" ? 1 : tense === "X" ? 2 : undefined;
        const c = voice === "A" ? 0 : 1;
        return getParadigmById("verb-part", decoded.summary, r, c, lemma, "verb");
      }
      return getParadigmById("verb-overview", decoded.summary, undefined, undefined, lemma, "verb");
    }

    // 4. Nouns, Adjectives & Other Declined Words
    const kaseIdx = { N: 0, G: 1, D: 2, A: 3, V: 4 }[gcase];
    if (kaseIdx !== undefined) {
      const isPl = num === "P";
      const colIdx =
        gender === "F" ? (isPl ? 3 : 0) : gender === "N" ? (isPl ? 5 : 2) : isPl ? 4 : 1;
      const nomPos = rawPos === "A-" ? "adj" : "noun";
      return getParadigmById("noun-12", decoded.summary, kaseIdx, colIdx, lemma, nomPos);
    }
  }

  // Case B: Navigated lemma (e.g. συμμαρτυρέω) or non-NT word with lexicon POS
  const pos = (fallbackPos || "").toLowerCase();
  if (lemma === "ὁ" || pos === "art") return getParadigmById("article");
  if (lemma === "εἰμί") return getParadigmById("verb-eimi");
  if (pos === "verb") {
    return getParadigmById("verb-overview", "", undefined, undefined, lemma, "verb");
  }
  if (pos === "pron") {
    const livePron = declineNominal(lemma, "pron");
    if (livePron) return livePron;
    return getParadigmById("pronoun");
  }
  if (pos === "noun" || pos === "adj") {
    return getParadigmById("noun-12", "", undefined, undefined, lemma, pos);
  }

  return null;
}
