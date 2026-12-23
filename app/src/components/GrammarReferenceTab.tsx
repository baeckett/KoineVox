import { useState } from "react";
import { IRREGULAR_NOUNS, IRREGULAR_VERBS } from "../core/greekInflector";

type GrammarSection =
  | "alphabet"
  | "cases"
  | "declensions"
  | "pronouns"
  | "verbs"
  | "irregulars"
  | "prepositions"
  | "syntax";

interface GrammarReferenceTabProps {
  greekFontFamily: string;
}

export function GrammarReferenceTab({ greekFontFamily }: GrammarReferenceTabProps) {
  const [section, setSection] = useState<GrammarSection>("cases");

  return (
    <div className="resources-body">
      <div className="grammar-subtabs" role="tablist" aria-label="Grammar sections">
        {(
          [
            ["alphabet", "Alphabet & Sounds"],
            ["cases", "The 4 Cases"],
            ["declensions", "Article & Nouns"],
            ["pronouns", "Pronouns (M/F/N)"],
            ["verbs", "Core Verb System"],
            ["irregulars", "Irregulars & -μι Verbs"],
            ["prepositions", "Prepositions"],
            ["syntax", "Syntax, Comparison & Numerals"],
          ] as [GrammarSection, string][]
        ).map(([id, label]) => (
          <button
            key={id}
            role="tab"
            aria-selected={section === id}
            className={`toggle-chip ${section === id ? "active" : ""}`}
            onClick={() => setSection(id)}
          >
            {label}
          </button>
        ))}
      </div>

      <div className="resources-list grammar-scroll">
        {section === "alphabet" && (
          <div className="grammar-card">
            <h4>Greek Alphabet, Breathings &amp; Diphthongs</h4>
            <p className="grammar-lead">
              KoineVox offers both <strong>Near-Erasmian</strong> (distinct vowels/diphthongs for study) and{" "}
              <strong>Modern Greek</strong> (contemporary living pronunciation).
            </p>
            <table className="article-table">
              <thead>
                <tr>
                  <th>Letter</th>
                  <th>Name</th>
                  <th>Near-Erasmian</th>
                  <th>Modern Greek</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["Α α", "Alpha", "a (father)", "a (father)"],
                  ["Β β", "Beta", "v / b", "v"],
                  ["Γ γ", "Gamma", "g / gh (γγ = ng)", "gh / y before e, i"],
                  ["Δ δ", "Delta", "dh (this) / d", "dh (this)"],
                  ["Ε ε", "Epsilon", "e (met)", "e (met)"],
                  ["Ζ ζ", "Zeta", "z / dz", "z"],
                  ["Η η", "Eta", "e (long e)", "i (machine)"],
                  ["Θ θ", "Theta", "th (thin)", "th (thin)"],
                  ["Ι ι", "Iota", "i (machine)", "i (machine)"],
                  ["Κ κ", "Kappa", "k", "k"],
                  ["Λ λ", "Lambda", "l", "l"],
                  ["Μ μ", "Mu", "m", "m"],
                  ["Ν ν", "Nu", "n", "n"],
                  ["Ξ ξ", "Xi", "ks (box)", "ks (box)"],
                  ["Ο ο", "Omicron", "o (pot)", "o (pot)"],
                  ["Π π", "Pi", "p", "p"],
                  ["Ρ ρ", "Rho", "r (rolled)", "r (rolled)"],
                  ["Σ σ / ς", "Sigma", "s (ς at word end)", "s"],
                  ["Τ τ", "Tau", "t", "t"],
                  ["Υ υ", "Upsilon", "i / ü", "i (machine)"],
                  ["Φ φ", "Phi", "f (phone)", "f (phone)"],
                  ["Χ χ", "Chi", "kh (Bach)", "kh / ch"],
                  ["Ψ ψ", "Psi", "ps (lips)", "ps (lips)"],
                  ["Ω ω", "Omega", "o (long o)", "o (pot)"],
                ].map(([letCol, name, eras, mod]) => (
                  <tr key={name}>
                    <td style={{ fontFamily: greekFontFamily, fontWeight: 600 }}>{letCol}</td>
                    <td>{name}</td>
                    <td>{eras}</td>
                    <td>{mod}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p className="grammar-note" style={{ marginTop: 10 }}>
              <strong>Breathings:</strong> Smooth breathing (<span style={{ fontFamily: greekFontFamily }}>ἀ</span>) is silent; Rough breathing (<span style={{ fontFamily: greekFontFamily }}>ἁ</span>, <span style={{ fontFamily: greekFontFamily }}>ῥ</span>) adds an <em>h-</em> sound (e.g. <span style={{ fontFamily: greekFontFamily }}>ἁμαρτία</span> = <em>hamartia</em>).{" "}
              <strong>Diphthongs:</strong> <span style={{ fontFamily: greekFontFamily }}>αι, ει, οι, αυ, ευ, ου</span>.
            </p>
          </div>
        )}

        {section === "cases" && (
          <div className="grammar-card">
            <h4>The 4 Core Cases (+ Vocative) in Action</h4>
            <p className="grammar-lead">
              Unlike English, Greek word order is flexible because <strong>word endings (cases)</strong> show who does what to whom.
            </p>
            <div className="grammar-case-grid">
              <div className="grammar-case-box lens-border-nom">
                <div className="grammar-case-title">1. Nominative — Subject</div>
                <p>Names the subject doing the action (or predicate after <em>εἰμί</em>).</p>
                <div className="grammar-ex" style={{ fontFamily: greekFontFamily }}>
                  <strong>ὁ λόγος</strong> σὰρξ ἐγένετο — <em><strong>The Word</strong> became flesh</em> (Jn 1:14)
                </div>
              </div>
              <div className="grammar-case-box lens-border-gen">
                <div className="grammar-case-title">2. Genitive — &ldquo;of&rdquo; / Possession / Source</div>
                <p>Describes, possesses, or shows separation/source (usually translated with <em>&ldquo;of&rdquo;</em> or <em>&ldquo;from&rdquo;</em>).</p>
                <div className="grammar-ex" style={{ fontFamily: greekFontFamily }}>
                  ὁ ἀμνὸς <strong>τοῦ θεοῦ</strong> — <em>the Lamb <strong>of God</strong></em> (Jn 1:29)
                </div>
              </div>
              <div className="grammar-case-box lens-border-dat">
                <div className="grammar-case-title">3. Dative — &ldquo;to / for / in / by&rdquo;</div>
                <p>Indirect object, location (<em>in</em>), or instrument (<em>with / by means of</em>).</p>
                <div className="grammar-ex" style={{ fontFamily: greekFontFamily }}>
                  Ἐν <strong>ἀρχῇ</strong> ἦν ὁ λόγος — <em>In <strong>(the) beginning</strong> was the Word</em> (Jn 1:1)
                </div>
              </div>
              <div className="grammar-case-box lens-border-acc">
                <div className="grammar-case-title">4. Accusative — Direct Object</div>
                <p>Receives the action of the verb, or shows motion toward / extent.</p>
                <div className="grammar-ex" style={{ fontFamily: greekFontFamily }}>
                  ἠγάπησεν ὁ θεὸς <strong>τὸν κόσμον</strong> — <em>God loved <strong>the world</strong></em> (Jn 3:16)
                </div>
              </div>
            </div>
            <p className="grammar-note" style={{ marginTop: 10 }}>
              <strong>Vocative</strong> is used for direct address (e.g. <span style={{ fontFamily: greekFontFamily }}>Κύριε</span> — <em>&ldquo;Lord!&rdquo;</em>). Turn on the <strong>Grammar Lens</strong> in the reader bar to see these exact colors on live NT verses!
            </p>
          </div>
        )}

        {section === "declensions" && (
          <div className="grammar-card">
            <h4>The Definite Article (<span style={{ fontFamily: greekFontFamily }}>ὁ, ἡ, τό</span>) &amp; Noun Declensions</h4>
            <p className="grammar-lead">
              Master the definite article first — its endings mirror 1st &amp; 2nd declension nouns and immediately reveal the case, number, and gender of any noun!
            </p>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Masc. Sg.</th>
                  <th>Fem. Sg.</th>
                  <th>Neut. Sg.</th>
                  <th>Masc. Pl.</th>
                  <th>Fem. Pl.</th>
                  <th>Neut. Pl.</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="case-col">Nominative</td>
                  <td>ὁ (-ος)</td><td>ἡ (-η/-α)</td><td>τό (-ον)</td><td>οἱ (-οι)</td><td>αἱ (-αι)</td><td>τά (-α)</td>
                </tr>
                <tr>
                  <td className="case-col">Genitive</td>
                  <td>τοῦ (-ου)</td><td>τῆς (-ης/-ας)</td><td>τοῦ (-ου)</td><td>τῶν (-ων)</td><td>τῶν (-ων)</td><td>τῶν (-ων)</td>
                </tr>
                <tr>
                  <td className="case-col">Dative</td>
                  <td>τῷ (-ῳ)</td><td>τῇ (-ῃ/-ᾳ)</td><td>τῷ (-ῳ)</td><td>τοῖς (-οις)</td><td>ταῖς (-αις)</td><td>τοῖς (-οις)</td>
                </tr>
                <tr>
                  <td className="case-col">Accusative</td>
                  <td>τόν (-ον)</td><td>τήν (-ην/-αν)</td><td>τό (-ον)</td><td>τούς (-ους)</td><td>τάς (-ας)</td><td>τά (-α)</td>
                </tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>3rd Declension Endings (Consonant Stems, e.g. <span style={{ fontFamily: greekFontFamily }}>σάρξ, πνεῦμα, πατήρ</span>)</h4>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Masc./Fem. Sg.</th>
                  <th>Neut. Sg.</th>
                  <th>Masc./Fem. Pl.</th>
                  <th>Neut. Pl.</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col">Nominative</td><td>-ς / —</td><td>—</td><td>-ες</td><td>-α</td></tr>
                <tr><td className="case-col">Genitive</td><td>-ος</td><td>-ος</td><td>-ων</td><td>-ων</td></tr>
                <tr><td className="case-col">Dative</td><td>-ι</td><td>-ι</td><td>-σι(ν)</td><td>-σι(ν)</td></tr>
                <tr><td className="case-col">Accusative</td><td>-α / -ν</td><td>—</td><td>-ας</td><td>-α</td></tr>
              </tbody>
            </table>
          </div>
        )}

        {section === "pronouns" && (
          <div className="grammar-card">
            <h4>Personal Pronouns — 1st &amp; 2nd Person (<span style={{ fontFamily: greekFontFamily }}>ἐγώ, σύ</span>)</h4>
            <p className="grammar-lead">
              1st and 2nd person pronouns use the same forms for Masculine, Feminine, and Neuter; 3rd person (<span style={{ fontFamily: greekFontFamily }}>αὐτός, αὐτή, αὐτό</span>) inflects for all 3 genders × Singular &amp; Plural.
            </p>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>1st Sg (I)</th>
                  <th>1st Pl (we)</th>
                  <th>2nd Sg (you)</th>
                  <th>2nd Pl (you all)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col">Nominative</td><td>ἐγώ</td><td>ἡμεῖς</td><td>σύ</td><td>ὑμεῖς</td></tr>
                <tr><td className="case-col">Genitive</td><td>μου / ἐμοῦ</td><td>ἡμῶν</td><td>σου / σοῦ</td><td>ὑμῶν</td></tr>
                <tr><td className="case-col">Dative</td><td>μοι / ἐμοί</td><td>ἡμῖν</td><td>σοι / σοί</td><td>ὑμῖν</td></tr>
                <tr><td className="case-col">Accusative</td><td>με / ἐμέ</td><td>ἡμᾶς</td><td>σε / σέ</td><td>ὑμᾶς</td></tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>3rd-Person Pronoun: <span style={{ fontFamily: greekFontFamily }}>αὐτός, αὐτή, αὐτό</span> (Masc., Fem. &amp; Neut.)</h4>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>Masc. Sg.</th>
                  <th>Fem. Sg.</th>
                  <th>Neut. Sg.</th>
                  <th>Masc. Pl.</th>
                  <th>Fem. Pl.</th>
                  <th>Neut. Pl.</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col">Nominative</td><td>αὐτός</td><td>αὐτή</td><td>αὐτό</td><td>αὐτοί</td><td>αὐταί</td><td>αὐτά</td></tr>
                <tr><td className="case-col">Genitive</td><td>αὐτοῦ</td><td>αὐτῆς</td><td>αὐτοῦ</td><td>αὐτῶν</td><td>αὐτῶν</td><td>αὐτῶν</td></tr>
                <tr><td className="case-col">Dative</td><td>αὐτῷ</td><td>αὐτῇ</td><td>αὐτῷ</td><td>αὐτοῖς</td><td>αὐταῖς</td><td>αὐτοῖς</td></tr>
                <tr><td className="case-col">Accusative</td><td>αὐτόν</td><td>αὐτήν</td><td>αὐτό</td><td>αὐτούς</td><td>αὐτάς</td><td>αὐτά</td></tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>Demonstrative (<span style={{ fontFamily: greekFontFamily }}>οὗτος, ἐκεῖνος</span>) &amp; Relative (<span style={{ fontFamily: greekFontFamily }}>ὅς</span>) Pronouns</h4>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Case</th>
                  <th>M.Sg</th>
                  <th>F.Sg</th>
                  <th>N.Sg</th>
                  <th>M.Pl</th>
                  <th>F.Pl</th>
                  <th>N.Pl</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col">οὗτος (Nom)</td><td>οὗτος</td><td>αὕτη</td><td>τοῦτο</td><td>οὗτοι</td><td>αὗται</td><td>ταῦτα</td></tr>
                <tr><td className="case-col">οὗτος (Gen)</td><td>τούτου</td><td>ταύτης</td><td>τούτου</td><td>τούτων</td><td>τούτων</td><td>τούτων</td></tr>
                <tr><td className="case-col">ἐκεῖνος (Nom)</td><td>ἐκεῖνος</td><td>ἐκείνη</td><td>ἐκεῖνο</td><td>ἐκεῖνοι</td><td>ἐκεῖναι</td><td>ἐκεῖνα</td></tr>
                <tr><td className="case-col">ὅς (Nom)</td><td>ὅς</td><td>ἥ</td><td>ὅ</td><td>οἵ</td><td>αἵ</td><td>ἅ</td></tr>
                <tr><td className="case-col">ὅς (Gen)</td><td>οὗ</td><td>ἧς</td><td>οὗ</td><td>ὧν</td><td>ὧν</td><td>ὧν</td></tr>
              </tbody>
            </table>

            <p className="grammar-note" style={{ marginTop: 10 }}>
              <strong>Possessive Pronouns:</strong>{" "}
              <span style={{ fontFamily: greekFontFamily }}>ἐμός, -ή, -όν</span> (my),{" "}
              <span style={{ fontFamily: greekFontFamily }}>σός, -ή, -όν</span> (your sg.),{" "}
              <span style={{ fontFamily: greekFontFamily }}>ἡμέτερος, -α, -ον</span> (our),{" "}
              <span style={{ fontFamily: greekFontFamily }}>ὑμέτερος, -α, -ον</span> (your pl.) — all decline like regular 2-1-2 adjectives.
            </p>
          </div>
        )}

        {section === "verbs" && (
          <div className="grammar-card">
            <h4>Core Verb System (Model: <span style={{ fontFamily: greekFontFamily }}>λύω</span> — &ldquo;I loose&rdquo;)</h4>
            <p className="grammar-lead">
              Greek verbs encode <strong>Tense/Aspect</strong> (how the action is viewed: ongoing, whole, or completed),{" "}
              <strong>Voice</strong> (Active, Middle, Passive), and <strong>Mood</strong> (Indicative, Subjunctive, Imperative, Infinitive, Participle).
            </p>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Tense</th>
                  <th>Aspect / Meaning</th>
                  <th>Active Ind. (1sg / 3sg)</th>
                  <th>Mid/Pass (1sg / 3sg)</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="case-col">Present</td>
                  <td style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem" }}>Ongoing / continuous</td>
                  <td>λύω / λύει</td>
                  <td>λύομαι / λύεται</td>
                </tr>
                <tr>
                  <td className="case-col">Imperfect</td>
                  <td style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem" }}>Ongoing in past (ε- augment)</td>
                  <td>ἔλυον / ἔλυε(ν)</td>
                  <td>ἐλυόμην / ἐλύετο</td>
                </tr>
                <tr>
                  <td className="case-col">Future</td>
                  <td style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem" }}>Future time (-σ-)</td>
                  <td>λύσω / λύσει</td>
                  <td>λύσομαι / λυθήσεται</td>
                </tr>
                <tr>
                  <td className="case-col">Aorist</td>
                  <td style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem" }}>Whole / simple event (past in Ind.)</td>
                  <td>ἔλυσα / ἔλυσε(ν)</td>
                  <td>ἐλυσάμην / ἐλύθη</td>
                </tr>
                <tr>
                  <td className="case-col">Perfect</td>
                  <td style={{ fontFamily: "var(--font-ui)", fontSize: "0.78rem" }}>Completed with lasting result (λε-)</td>
                  <td>λέλυκα / λέλυκε(ν)</td>
                  <td>λέλυμαι / λέλυται</td>
                </tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>Verb <span style={{ fontFamily: greekFontFamily }}>εἰμί</span> (&ldquo;to be&rdquo; — 2,456× in NT)</h4>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Person</th>
                  <th>Present (am / is / are)</th>
                  <th>Imperfect (was / were)</th>
                  <th>Future (will be)</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col">1st Sg</td><td>εἰμί</td><td>ἤμην</td><td>ἔσομαι</td></tr>
                <tr><td className="case-col">2nd Sg</td><td>εἶ</td><td>ἦς</td><td>ἔσῃ</td></tr>
                <tr><td className="case-col">3rd Sg</td><td>ἐστίν</td><td>ἦν</td><td>ἔσται</td></tr>
                <tr><td className="case-col">1st Pl</td><td>ἐσμέν</td><td>ἦμεν</td><td>ἐσόμεθα</td></tr>
                <tr><td className="case-col">2nd Pl</td><td>ἐστέ</td><td>ἦτε</td><td>ἔσεσθε</td></tr>
                <tr><td className="case-col">3rd Pl</td><td>εἰσίν</td><td>ἦσαν</td><td>ἔσονται</td></tr>
              </tbody>
            </table>
          </div>
        )}

        {section === "irregulars" && (
          <div className="grammar-card">
            <h4>Core Irregular &amp; -μι Verbs (Principal Parts)</h4>
            <p className="grammar-lead">
              The most frequent NT verbs often change stems across tenses (suppletion or 2nd Aorist). Click <strong>Paradigm</strong> on any verb in the Dictionary or Word Card to inspect its full conjugated tables.
            </p>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Present</th>
                  <th>Future</th>
                  <th>Aorist</th>
                  <th>Perfect</th>
                  <th>Aor. Pass.</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(IRREGULAR_VERBS).slice(0, 18).map((v) => (
                  <tr key={v.lemma}>
                    <td className="case-col" style={{ fontFamily: greekFontFamily }}>{v.principalParts[0]}</td>
                    <td>{v.principalParts[1]}</td>
                    <td>{v.principalParts[2]}</td>
                    <td>{v.principalParts[3]}</td>
                    <td>{v.principalParts[5]}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>Key Irregular Nouns, Adjectives &amp; Pronouns</h4>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Lemma</th>
                  <th>Nominative Sg.</th>
                  <th>Genitive Sg.</th>
                  <th>Dative Sg.</th>
                  <th>Accusative Sg.</th>
                </tr>
              </thead>
              <tbody>
                {Object.values(IRREGULAR_NOUNS).map((n) => (
                  <tr key={n.lemma}>
                    <td className="case-col" style={{ fontFamily: greekFontFamily }}>{n.lemma}</td>
                    <td>{n.rows[0]?.cells[0] ?? "—"}</td>
                    <td>{n.rows[1]?.cells[0] ?? "—"}</td>
                    <td>{n.rows[2]?.cells[0] ?? "—"}</td>
                    <td>{n.rows[3]?.cells[0] ?? "—"}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {section === "prepositions" && (
          <div className="grammar-card">
            <h4>Prepositions &amp; How Cases Shift Their Meaning</h4>
            <p className="grammar-lead">
              Many Greek prepositions change meaning depending on whether their object is in the <strong>Genitive</strong>,{" "}
              <strong>Dative</strong>, or <strong>Accusative</strong> case.
            </p>
            <table className="article-table">
              <thead>
                <tr>
                  <th>Preposition</th>
                  <th>+ Genitive</th>
                  <th>+ Dative</th>
                  <th>+ Accusative</th>
                </tr>
              </thead>
              <tbody>
                {[
                  ["διά", "through, by means of", "—", "because of, on account of"],
                  ["κατά", "down from, against", "—", "according to, throughout"],
                  ["μετά", "with", "—", "after"],
                  ["παρά", "from (a person)", "beside, with", "alongside, beyond"],
                  ["περί", "concerning, about", "—", "around"],
                  ["ὑπέρ", "on behalf of, for", "—", "above, beyond"],
                  ["ὑπό", "by (agent of passive)", "—", "under"],
                  ["ἐπί", "on, over, in the time of", "on, upon, at", "onto, against, for"],
                  ["πρός", "for the sake of (rare)", "at, near", "to, toward, with (Jn 1:1)"],
                  ["ἐν", "—", "in, on, among, by", "—"],
                  ["εἰς", "—", "—", "into, toward, for"],
                  ["ἐκ / ἐξ", "out of, from", "—", "—"],
                  ["ἀπό", "from, away from", "—", "—"],
                ].map(([prep, gen, dat, acc]) => (
                  <tr key={prep}>
                    <td style={{ fontFamily: greekFontFamily, fontWeight: 600 }}>{prep}</td>
                    <td>{gen}</td>
                    <td>{dat}</td>
                    <td>{acc}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {section === "syntax" && (
          <div className="grammar-card">
            <h4>Negations, Discourse Conjunctions &amp; Conditionals</h4>
            <table className="article-table">
              <thead>
                <tr>
                  <th>Pattern</th>
                  <th>Greek</th>
                  <th>Meaning &amp; Usage</th>
                </tr>
              </thead>
              <tbody>
                <tr>
                  <td className="case-col">Indicative Negation</td>
                  <td style={{ fontFamily: greekFontFamily }}>οὐ / οὐκ / οὐχ</td>
                  <td>Standard &ldquo;not&rdquo; with Indicative statements of fact</td>
                </tr>
                <tr>
                  <td className="case-col">Non-Indic. Negation</td>
                  <td style={{ fontFamily: greekFontFamily }}>μή</td>
                  <td>&ldquo;not&rdquo; with Subjunctive, Imperative, Infinitive, Participle</td>
                </tr>
                <tr>
                  <td className="case-col">Emphatic Negation</td>
                  <td style={{ fontFamily: greekFontFamily }}>οὐ μή + Aor. Subj.</td>
                  <td>&ldquo;by no means! never!&rdquo; (strongest Greek denial)</td>
                </tr>
                <tr>
                  <td className="case-col">1st Class Conditional</td>
                  <td style={{ fontFamily: greekFontFamily }}>εἰ + Indicative</td>
                  <td>&ldquo;if (assumed true for argument)&rdquo;</td>
                </tr>
                <tr>
                  <td className="case-col">2nd Class (Contrary)</td>
                  <td style={{ fontFamily: greekFontFamily }}>εἰ + Past Ind. … ἄν</td>
                  <td>&ldquo;if X had been (but is not), Y would have been&rdquo;</td>
                </tr>
                <tr>
                  <td className="case-col">3rd Class (General)</td>
                  <td style={{ fontFamily: greekFontFamily }}>ἐάν + Subjunctive</td>
                  <td>&ldquo;if / whenever&rdquo; (probable or general condition)</td>
                </tr>
                <tr>
                  <td className="case-col">Core Conjunctions</td>
                  <td style={{ fontFamily: greekFontFamily }}>γάρ · οὖν · δέ · ἀλλά · ὅτι · ἵνα · ὥστε · μέν…δέ</td>
                  <td>for · therefore · but/and · but rather · that/because · in order that · so that · on one hand…on the other</td>
                </tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>Adjective Comparison (Comparative &amp; Superlative)</h4>
            <p className="grammar-lead">
              Regular adjectives add <span style={{ fontFamily: greekFontFamily }}>-τερος, -α, -ον</span> (comparative) and <span style={{ fontFamily: greekFontFamily }}>-τατος, -η, -ον</span> (superlative). Key irregulars:
            </p>
            <table className="article-table" style={{ fontFamily: greekFontFamily }}>
              <thead>
                <tr>
                  <th>Positive</th>
                  <th>Comparative</th>
                  <th>Superlative</th>
                  <th>Meaning</th>
                </tr>
              </thead>
              <tbody>
                <tr><td className="case-col" style={{ fontFamily: greekFontFamily }}>ἀγαθός</td><td>κρείσσων / βελτίων</td><td>κράτιστος</td><td style={{ fontFamily: "var(--font-ui)" }}>good → better → best</td></tr>
                <tr><td className="case-col" style={{ fontFamily: greekFontFamily }}>μέγας</td><td>μείζων</td><td>μέγιστος</td><td style={{ fontFamily: "var(--font-ui)" }}>great → greater → greatest</td></tr>
                <tr><td className="case-col" style={{ fontFamily: greekFontFamily }}>πολύς</td><td>πλείων / πλέων</td><td>πλεῖστος</td><td style={{ fontFamily: "var(--font-ui)" }}>much/many → more → most</td></tr>
                <tr><td className="case-col" style={{ fontFamily: greekFontFamily }}>μικρός</td><td>ἐλάσσων / μικρότερος</td><td>ἐλάχιστος</td><td style={{ fontFamily: "var(--font-ui)" }}>small → less → least</td></tr>
                <tr><td className="case-col" style={{ fontFamily: greekFontFamily }}>κακός</td><td>χείρων</td><td>—</td><td style={{ fontFamily: "var(--font-ui)" }}>bad → worse</td></tr>
              </tbody>
            </table>

            <h4 style={{ marginTop: 14 }}>Declined Cardinal Numerals (1–4)</h4>
            <p className="grammar-note">
              Only <strong>1–4</strong> decline in Koine Greek (<span style={{ fontFamily: greekFontFamily }}>εἷς/μία/ἕν</span>, <span style={{ fontFamily: greekFontFamily }}>δύο/δυσί</span>, <span style={{ fontFamily: greekFontFamily }}>τρεῖς/τρία/τριῶν/τρισί</span>, <span style={{ fontFamily: greekFontFamily }}>τέσσαρες/τέσσαρα/τεσσάρων/τέσσαρσι</span>); 5–100 (<span style={{ fontFamily: greekFontFamily }}>πέντε, ἕξ, ἑπτά, ὀκτώ, ἐννέα, δέκα, δώδεκα…</span>) are indeclinable.
            </p>
          </div>
        )}

        <div className="grammar-refs-footer">
          <strong>Scholarly Grammar References (Public Domain &amp; Open):</strong>{" "}
          H. W. Smyth, <em>A Greek Grammar for Colleges</em> (New York: American Book Co., 1920; Public Domain,{" "}
          <a href="https://www.perseus.tufts.edu/hopper/text?doc=Perseus:text:1999.04.0007" target="_blank" rel="noopener noreferrer">Perseus</a>) ·{" "}
          A. T. Robertson, <em>A Grammar of the Greek New Testament in the Light of Historical Research</em> (3rd ed., 1919; Public Domain) ·{" "}
          F. Blass &amp; A. Debrunner, <em>Grammatik des neutestamentlichen Griechisch</em> (1896–1913; Public Domain) ·{" "}
          Morphological tagging standard: <em>MorphGNT SBLGNT</em> (CC BY-SA 3.0). Paradigm summaries compiled freshly for KoineVox.
        </div>
      </div>
    </div>
  );
}
