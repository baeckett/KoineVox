import { BookOpen, GraduationCap, ListOrdered, X } from "lucide-react";
import type { PronunciationMode } from "../core/types";
import type { ResourceTab } from "./LearningResourcesModal";

interface WelcomeModalProps {
  pronunciationMode: PronunciationMode;
  enableGrammarReference: boolean;
  hasAudio: boolean;
  startLabel?: string;
  silentLabel?: string;
  onSelectPronunciation: (mode: PronunciationMode) => void;
  onOpenResource: (tab: ResourceTab) => void;
  onStart: () => void;
  onClose: () => void;
}

export function WelcomeModal({
  pronunciationMode,
  enableGrammarReference,
  hasAudio,
  startLabel,
  silentLabel,
  onSelectPronunciation,
  onOpenResource,
  onStart,
  onClose,
}: WelcomeModalProps) {
  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-panel" onClick={(e) => e.stopPropagation()} role="dialog" aria-modal="true">
        <div className="modal-header">
          <div className="wordmark">
            <img src={`${import.meta.env.BASE_URL}icons/logo.png`} alt="KoineVox" className="brand-logo" style={{ width: 34, height: 34 }} />
            KoineVox
          </div>
          <button className="mini-icon-btn" onClick={onClose} aria-label="Skip to reader">
            <X size={18} />
          </button>
        </div>

        <div className="welcome-grid">
          <div>
            <h1 className="welcome-headline">Learn Greek by Reading the Scriptures.</h1>
            <p className="welcome-lead">
              Study the <strong>New Testament</strong>, <strong>Septuagint &amp; Apocrypha</strong>,{" "}
              <strong>Greek Patristics</strong>, and <strong>Koine Classics</strong> side by side with
              unhurried Greek &amp; English audio (up to 1.5× speed), verse looping, and interactive{" "}
              <strong>WordBrowser Cards</strong>. Hover or tap any Greek word to explore its gloss,
              etymology, related words, and live conjugated or declined paradigms—or turn on the{" "}
              <strong>Grammar Lens</strong> and <strong>Parse Drill</strong> in Preferences.
            </p>

            <div style={{ marginBottom: 14, fontSize: "0.82rem", color: "var(--muted)", fontFamily: "var(--font-ui)" }}>
              Choose your Greek pronunciation track (changeable anytime):
            </div>

            <button
              className={`radio-card ${pronunciationMode === "near-erasmian" ? "selected" : ""}`}
              onClick={() => onSelectPronunciation("near-erasmian")}
            >
              <div className="radio-card-title">Koine (Near-Erasmian)</div>
              <div className="radio-card-desc">
                Academic-friendly vowel & diphthong distinctions paired with clear slow Greek speech.
              </div>
            </button>

            <button
              className={`radio-card ${pronunciationMode === "modern-greek" ? "selected" : ""}`}
              onClick={() => onSelectPronunciation("modern-greek")}
            >
              <div className="radio-card-title">Modern Greek</div>
              <div className="radio-card-desc">
                Contemporary Greek pronunciation of the SBLGNT text at the same unhurried study pace.
              </div>
            </button>

            <div className="cta-row">
              <button
                className="btn-primary"
                disabled={!hasAudio}
                title={hasAudio ? "Close and start audio playback immediately" : "Audio is not available for this text"}
                onClick={onStart}
              >
                {startLabel || "Play & Study (John 1:1)"}
              </button>
              <button
                className={hasAudio ? "icon-btn" : "btn-primary"}
                onClick={onClose}
              >
                {silentLabel || "Open Reader (Silent)"}
              </button>
            </div>

            <div className="welcome-resources-box">
              <div className="welcome-resources-label">Learning Resources</div>
              <div className="welcome-resources-actions">
                <button
                  className="welcome-resource-btn"
                  onClick={() => onOpenResource("dictionary")}
                >
                  <BookOpen size={15} color="var(--ochre)" />
                  <span>Bilingual Dictionary (GRC ↔ ENG)</span>
                </button>
                <button
                  className="welcome-resource-btn"
                  onClick={() => onOpenResource("frequency")}
                >
                  <ListOrdered size={15} color="var(--ochre)" />
                  <span>All NT Words by Frequency (100%)</span>
                </button>
                {enableGrammarReference && (
                  <button
                    className="welcome-resource-btn"
                    onClick={() => onOpenResource("grammar")}
                  >
                    <GraduationCap size={15} color="var(--ochre)" />
                    <span>Grammar Reference</span>
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="disclosure-box">
            <h3>About the Pronunciation & Limitations</h3>
            <p>
              <strong>Koine (Near-Erasmian)</strong> is synthesized over a Modern Greek neural voice
              using phonetic respelling rules. It preserves Erasmian conventions for{" "}
              <strong>η</strong> (pronounced <em>e</em>), diphthongs (<strong>αι, ει, οι, αυ, ευ</strong>),
              and rough breathing, so word roots remain acoustically transparent to learners.
            </p>
            <p>
              <strong>Where it differs from strict Erasmian / Attic:</strong> Because the underlying
              voice is Modern Greek, <strong>υ</strong> sounds like <em>i</em> (rather than German{" "}
              <em>ü</em>), <strong>β / δ / γ</strong> are softer fricatives, and stress accent is used
              rather than Classical pitch accent.
            </p>
            <p>
              <strong>Modern Greek</strong> mode reads the same SBLGNT text with standard contemporary
              Greek phonology (itacistic vowels <em>η, υ, ει, οι → i</em>, <em>αι → e</em>, and{" "}
              <em>αυ/ευ → av/ev</em>), ideal if you prefer living Greek pronunciation.
            </p>
            <p style={{ fontSize: "0.76rem", color: "var(--ash)", paddingTop: 6, borderTop: "1px solid var(--border)" }}>
              Texts &amp; Lexica (16,036 lemmas): SBLGNT (CC-BY 4.0) · MorphGNT · Brenton/Swete LXX ·
              World English Bible · Dodson · Strong&apos;s · LSJ (1940) · TBESG · Abbott-Smith (1922) ·
              Sophocles (1887).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
