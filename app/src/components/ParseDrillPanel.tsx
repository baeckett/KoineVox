import { useMemo, useState } from "react";
import { CheckCircle2, GraduationCap, RotateCcw, X, XCircle } from "lucide-react";
import { splitMorph } from "../core/grammarParadigms";
import { explainMorphGrammar } from "../core/lexiconGraph";
import { decodeMorph } from "../core/morphDecoder";
import type { LexiconFile, VerseRecord, WordToken } from "../core/types";

interface ParseDrillPanelProps {
  verse: VerseRecord;
  lexicon: LexiconFile;
  greekFontFamily: string;
  hasAudio: boolean;
  onReplayAudio: () => void;
  onClose: () => void;
}

interface DrillQuestion {
  tokenIdx: number;
  token: WordToken;
  prompt: string;
  correct: string;
  options: string[];
  explanation: string;
}

const CASE_OPTIONS = ["Nominative", "Genitive", "Dative", "Accusative"];
const TENSE_OPTIONS = ["Present", "Imperfect", "Future", "Aorist", "Perfect"];

function buildQuestion(tokenIdx: number, token: WordToken, lexicon: LexiconFile): DrillQuestion | null {
  const [surface, lemma, morph] = token;
  if (!morph) return null;
  const decoded = decodeMorph(morph);
  const { rawPos, tense, gcase } = splitMorph(morph);
  const entry = lemma ? lexicon.entries[lemma] : undefined;
  const note = explainMorphGrammar(morph);
  const fullExplain = `${decoded.summary}${entry?.gloss ? ` — “${entry.gloss}”` : ""}${note ? `. ${note}` : ""}`;

  // Verbs: ask Tense
  if (rawPos === "V-") {
    const tenseMap: Record<string, string> = {
      P: "Present",
      I: "Imperfect",
      F: "Future",
      A: "Aorist",
      X: "Perfect",
    };
    const correct = tenseMap[tense];
    if (!correct) return null;
    const distractors = TENSE_OPTIONS.filter((t) => t !== correct).slice(0, 3);
    const options = [...distractors, correct].sort();
    return {
      tokenIdx,
      token,
      prompt: `What Tense is the verb “${surface}” (${lemma})?`,
      correct,
      options,
      explanation: fullExplain,
    };
  }

  // Nouns / Adjectives / Pronouns / Articles: ask Case
  const caseMap: Record<string, string> = {
    N: "Nominative",
    G: "Genitive",
    D: "Dative",
    A: "Accusative",
  };
  const correct = caseMap[gcase];
  if (!correct) return null;
  return {
    tokenIdx,
    token,
    prompt: `What Case is “${surface}” (${lemma})?`,
    correct,
    options: CASE_OPTIONS,
    explanation: fullExplain,
  };
}

export function ParseDrillPanel({
  verse,
  lexicon,
  greekFontFamily,
  hasAudio,
  onReplayAudio,
  onClose,
}: ParseDrillPanelProps) {
  const questions = useMemo(() => {
    const list: DrillQuestion[] = [];
    verse.tokens.forEach((tok, idx) => {
      const q = buildQuestion(idx, tok, lexicon);
      if (q) list.push(q);
    });
    return list;
  }, [verse, lexicon]);

  const [qIdx, setQIdx] = useState(0);
  const [selected, setSelected] = useState<string | null>(null);
  const [score, setScore] = useState({ correct: 0, total: 0 });

  // Reset when verse changes
  const safeIdx = questions.length > 0 ? qIdx % questions.length : 0;
  const current = questions[safeIdx];

  if (!current) {
    return (
      <div className="parse-drill-panel">
        <div className="parse-drill-head">
          <span className="parse-drill-title">
            <GraduationCap size={15} color="var(--ochre)" />
            Parse This Word
          </span>
          <button className="mini-icon-btn" onClick={onClose} aria-label="Close drill">
            <X size={15} />
          </button>
        </div>
        <div className="parse-drill-empty">
          Morphological parsing drill is available on New Testament verses (MorphGNT-tagged).
        </div>
      </div>
    );
  }

  const handleChoose = (opt: string) => {
    if (selected !== null) return;
    setSelected(opt);
    setScore((s) => ({
      correct: s.correct + (opt === current.correct ? 1 : 0),
      total: s.total + 1,
    }));
  };

  const handleNext = () => {
    setSelected(null);
    setQIdx((i) => (i + 1) % questions.length);
  };

  const isCorrect = selected === current.correct;

  return (
    <div className="parse-drill-panel">
      <div className="parse-drill-head">
        <span className="parse-drill-title">
          <GraduationCap size={15} color="var(--ochre)" />
          Parse This Word · {safeIdx + 1}/{questions.length}
          {score.total > 0 && (
            <span className="dict-badge accent">
              {score.correct}/{score.total} correct
            </span>
          )}
        </span>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {hasAudio && (
            <button className="mini-icon-btn" onClick={onReplayAudio} title="Replay verse audio">
              <RotateCcw size={14} />
            </button>
          )}
          <button className="mini-icon-btn" onClick={onClose} aria-label="Close drill">
            <X size={15} />
          </button>
        </div>
      </div>

      <div className="parse-drill-prompt">
        <span>{current.prompt.split("“")[0]}</span>
        <strong style={{ fontFamily: greekFontFamily, fontSize: "1.12rem", color: "var(--ochre)" }}>
          {current.token[0]}
        </strong>
        <span> ({current.token[1]})?</span>
      </div>

      <div className="parse-drill-options">
        {current.options.map((opt) => {
          let cls = "parse-opt-btn";
          if (selected !== null) {
            if (opt === current.correct) cls += " correct";
            else if (opt === selected) cls += " wrong";
          }
          return (
            <button
              key={opt}
              className={cls}
              onClick={() => handleChoose(opt)}
              disabled={selected !== null}
            >
              {opt}
            </button>
          );
        })}
      </div>

      {selected !== null && (
        <div className={`parse-drill-feedback ${isCorrect ? "ok" : "err"}`}>
          <div className="parse-feedback-row">
            {isCorrect ? <CheckCircle2 size={15} /> : <XCircle size={15} />}
            <strong>{isCorrect ? "Correct!" : `Not quite — it is ${current.correct}.`}</strong>
          </div>
          <div className="parse-feedback-explain">{current.explanation}</div>
          <button className="welcome-resource-btn" style={{ padding: "5px 12px", fontSize: "0.78rem", marginTop: 6 }} onClick={handleNext}>
            Next Word →
          </button>
        </div>
      )}
    </div>
  );
}
