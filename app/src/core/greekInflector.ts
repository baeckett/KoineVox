/**
 * Live Koine Greek Inflector & Irregular Paradigm Engine.
 *
 * Generates actual conjugated verb forms (regular -ω, contract -άω/-έω/-όω,
 * deponent -ομαι, -μι verbs, and ~40 core irregular/suppletive NT verbs with
 * Principal Parts) and actual declined noun/adjective/pronoun forms (1st/2nd/3rd
 * declension + irregular stems like πατήρ, ἀνήρ, γυνή, ὕδωρ, πᾶς, πολύς, μέγας).
 */

import type { ParadigmId, ParadigmTableSpec } from "./grammarParadigms";

export interface IrregularVerbSpec {
  lemma: string;
  label: string; // e.g. "Suppletive / 2nd Aorist" or "-μι Verb"
  principalParts: [pres: string, fut: string, aor: string, perfAct: string, perfMP: string, aorPass: string];
  presAct?: string[]; // 6 forms: 1s,2s,3s,1p,2p,3p
  presMP?: string[];
  impfAct?: string[];
  impfMP?: string[];
  futAct?: string[];
  aorAct?: string[];
  aorMid?: string[];
  aorPass?: string[];
  perfAct?: string[];
  subjAct?: string[];
  impAct?: string[]; // 4 forms: 2s,3s,2p,3p
  inf?: [presA: string, aorA: string, perfA: string];
  part?: [presA: string, aorA: string, perfA: string];
  note?: string;
}

export interface IrregularNounSpec {
  lemma: string;
  title: string;
  columns: string[];
  rows: { label: string; cells: string[] }[];
  note?: string;
}

/** ~38 core irregular, suppletive, and -μι NT verbs with scholarly Principal Parts. */
export const IRREGULAR_VERBS: Record<string, IrregularVerbSpec> = {
  εἰμί: {
    lemma: "εἰμί",
    label: "Irregular -μι Verb (“to be”)",
    principalParts: ["εἰμί", "ἔσομαι", "—", "—", "—", "—"],
    presAct: ["εἰμί", "εἶ", "ἐστίν", "ἐσμέν", "ἐστέ", "εἰσίν"],
    impfAct: ["ἤμην", "ἦς", "ἦν", "ἦμεν", "ἦτε", "ἦσαν"],
    futAct: ["ἔσομαι", "ἔσῃ", "ἔσται", "ἐσόμεθα", "ἔσεσθε", "ἔσονται"],
    subjAct: ["ὦ", "ᾖς", "ᾖ", "ὦμεν", "ἦτε", "ὦσιν"],
    impAct: ["ἴσθι", "ἔστω", "ἔστε", "ἔστωσαν"],
    inf: ["εἶναι", "—", "—"],
    part: ["ὤν, οὖσα, ὄν", "—", "—"],
    note: "Most frequent verb in the NT (2,456×). Has no Aorist or Perfect (suppleted by γίνομαι).",
  },
  δίδωμι: {
    lemma: "δίδωμι",
    label: "-μι Verb (“to give”)",
    principalParts: ["δίδωμι", "δώσω", "ἔδωκα", "δέδωκα", "δέδομαι", "ἐδόθην"],
    presAct: ["δίδωμι", "δίδως", "δίδωσιν", "δίδομεν", "δίδοτε", "διδόασιν"],
    presMP: ["δίδομαι", "δίδοσαι", "δίδοται", "διδόμεθα", "δίδοσθε", "δίδονται"],
    impfAct: ["ἐδίδουν", "ἐδίδους", "ἐδίδου", "ἐδίδομεν", "ἐδίδοτε", "ἐδίδοσαν"],
    futAct: ["δώσω", "δώσεις", "δώσει", "δώσομεν", "δώσετε", "δώσουσιν"],
    aorAct: ["ἔδωκα", "ἔδωκας", "ἔδωκεν", "ἐδώκαμεν", "ἐδώκατε", "ἔδωκαν"],
    aorPass: ["ἐδόθην", "ἐδόθης", "ἐδόθη", "ἐδόθημεν", "ἐδόθητε", "ἐδόθησαν"],
    perfAct: ["δέδωκα", "δέδωκας", "δέδωκεν", "δεδώκαμεν", "δεδώκατε", "δέδωκαν"],
    subjAct: ["διδῶ / δῶ", "διδῷς / δῷς", "διδῷ / δῷ", "διδῶμεν / δῶμεν", "διδῶτε / δῶτε", "διδῶσιν / δῶσιν"],
    impAct: ["δίδου / δός", "διδότω / δότω", "δίδοτε / δότε", "διδότωσαν / δότωσαν"],
    inf: ["διδόναι", "δοῦναι", "δεδωκέναι"],
    part: ["διδούς, -οῦσα, -όν", "δούς, δοῦσα, δόν", "δεδωκώς"],
    note: "Classic -μι verb with κ-aorist (ἔδωκα) and reduplicated present stem (δι-δο-).",
  },
  τίθημι: {
    lemma: "τίθημι",
    label: "-μι Verb (“to put, place”)",
    principalParts: ["τίθημι", "θήσω", "ἔθηκα", "τέθεικα", "τέθειμαι", "ἐτέθην"],
    presAct: ["τίθημι", "τίθης", "τίθησιν", "τίθεμεν", "τίθετε", "τιθέασιν"],
    impfAct: ["ἐτίθην", "ἐτίθεις", "ἐτίθει", "ἐτίθεμεν", "ἐτίθετε", "ἐτίθεσαν"],
    futAct: ["θήσω", "θήσεις", "θήσει", "θήσομεν", "θήσετε", "θήσουσιν"],
    aorAct: ["ἔθηκα", "ἔθηκας", "ἔθηκεν", "ἐθήκαμεν", "ἐθήκατε", "ἔθηκαν"],
    aorMid: ["ἐθέμην", "ἔθου", "ἔθετο", "ἐθέμεθα", "ἔθεσθε", "ἔθεντο"],
    aorPass: ["ἐτέθην", "ἐτέθης", "ἐτέθη", "ἐτέθημεν", "ἐτέθητε", "ἐτέθησαν"],
    inf: ["τιθέναι", "θεῖναι", "τεθεικέναι"],
    part: ["τιθείς, -εῖσα, -έν", "θείς, θεῖσα, θέν", "τεθεικώς"],
  },
  ἵστημι: {
    lemma: "ἵστημι",
    label: "-μι Verb (“to stand, set”)",
    principalParts: ["ἵστημι", "στήσω", "ἔστησα / ἔστην", "ἕστηκα", "—", "ἐστάθην"],
    presAct: ["ἵστημι", "ἵστης", "ἵστησιν", "ἵσταμεν", "ἵστατε", "ἱστᾶσιν"],
    aorAct: ["ἔστησα / ἔστην", "ἔστησας / ἔστης", "ἔστησεν / ἔστη", "ἐστήσαμεν / ἔστημεν", "ἐστήσατε / ἔστητε", "ἔστησαν"],
    perfAct: ["ἕστηκα", "ἕστηκας", "ἕστηκεν", "ἑστήκαμεν", "ἑστήκατε", "ἑστήκασιν"],
    inf: ["ἱστάναι", "στῆσαι / στῆναι", "ἑστηκέναι"],
    part: ["ἱστάς", "στήσας / στάς", "ἑστώς, -ῶσα, -ός"],
    note: "1st Aorist (ἔστησα) is transitive (“set up”); 2nd Aorist (ἔστην) & Perfect (ἕστηκα) are intransitive (“stood / stand”).",
  },
  ἀφίημι: {
    lemma: "ἀφίημι",
    label: "-μι Verb (“to forgive, leave”)",
    principalParts: ["ἀφίημι", "ἀφήσω", "ἀφῆκα", "—", "ἀφέωνται", "ἀφέθην"],
    presAct: ["ἀφίημι", "ἀφίεις", "ἀφίησιν", "ἀφίεμεν", "ἀφίετε", "ἀφίουσιν"],
    aorAct: ["ἀφῆκα", "ἀφῆκας", "ἀφῆκεν", "ἀφήκαμεν", "ἀφήκατε", "ἀφῆκαν"],
    aorPass: ["ἀφέθην", "ἀφέθης", "ἀφέθη", "ἀφέθημεν", "ἀφέθητε", "ἀφέθησαν"],
    impAct: ["ἄφες", "ἀφέτω", "ἄφετε", "ἀφέτωσαν"],
    inf: ["ἀφιέναι", "ἀφεῖναι", "—"],
    part: ["ἀφιείς", "ἀφείς", "—"],
  },
  φημί: {
    lemma: "φημί",
    label: "-μι Verb (“to say, affirm”)",
    principalParts: ["φημί", "—", "ἔφη", "—", "—", "—"],
    presAct: ["φημί", "φῄς", "φησίν", "φαμέν", "φατέ", "φασίν"],
    impfAct: ["ἔφην", "ἔφης", "ἔφη", "ἔφαμεν", "ἔφατε", "ἔφασαν"],
    inf: ["φάναι", "—", "—"],
    part: ["φάσκων", "—", "—"],
  },
  λέγω: {
    lemma: "λέγω",
    label: "Suppletive Irregular (“to say, speak”)",
    principalParts: ["λέγω", "ἐρῶ", "εἶπον", "εἴρηκα", "εἴρημαι", "ἐρρέθην"],
    presAct: ["λέγω", "λέγεις", "λέγει", "λέγομεν", "λέγετε", "λέγουσιν"],
    impfAct: ["ἔλεγον", "ἔλεγες", "ἔλεγεν", "ἐλέγομεν", "ἐλέγετε", "ἔλεγον"],
    futAct: ["ἐρῶ", "ἐρεῖς", "ἐρεῖ", "ἐροῦμεν", "ἐρεῖτε", "ἐροῦσιν"],
    aorAct: ["εἶπον", "εἶπας", "εἶπεν", "εἴπαμεν", "εἴπατε", "εἶπον / εἶπαν"],
    perfAct: ["εἴρηκα", "εἴρηκας", "εἴρηκεν", "εἰρήκαμεν", "εἰρήκατε", "εἴρηκαν"],
    aorPass: ["ἐρρέθην", "ἐρρέθης", "ἐρρέθη", "ἐρρέθημεν", "ἐρρέθητε", "ἐρρέθησαν"],
    subjAct: ["λέγω / εἴπω", "λέγῃς / εἴπῃς", "λέγῃ / εἴπῃ", "λέγωμεν / εἴπωμεν", "λέγητε / εἴπητε", "λέγωσιν / εἴπωσιν"],
    impAct: ["λέγε / εἰπέ", "λεγέτω / εἰπάτω", "λέγετε / εἴπατε", "λεγέτωσαν / εἰπάτωσαν"],
    inf: ["λέγειν", "εἰπεῖν", "εἰρηκέναι"],
    part: ["λέγων, -ουσα, -ον", "εἰπών, -οῦσα, -όν", "εἰρηκώς"],
    note: "Three different historical roots supply its tenses: λεγ- (Present), ἐρ- (Future/Perf), εἰπ- (Aorist).",
  },
  ἔρχομαι: {
    lemma: "ἔρχομαι",
    label: "Suppletive Deponent (“to come, go”)",
    principalParts: ["ἔρχομαι", "ἐλεύσομαι", "ἦλθον", "ἐλήλυθα", "—", "—"],
    presMP: ["ἔρχομαι", "ἔρχῃ", "ἔρχεται", "ἐρχόμεθα", "ἔρχεσθε", "ἔρχονται"],
    impfMP: ["ἠρχόμην", "ἤρχου", "ἤρχετο", "ἠρχόμεθα", "ἤρχεσθε", "ἤρχοντο"],
    futAct: ["ἐλεύσομαι", "ἐλεύσῃ", "ἐλεύσεται", "ἐλευσόμεθα", "ἐλεύσεσθε", "ἐλεύσονται"],
    aorAct: ["ἦλθον", "ἦλθες", "ἦλθεν", "ἤλθομεν", "ἤλθετε", "ἦλθον / ἦλθαν"],
    perfAct: ["ἐλήλυθα", "ἐλήλυθας", "ἐλήλυθεν", "ἐληλύθαμεν", "ἐληλύθατε", "ἐληλύθασιν"],
    subjAct: ["ἔλθω", "ἔλθῃς", "ἔλθῃ", "ἔλθωμεν", "ἔλθητε", "ἔλθωσιν"],
    impAct: ["ἔρχου / ἐλθέ", "ἐρχέσθω / ἐλθέτω", "ἔρχεσθε / ἔλθετε", "ἐρχέσθωσαν"],
    inf: ["ἔρχεσθαι", "ἐλθεῖν", "ἐληλυθέναι"],
    part: ["ἐρχόμενος, -η, -ον", "ἐλθών, -οῦσα, -όν", "ἐληλυθώς"],
    note: "Present is deponent (ἔρχομαι); Future/Aorist/Perfect use the root ἐλ(ευ)θ- (ἦλθον, ἐλήλυθα).",
  },
  ὁράω: {
    lemma: "ὁράω",
    label: "Suppletive Irregular (“to see”)",
    principalParts: ["ὁράω", "ὄψομαι", "εἶδον", "ἑώρακα", "—", "ὤφθην"],
    presAct: ["ὁρῶ", "ὁρᾷς", "ὁρᾷ", "ὁρῶμεν", "ὁρᾶτε", "ὁρῶσιν"],
    futAct: ["ὄψομαι", "ὄψῃ", "ὄψεται", "ὀψόμεθα", "ὄψεσθε", "ὄψονται"],
    aorAct: ["εἶδον", "εἶδες", "εἶδεν", "εἴδομεν", "εἴδετε", "εἶδον / εἶδαν"],
    perfAct: ["ἑώρακα", "ἑώρακας", "ἑώρακεν", "ἑωράκαμεν", "ἑωράκατε", "ἑωράκασιν"],
    aorPass: ["ὤφθην", "ὤφθης", "ὤφθη", "ὤφθημεν", "ὤφθητε", "ὤφθησαν"],
    subjAct: ["ἴδω", "ἴδῃς", "ἴδῃ", "ἴδωμεν", "ἴδητε", "ἴδωσιν"],
    impAct: ["ἴδε", "ἰδέτω", "ἴδετε", "ἰδέτωσαν"],
    inf: ["ὁρᾶν", "ἰδεῖν", "ἑωρακέναι"],
    part: ["ὁρῶν", "ἰδών, ἰδοῦσα, ἰδόν", "ἑωρακώς"],
    note: "Three roots: ὁρα- (Present/Perfect), ὀπ- (Future ὄψομαι / Aorist Pass ὤφθην), ἰδ- (Aorist εἶδον).",
  },
  γίνομαι: {
    lemma: "γίνομαι",
    label: "Irregular Deponent (“to become, happen”)",
    principalParts: ["γίνομαι", "γενήσομαι", "ἐγενόμην", "γέγονα", "γεγένημαι", "ἐγενήθην"],
    presMP: ["γίνομαι", "γίνῃ", "γίνεται", "γινόμεθα", "γίνεσθε", "γίνονται"],
    impfMP: ["ἐγινόμην", "ἐγίνου", "ἐγίνετο", "ἐγινόμεθα", "ἐγίνεσθε", "ἐγίνοντο"],
    futAct: ["γενήσομαι", "γενήσῃ", "γενήσεται", "γενησόμεθα", "γενήσεσθε", "γενήσονται"],
    aorMid: ["ἐγενόμην", "ἐγένου", "ἐγένετο", "ἐγενόμεθα", "ἐγένεσθε", "ἐγένοντο"],
    perfAct: ["γέγονα", "γέγονας", "γέγονεν", "γεγόναμεν", "γεγόνατε", "γεγόνασιν"],
    aorPass: ["ἐγενήθην", "ἐγενήθης", "ἐγενήθη", "ἐγενήθημεν", "ἐγενήθητε", "ἐγενήθησαν"],
    inf: ["γίνεσθαι", "γενέσθαι", "γεγονέναι"],
    part: ["γινόμενος", "γενόμενος", "γεγονώς"],
  },
  οἶδα: {
    lemma: "οἶδα",
    label: "Perfect-for-Present Irregular (“to know”)",
    principalParts: ["οἶδα", "εἰδήσω", "—", "οἶδα (Pres. meaning)", "—", "—"],
    presAct: ["οἶδα", "οἶδας", "οἶδεν", "οἴδαμεν", "οἴδατε", "οἴδασιν"],
    impfAct: ["ᾔδειν", "ᾔδεις", "ᾔδει", "ᾔδειμεν", "ᾔδειτε", "ᾔδεισαν"],
    subjAct: ["εἰδῶ", "εἰδῇς", "εἰδῇ", "εἰδῶμεν", "εἰδῆτε", "εἰδῶσιν"],
    inf: ["εἰδέναι", "—", "—"],
    part: ["εἰδώς, εἰδυῖα, εἰδός", "—", "—"],
    note: "Perfect in form (from *εἴδω, “I have seen”), but Present in meaning (“I know”); Pluperfect ᾔδειν means “I knew”.",
  },
  δύναμαι: {
    lemma: "δύναμαι",
    label: "Deponent Irregular (“to be able, can”)",
    principalParts: ["δύναμαι", "δυνήσομαι", "—", "—", "—", "ἠδυνήθην"],
    presMP: ["δύναμαι", "δύνασαι / δύνῃ", "δύναται", "δυνάμεθα", "δύνασθε", "δύνανται"],
    impfMP: ["ἐδυνάμην", "ἐδύνω", "ἐδύνατο", "ἐδυνάμεθα", "ἐδύνασθε", "ἐδύναντο"],
    futAct: ["δυνήσομαι", "δυνήσῃ", "δυνήσεται", "δυνησόμεθα", "δυνήσεσθε", "δυνήσονται"],
    aorPass: ["ἠδυνήθην", "ἠδυνήθης", "ἠδυνήθη", "ἠδυνήθημεν", "ἠδυνήθητε", "ἠδυνήθησαν"],
    inf: ["δύνασθαι", "δυνηθῆναι", "—"],
    part: ["δυνάμενος, -η, -ον", "—", "—"],
  },
  λαμβάνω: {
    lemma: "λαμβάνω",
    label: "2nd Aorist Irregular (“to take, receive”)",
    principalParts: ["λαμβάνω", "λήμψομαι", "ἔλαβον", "εἴληφα", "—", "ἐλήμφθην"],
    aorAct: ["ἔλαβον", "ἔλαβες", "ἔλαβεν", "ἐλάβομεν", "ἐλάβετε", "ἔλαβον"],
    inf: ["λαμβάνειν", "λαβεῖν", "εἰληφέναι"],
    part: ["λαμβάνων", "λαβών, -οῦσα, -όν", "εἰληφώς"],
  },
  γινώσκω: {
    lemma: "γινώσκω",
    label: "Root Aorist Irregular (“to know”)",
    principalParts: ["γινώσκω", "γνώσομαι", "ἔγνων", "ἔγνωκα", "ἔγνωσμαι", "ἐγνώσθην"],
    aorAct: ["ἔγνων", "ἔγνως", "ἔγνω", "ἔγνωμεν", "ἔγνωτε", "ἔγνωσαν"],
    perfAct: ["ἔγνωκα", "ἔγνωκας", "ἔγνωκεν", "ἐγνώκαμεν", "ἐγνώκατε", "ἐγνώκασιν"],
    inf: ["γινώσκειν", "γνῶναι", "ἐγνωκέναι"],
    part: ["γινώσκων", "γνούς, γνοῦσα, γνόν", "ἐγνωκώς"],
  },
  φέρω: {
    lemma: "φέρω",
    label: "Suppletive Irregular (“to bear, bring”)",
    principalParts: ["φέρω", "οἴσω", "ἤνεγκα / ἤνεγκον", "ἐνήνοχα", "—", "ἠνέχθην"],
    aorAct: ["ἤνεγκα", "ἤνεγκας", "ἤνεγκεν", "ἠνέγκαμεν", "ἠνέγκατε", "ἤνεγκαν"],
    inf: ["φέρειν", "ἐνεγκεῖν", "—"],
    part: ["φέρων", "ἐνέγκας", "—"],
  },
  ἐσθίω: {
    lemma: "ἐσθίω",
    label: "Suppletive Irregular (“to eat”)",
    principalParts: ["ἐσθίω", "φάγομαι", "ἔφαγον", "—", "—", "—"],
    aorAct: ["ἔφαγον", "ἔφαγες", "ἔφαγεν", "ἐφάγομεν", "ἐφάγετε", "ἔφαγον"],
    inf: ["ἐσθίειν", "φαγεῖν", "—"],
    part: ["ἐσθίων", "φαγών", "—"],
  },
  πίνω: {
    lemma: "πίνω",
    label: "2nd Aorist Irregular (“to drink”)",
    principalParts: ["πίνω", "πίομαι", "ἔπιον", "πέπωκα", "—", "ἐπόθην"],
    aorAct: ["ἔπιον", "ἔπιες", "ἔπιεν", "ἐπίομεν", "ἐπίετε", "ἔπιον"],
    inf: ["πίνειν", "πιεῖν", "—"],
    part: ["πίνων", "πιών", "—"],
  },
  εὑρίσκω: {
    lemma: "εὑρίσκω",
    label: "2nd Aorist Irregular (“to find”)",
    principalParts: ["εὑρίσκω", "εὑρήσω", "εὗρον", "εὕρηκα", "—", "εὑρέθην"],
    aorAct: ["εὗρον", "εὗρες", "εὗρεν", "εὕρομεν", "εὕρετε", "εὗρον / εὗραν"],
    inf: ["εὑρίσκειν", "εὑρεῖν", "εὑρηκέναι"],
    part: ["εὑρίσκων", "εὑρών", "εὑρηκώς"],
  },
  βάλλω: {
    lemma: "βάλλω",
    label: "Liquid / 2nd Aorist (“to throw, cast”)",
    principalParts: ["βάλλω", "βαλῶ", "ἔβαλον", "βέβληκα", "βέβλημαι", "ἐβλήθην"],
    aorAct: ["ἔβαλον", "ἔβαλες", "ἔβαλεν", "ἐβάλομεν", "ἐβάλετε", "ἔβαλον"],
    inf: ["βάλλειν", "βαλεῖν", "βεβληκέναι"],
    part: ["βάλλων", "βαλών", "βεβληκώς"],
  },
  ἔχω: {
    lemma: "ἔχω",
    label: "Irregular Stem (“to have, hold”)",
    principalParts: ["ἔχω", "ἕξω", "ἔσχον", "ἔσχηκα", "—", "—"],
    impfAct: ["εἶχον", "εἶχες", "εἶχεν", "εἴχομεν", "εἴχετε", "εἶχον"],
    aorAct: ["ἔσχον", "ἔσχες", "ἔσχεν", "ἔσχομεν", "ἔσχετε", "ἔσχον"],
    inf: ["ἔχειν", "σχεῖν", "—"],
    part: ["ἔχων", "σχών", "—"],
    note: "Imperfect augments to εἶχον; Aorist stem is σχ- (ἔσχον).",
  },
  ζάω: {
    lemma: "ζάω",
    label: "η-Contract Irregular (“to live”)",
    principalParts: ["ζῶ", "ζήσω / ζήσομαι", "ἔζησα", "—", "—", "—"],
    presAct: ["ζῶ", "ζῇς", "ζῇ", "ζῶμεν", "ζῆτε", "ζῶσιν"],
    inf: ["ζῆν", "ζῆσαι", "—"],
    part: ["ζῶν, ζῶσα, ζῶν", "ζήσας", "—"],
    note: "Contracts α+ε/ει to η/ῃ (ζῇ, ζῆν) instead of α.",
  },
  ἄγω: {
    lemma: "ἄγω",
    label: "Reduplicated 2nd Aorist (“to lead”)",
    principalParts: ["ἄγω", "ἄξω", "ἤγαγον", "—", "—", "ἤχθην"],
    aorAct: ["ἤγαγον", "ἤγαγες", "ἤγαγεν", "ἠγάγομεν", "ἠγάγετε", "ἤγαγον"],
    inf: ["ἄγειν", "ἀγαγεῖν", "—"],
    part: ["ἄγων", "ἀγαγών", "—"],
  },
  αἴρω: {
    lemma: "αἴρω",
    label: "Liquid Verb (“to lift, take away”)",
    principalParts: ["αἴρω", "ἀρῶ", "ἦρα", "ἦρκα", "ἦρμαι", "ἤρθην"],
    aorAct: ["ἦρα", "ἦρας", "ἦρεν", "ἤραμεν", "ἤρατε", "ἦραν"],
  },
  ἀποθνῄσκω: {
    lemma: "ἀποθνῄσκω",
    label: "2nd Aorist Irregular (“to die”)",
    principalParts: ["ἀποθνῄσκω", "ἀποθανοῦμαι", "ἀπέθανον", "τέθνηκα", "—", "—"],
    aorAct: ["ἀπέθανον", "ἀπέθανες", "ἀπέθανεν", "ἀπεθάνομεν", "ἀπεθάνετε", "ἀπέθανον"],
    inf: ["ἀποθνῄσκειν", "ἀποθανεῖν", "τεθνηκέναι"],
    part: ["ἀποθνῄσκων", "ἀποθανών", "τεθνηκώς"],
  },
  ἀποστέλλω: {
    lemma: "ἀποστέλλω",
    label: "Liquid Verb (“to send out”)",
    principalParts: ["ἀποστέλλω", "ἀποστελῶ", "ἀπέστειλα", "ἀπέσταλκα", "ἀπέσταλμαι", "ἀπεστάλην"],
    aorAct: ["ἀπέστειλα", "ἀπέστειλας", "ἀπέστειλεν", "ἀπεστείλαμεν", "ἀπεστείλατε", "ἀπέστειλαν"],
  },
  ἀποκτείνω: {
    lemma: "ἀποκτείνω",
    label: "Liquid Verb (“to kill”)",
    principalParts: ["ἀποκτείνω", "ἀποκτενῶ", "ἀπέκτεινα", "—", "—", "ἀπεκτάνθην"],
    aorAct: ["ἀπέκτεινα", "ἀπέκτεινας", "ἀπέκτεινεν", "ἀπεκτείναμεν", "ἀπεκτείνατε", "ἀπέκτειναν"],
  },
  ἐγείρω: {
    lemma: "ἐγείρω",
    label: "Liquid Verb (“to raise, wake”)",
    principalParts: ["ἐγείρω", "ἐγερῶ", "ἤγειρα", "—", "ἐγήγερμαι", "ἠγέρθην"],
    aorPass: ["ἠγέρθην", "ἠγέρθης", "ἠγέρθη", "ἠγέρθημεν", "ἠγέρθητε", "ἠγέρθησαν"],
  },
  μένω: {
    lemma: "μένω",
    label: "Liquid Verb (“to remain, abide”)",
    principalParts: ["μένω", "μενῶ", "ἔμεινα", "μεμένηκα", "—", "—"],
    aorAct: ["ἔμεινα", "ἔμεινας", "ἔμεινεν", "ἐμείναμεν", "ἐμείνατε", "ἔμειναν"],
  },
  πίπτω: {
    lemma: "πίπτω",
    label: "2nd Aorist Irregular (“to fall”)",
    principalParts: ["πίπτω", "πεσοῦμαι", "ἔπεσον / ἔπεσα", "πέπτωκα", "—", "—"],
    aorAct: ["ἔπεσον", "ἔπεσες", "ἔπεσεν", "ἐπέσομεν", "ἐπέσετε", "ἔπεσον / ἔπεσαν"],
  },
  πάσχω: {
    lemma: "πάσχω",
    label: "2nd Aorist Irregular (“to suffer”)",
    principalParts: ["πάσχω", "—", "ἔπαθον", "πέπονθα", "—", "—"],
    aorAct: ["ἔπαθον", "ἔπαθες", "ἔπαθεν", "ἐπάθομεν", "ἐπάθετε", "ἔπαθον"],
  },
  μανθάνω: {
    lemma: "μανθάνω",
    label: "2nd Aorist Irregular (“to learn”)",
    principalParts: ["μανθάνω", "—", "ἔμαθον", "μεμάθηκα", "—", "—"],
    aorAct: ["ἔμαθον", "ἔμαθες", "ἔμαθεν", "ἐμάθομεν", "ἐμάθετε", "ἔμαθον"],
  },
  φεύγω: {
    lemma: "φεύγω",
    label: "2nd Aorist Irregular (“to flee”)",
    principalParts: ["φεύγω", "φεύξομαι", "ἔφυγον", "—", "—", "—"],
    aorAct: ["ἔφυγον", "ἔφυγες", "ἔφυγεν", "ἐφύγομεν", "ἐφύγετε", "ἔφυγον"],
  },
  καλέω: {
    lemma: "καλέω",
    label: "Irregular -έω Contract (“to call”)",
    principalParts: ["καλῶ", "καλέσω", "ἐκάλεσα", "κέκληκα", "κέκλημαι", "ἐκλήθην"],
    note: "Retains short -ε- in Future/Aorist (καλέσω / ἐκάλεσα) instead of lengthening to -η-.",
  },
  ἀκούω: {
    lemma: "ἀκούω",
    label: "Irregular Passive/Perfect (“to hear”)",
    principalParts: ["ἀκούω", "ἀκούσω", "ἤκουσα", "ἀκήκοα", "—", "ἠκούσθην"],
    note: "Takes Attic reduplication in Perfect (ἀκήκοα) and -σθ- in Aorist Passive (ἠκούσθην).",
  },
  ἀποκρίνομαι: {
    lemma: "ἀποκρίνομαι",
    label: "Passive Deponent (“to answer”)",
    principalParts: ["ἀποκρίνομαι", "ἀποκριθήσομαι", "ἀπεκρινάμην", "—", "—", "ἀπεκρίθην"],
    aorMid: ["ἀπεκρινάμην", "ἀπεκρίνω", "ἀπεκρίνατο", "ἀπεκρινάμεθα", "ἀπεκρίνασθε", "ἀπεκρίναντο"],
    note: "In Koine NT Greek, Aorist Passive ἀπεκρίθην (“he answered”) is far more common than Middle ἀπεκρινάμην.",
  },
  θέλω: {
    lemma: "θέλω",
    label: "Irregular Augment/Stem (“to wish, will”)",
    principalParts: ["θέλω", "θελήσω", "ἠθέλησα", "—", "—", "—"],
    note: "Augments with η- (ἠθέλησα) and expands stem to θελη- in Future/Aorist.",
  },
  γράφω: {
    lemma: "γράφω",
    label: "2nd Aorist Passive (“to write”)",
    principalParts: ["γράφω", "γράψω", "ἔγραψα", "γέγραφα", "γέγραμμαι", "ἐγράφην"],
    note: "Takes 2nd Aorist Passive ἐγράφην (without -θ-); Perfect Passive γέγραπται (“it is written”).",
  },
  δέω: {
    lemma: "δέω",
    label: "Irregular -έω Contract (“to bind” / “to ask”)",
    principalParts: ["δέω", "δήσω", "ἔδησα", "δέδεκα", "δέδεμαι", "ἐδέθην / ἐδεήθην"],
    note: "δέω (“bind”) forms ἐδέθην; δέομαι (“ask, pray”) forms ἐδεήθην.",
  },
  κρίνω: {
    lemma: "κρίνω",
    label: "Liquid Verb (“to judge”)",
    principalParts: ["κρίνω", "κρινῶ", "ἔκρινα", "κέκρικα", "κέκριμαι", "ἐκρίθην"],
    note: "Liquid stem loses -σ- in Future (κρινῶ) and drops -ν- in Perfect/Aorist Passive (κέκρικα, ἐκρίθην).",
  },
  σῴζω: {
    lemma: "σῴζω",
    label: "Dental-Stem Verb (“to save, heal”)",
    principalParts: ["σῴζω", "σώσω", "ἔσωσα", "σέσωκα", "σέσωσμαι", "ἐσώθην"],
  },
  διδάσκω: {
    lemma: "διδάσκω",
    label: "Irregular -σκω Verb (“to teach”)",
    principalParts: ["διδάσκω", "διδάξω", "ἐδίδαξα", "—", "—", "ἐδιδάχθην"],
    note: "Stem διδαχ- drops -σκ- outside the Present/Imperfect.",
  },
  κάθημαι: {
    lemma: "κάθημαι",
    label: "Irregular -μαι Deponent (“to sit”)",
    principalParts: ["κάθημαι", "καθήσομαι", "—", "—", "—", "—"],
    presMP: ["κάθημαι", "κάθῃ", "κάθηται", "καθήμεθα", "κάθησθε", "κάθηνται"],
    impfMP: ["ἐκαθήμην", "ἐκάθησο", "ἐκάθητο", "ἐκαθήμεθα", "ἐκάθησθε", "ἐκάθηντο"],
    inf: ["καθῆσθαι", "—", "—"],
    part: ["καθήμενος, -η, -ον", "—", "—"],
  },
  ἀπόλλυμι: {
    lemma: "ἀπόλλυμι",
    label: "-νυμι Verb (“to destroy / perish”)",
    principalParts: ["ἀπόλλυμι", "ἀπολέσω / ἀπολῶ", "ἀπώλεσα / ἀπωλόμην", "ἀπόλωλα", "—", "—"],
    presAct: ["ἀπόλλυμι", "ἀπόλλυς", "ἀπόλλυσιν", "ἀπόλλυμεν", "ἀπόλλυτε", "ἀπολλύασιν"],
    presMP: ["ἀπόλλυμαι", "ἀπόλλυσαι", "ἀπόλλυται", "ἀπολλύμεθα", "ἀπόλλυσθε", "ἀπόλλυνται"],
    aorMid: ["ἀπωλόμην", "ἀπώλου", "ἀπώλετο", "ἀπωλόμεθα", "ἀπώλεσθε", "ἀπώλοντο"],
    inf: ["ἀπολλύναι", "ἀπολέσαι / ἀπολέσθαι", "—"],
    part: ["ἀπολλύς", "ἀπολέσας / ἀπολόμενος", "ἀπολωλώς"],
    note: "Active means “destroy, lose”; Middle (ἀπόλλυμαι / ἀπωλόμην) means “perish”.",
  },
  βαίνω: {
    lemma: "βαίνω",
    label: "Root Aorist Verb (“to go, step” — ἀναβαίνω, καταβαίνω)",
    principalParts: ["βαίνω", "βήσομαι", "ἔβην", "βέβηκα", "—", "—"],
    aorAct: ["ἔβην", "ἔβης", "ἔβη", "ἔβημεν", "ἔβητε", "ἔβησαν"],
    inf: ["βαίνειν", "βῆναι", "βεβηκέναι"],
    part: ["βαίνων", "βάς, βᾶσα, βάν", "βεβηκώς"],
  },
};

/** High-frequency irregular 3rd-declension nouns, adjectives & pronouns with exact forms. */
export const IRREGULAR_NOUNS: Record<string, IrregularNounSpec> = {
  πατήρ: {
    lemma: "πατήρ",
    title: "Irregular 3rd-Declension Noun: πατήρ (“father”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["πατήρ", "πατέρες"] },
      { label: "Gen", cells: ["πατρός", "πατέρων"] },
      { label: "Dat", cells: ["πατρί", "πατράσι(ν)"] },
      { label: "Acc", cells: ["πατέρα", "πατέρας"] },
      { label: "Voc", cells: ["πάτερ", "πατέρες"] },
    ],
    note: "Syncopated stem (πατρ- in Gen/Dat Sg & Dat Pl; πατερ- elsewhere).",
  },
  μήτηρ: {
    lemma: "μήτηρ",
    title: "Irregular 3rd-Declension Noun: μήτηρ (“mother”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["μήτηρ", "μητέρες"] },
      { label: "Gen", cells: ["μητρός", "μητέρων"] },
      { label: "Dat", cells: ["μητρί", "μητράσι(ν)"] },
      { label: "Acc", cells: ["μητέρα", "μητέρας"] },
      { label: "Voc", cells: ["μῆτερ", "μητέρες"] },
    ],
  },
  ἀνήρ: {
    lemma: "ἀνήρ",
    title: "Irregular 3rd-Declension Noun: ἀνήρ (“man, husband”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["ἀνήρ", "ἄνδρες"] },
      { label: "Gen", cells: ["ἀνδρός", "ἀνδρῶν"] },
      { label: "Dat", cells: ["ἀνδρί", "ἀνδράσι(ν)"] },
      { label: "Acc", cells: ["ἄνδρα", "ἄνδρας"] },
      { label: "Voc", cells: ["ἄνερ", "ἄνδρες"] },
    ],
    note: "Inserts epenthetic -δ- between ν and ρ (ἀνδρ-).",
  },
  γυνή: {
    lemma: "γυνή",
    title: "Irregular 3rd-Declension Noun: γυνή (“woman, wife”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["γυνή", "γυναῖκες"] },
      { label: "Gen", cells: ["γυναικός", "γυναικῶν"] },
      { label: "Dat", cells: ["γυναικί", "γυναιξί(ν)"] },
      { label: "Acc", cells: ["γυναῖκα", "γυναῖκας"] },
      { label: "Voc", cells: ["γύναι", "γυναῖκες"] },
    ],
    note: "Oblique cases use the stem γυναικ-.",
  },
  ὕδωρ: {
    lemma: "ὕδωρ",
    title: "Irregular Neuter Noun: ὕδωρ (“water”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["ὕδωρ", "ὕδατα"] },
      { label: "Gen", cells: ["ὕδατος", "ὑδάτων"] },
      { label: "Dat", cells: ["ὕδατι", "ὕδασι(ν)"] },
      { label: "Acc", cells: ["ὕδωρ", "ὕδατα"] },
    ],
    note: "Oblique stem is ὑδατ- (like -μα neuter nouns).",
  },
  χείρ: {
    lemma: "χείρ",
    title: "3rd-Declension Noun: χείρ (“hand”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["χείρ", "χεῖρες"] },
      { label: "Gen", cells: ["χειρός", "χειρῶν"] },
      { label: "Dat", cells: ["χειρί", "χερσί(ν)"] },
      { label: "Acc", cells: ["χεῖρα", "χεῖρας"] },
    ],
  },
  φῶς: {
    lemma: "φῶς",
    title: "3rd-Declension Neuter Noun: φῶς (“light”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["φῶς", "φῶτα"] },
      { label: "Gen", cells: ["φωτός", "φώτων"] },
      { label: "Dat", cells: ["φωτί", "φωσί(ν)"] },
      { label: "Acc", cells: ["φῶς", "φῶτα"] },
    ],
  },
  σάρξ: {
    lemma: "σάρξ",
    title: "3rd-Declension Noun: σάρξ (“flesh”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["σάρξ", "σάρκες"] },
      { label: "Gen", cells: ["σαρκός", "σαρκῶν"] },
      { label: "Dat", cells: ["σαρκί", "σαρξί(ν)"] },
      { label: "Acc", cells: ["σάρκα", "σάρκας"] },
    ],
  },
  πᾶς: {
    lemma: "πᾶς",
    title: "Irregular Adjective: πᾶς, πᾶσα, πᾶν (“all, every”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["πᾶς", "πᾶσα", "πᾶν", "πάντες", "πᾶσαι", "πάντα"] },
      { label: "Gen", cells: ["παντός", "πάσης", "παντός", "πάντων", "πασῶν", "πάντων"] },
      { label: "Dat", cells: ["παντί", "πάσῃ", "παντί", "πᾶσι(ν)", "πάσαις", "πᾶσι(ν)"] },
      { label: "Acc", cells: ["πάντα", "πᾶσαν", "πᾶν", "πάντας", "πάσας", "πάντα"] },
    ],
    note: "3-1-3 adjective (stem παντ- in Masc/Neut; 1st declension in Fem).",
  },
  πολύς: {
    lemma: "πολύς",
    title: "Irregular Adjective: πολύς, πολλή, πολύ (“much, many”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["πολύς", "πολλή", "πολύ", "πολλοί", "πολλαί", "πολλά"] },
      { label: "Gen", cells: ["πολλοῦ", "πολλῆς", "πολλοῦ", "πολλῶν", "πολλῶν", "πολλῶν"] },
      { label: "Dat", cells: ["πολλῷ", "πολλῇ", "πολλῷ", "πολλοῖς", "πολλαῖς", "πολλοῖς"] },
      { label: "Acc", cells: ["πολύν", "πολλήν", "πολύ", "πολλούς", "πολλάς", "πολλά"] },
    ],
  },
  μέγας: {
    lemma: "μέγας",
    title: "Irregular Adjective: μέγας, μεγάλη, μέγα (“great, large”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["μέγας", "μεγάλη", "μέγα", "μεγάλοι", "μεγάλαι", "μεγάλα"] },
      { label: "Gen", cells: ["μεγάλου", "μεγάλης", "μεγάλου", "μεγάλων", "μεγάλων", "μεγάλων"] },
      { label: "Dat", cells: ["μεγάλῳ", "μεγάλῃ", "μεγάλῳ", "μεγάλοις", "μεγάλαις", "μεγάλοις"] },
      { label: "Acc", cells: ["μέγαν", "μεγάλην", "μέγα", "μεγάλους", "μεγάλας", "μεγάλα"] },
    ],
  },
  εἷς: {
    lemma: "εἷς",
    title: "Irregular Numeral: εἷς, μία, ἕν (“one”)",
    columns: ["Masc. Sg.", "Fem. Sg.", "Neut. Sg."],
    rows: [
      { label: "Nom", cells: ["εἷς", "μία", "ἕν"] },
      { label: "Gen", cells: ["ἑνός", "μιᾶς", "ἑνός"] },
      { label: "Dat", cells: ["ἑνί", "μιᾷ", "ἑνί"] },
      { label: "Acc", cells: ["ἕνα", "μίαν", "ἕν"] },
    ],
    note: "οὐδείς / μηδείς (“no one”) follow the exact same declension.",
  },
  δύο: {
    lemma: "δύο",
    title: "Declined Numeral: δύο (“two”)",
    columns: ["Plural (All Genders)"],
    rows: [
      { label: "Nom", cells: ["δύο"] },
      { label: "Gen", cells: ["δύο"] },
      { label: "Dat", cells: ["δυσί(ν)"] },
      { label: "Acc", cells: ["δύο"] },
    ],
    note: "In Koine Greek only 1–4 (εἷς, δύο, τρεῖς, τέσσαρες) decline; 5–100 are indeclinable.",
  },
  τρεῖς: {
    lemma: "τρεῖς",
    title: "Declined Numeral: τρεῖς, τρία (“three”)",
    columns: ["Masc./Fem. Pl.", "Neuter Pl."],
    rows: [
      { label: "Nom", cells: ["τρεῖς", "τρία"] },
      { label: "Gen", cells: ["τριῶν", "τριῶν"] },
      { label: "Dat", cells: ["τρισί(ν)", "τρισί(ν)"] },
      { label: "Acc", cells: ["τρεῖς", "τρία"] },
    ],
  },
  τέσσαρες: {
    lemma: "τέσσαρες",
    title: "Declined Numeral: τέσσαρες, τέσσαρα (“four”)",
    columns: ["Masc./Fem. Pl.", "Neuter Pl."],
    rows: [
      { label: "Nom", cells: ["τέσσαρες", "τέσσαρα"] },
      { label: "Gen", cells: ["τεσσάρων", "τεσσάρων"] },
      { label: "Dat", cells: ["τέσσαρσι(ν)", "τέσσαρσι(ν)"] },
      { label: "Acc", cells: ["τέσσαρας", "τέσσαρα"] },
    ],
  },
  οὗτος: {
    lemma: "οὗτος",
    title: "Demonstrative Pronoun: οὗτος, αὕτη, τοῦτο (“this”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["οὗτος", "αὕτη", "τοῦτο", "οὗτοι", "αὗται", "ταῦτα"] },
      { label: "Gen", cells: ["τούτου", "ταύτης", "τούτου", "τούτων", "τούτων", "τούτων"] },
      { label: "Dat", cells: ["τούτῳ", "ταύτῃ", "τούτῳ", "τούτοις", "ταύταις", "τούτοις"] },
      { label: "Acc", cells: ["τοῦτον", "ταύτην", "τοῦτο", "τούτους", "ταύτας", "ταῦτα"] },
    ],
  },
  αὐτός: {
    lemma: "αὐτός",
    title: "3rd-Person Pronoun: αὐτός, αὐτή, αὐτό (“he, she, it, they”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["αὐτός", "αὐτή", "αὐτό", "αὐτοί", "αὐταί", "αὐτά"] },
      { label: "Gen", cells: ["αὐτοῦ", "αὐτῆς", "αὐτοῦ", "αὐτῶν", "αὐτῶν", "αὐτῶν"] },
      { label: "Dat", cells: ["αὐτῷ", "αὐτῇ", "αὐτῷ", "αὐτοῖς", "αὐταῖς", "αὐτοῖς"] },
      { label: "Acc", cells: ["αὐτόν", "αὐτήν", "αὐτό", "αὐτούς", "αὐτάς", "αὐτά"] },
    ],
    note: "In the Nominative, αὐτός often means “himself / herself / itself” (intensive) or “same” (with the article).",
  },
  ἐκεῖνος: {
    lemma: "ἐκεῖνος",
    title: "Demonstrative Pronoun: ἐκεῖνος, ἐκείνη, ἐκεῖνο (“that, those”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["ἐκεῖνος", "ἐκείνη", "ἐκεῖνο", "ἐκεῖνοι", "ἐκεῖναι", "ἐκεῖνα"] },
      { label: "Gen", cells: ["ἐκείνου", "ἐκείνης", "ἐκείνου", "ἐκείνων", "ἐκείνων", "ἐκείνων"] },
      { label: "Dat", cells: ["ἐκείνῳ", "ἐκείνῃ", "ἐκείνῳ", "ἐκείνοις", "ἐκείναις", "ἐκείνοις"] },
      { label: "Acc", cells: ["ἐκεῖνον", "ἐκείνην", "ἐκεῖνο", "ἐκείνους", "ἐκείνας", "ἐκεῖνα"] },
    ],
  },
  ἑαυτοῦ: {
    lemma: "ἑαυτοῦ",
    title: "Reflexive Pronoun: ἑαυτοῦ, -ῆς, -οῦ (“himself, herself, itself, themselves”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["—", "—", "—", "—", "—", "—"] },
      { label: "Gen", cells: ["ἑαυτοῦ", "ἑαυτῆς", "ἑαυτοῦ", "ἑαυτῶν", "ἑαυτῶν", "ἑαυτῶν"] },
      { label: "Dat", cells: ["ἑαυτῷ", "ἑαυτῇ", "ἑαυτῷ", "ἑαυτοῖς", "ἑαυταῖς", "ἑαυτοῖς"] },
      { label: "Acc", cells: ["ἑαυτόν", "ἑαυτήν", "ἑαυτό", "ἑαυτούς", "ἑαυτάς", "ἑαυτά"] },
    ],
    note: "Reflexive pronouns have no Nominative case; in Koine plural ἑαυτῶν serves 1st, 2nd, and 3rd person.",
  },
  οὐδείς: {
    lemma: "οὐδείς",
    title: "Negative Pronoun/Adjective: οὐδείς, οὐδεμία, οὐδέν (“no one, nothing”)",
    columns: ["Masc. Sg.", "Fem. Sg.", "Neut. Sg."],
    rows: [
      { label: "Nom", cells: ["οὐδείς", "οὐδεμία", "οὐδέν"] },
      { label: "Gen", cells: ["οὐδενός", "οὐδεμιᾶς", "οὐδενός"] },
      { label: "Dat", cells: ["οὐδενί", "οὐδεμιᾷ", "οὐδενί"] },
      { label: "Acc", cells: ["οὐδένα", "οὐδεμίαν", "οὐδέν"] },
    ],
    note: "μηδείς, μηδεμία, μηδέν follows the exact same declension (used with non-indicative moods).",
  },
  ἀλλήλων: {
    lemma: "ἀλλήλων",
    title: "Reciprocal Pronoun: ἀλλήλων (“one another”)",
    columns: ["Plural (All Genders)"],
    rows: [
      { label: "Gen", cells: ["ἀλλήλων"] },
      { label: "Dat", cells: ["ἀλλήλοις / ἀλλήλαις"] },
      { label: "Acc", cells: ["ἀλλήλους / ἀλλήλας / ἄλληλα"] },
    ],
    note: "Exists only in the plural oblique cases (Genitive, Dative, Accusative).",
  },
  Ἰησοῦς: {
    lemma: "Ἰησοῦς",
    title: "Irregular Proper Noun: Ἰησοῦς (“Jesus”)",
    columns: ["Singular"],
    rows: [
      { label: "Nom", cells: ["Ἰησοῦς"] },
      { label: "Gen", cells: ["Ἰησοῦ"] },
      { label: "Dat", cells: ["Ἰησοῦ"] },
      { label: "Acc", cells: ["Ἰησοῦν"] },
      { label: "Voc", cells: ["Ἰησοῦ"] },
    ],
    note: "Hellenized Hebrew/Aramaic name (Yeshua) with contracted -οῦ oblique cases.",
  },
  χάρις: {
    lemma: "χάρις",
    title: "3rd-Declension Dental-Stem Noun: χάρις (“grace, favor”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["χάρις", "χάριτες"] },
      { label: "Gen", cells: ["χάριτος", "χαρίτων"] },
      { label: "Dat", cells: ["χάριτι", "χάρισι(ν)"] },
      { label: "Acc", cells: ["χάριν", "χάριτας"] },
    ],
    note: "Dental stem χαριτ- (not -εως); Accusative Singular is χάριν.",
  },
  ἐλπίς: {
    lemma: "ἐλπίς",
    title: "3rd-Declension Dental-Stem Noun: ἐλπίς (“hope”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["ἐλπίς", "ἐλπίδες"] },
      { label: "Gen", cells: ["ἐλπίδος", "ἐλπίδων"] },
      { label: "Dat", cells: ["ἐλπίδι", "ἐλπίσι(ν)"] },
      { label: "Acc", cells: ["ἐλπίδα", "ἐλπίδας"] },
    ],
  },
  ἔρις: {
    lemma: "ἔρις",
    title: "3rd-Declension Dental-Stem Noun: ἔρις (“strife, rivalry”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["ἔρις", "ἔριδες"] },
      { label: "Gen", cells: ["ἔριδος", "ἐρίδων"] },
      { label: "Dat", cells: ["ἔριδι", "ἔρισι(ν)"] },
      { label: "Acc", cells: ["ἔριν / ἔριδα", "ἔριδας"] },
    ],
  },
  γῆ: {
    lemma: "γῆ",
    title: "Contracted 1st-Declension Noun: γῆ (“earth, land”)",
    columns: ["Singular"],
    rows: [
      { label: "Nom", cells: ["γῆ"] },
      { label: "Gen", cells: ["γῆς"] },
      { label: "Dat", cells: ["γῇ"] },
      { label: "Acc", cells: ["γῆν"] },
    ],
    note: "Contracted from *γέα; occurs only in the Singular in the NT (248×).",
  },
  πούς: {
    lemma: "πούς",
    title: "3rd-Declension Noun: πούς (“foot”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["πούς", "πόδες"] },
      { label: "Gen", cells: ["ποδός", "ποδῶν"] },
      { label: "Dat", cells: ["ποδί", "ποσί(ν)"] },
      { label: "Acc", cells: ["πόδα", "πόδας"] },
    ],
  },
  Μωϋσῆς: {
    lemma: "Μωϋσῆς",
    title: "Irregular Proper Noun: Μωϋσῆς (“Moses”)",
    columns: ["Singular"],
    rows: [
      { label: "Nom", cells: ["Μωϋσῆς"] },
      { label: "Gen", cells: ["Μωϋσέως"] },
      { label: "Dat", cells: ["Μωϋσεῖ / Μωϋσῇ"] },
      { label: "Acc", cells: ["Μωϋσέα / Μωϋσῆν"] },
    ],
  },
  πῦρ: {
    lemma: "πῦρ",
    title: "3rd-Declension Neuter Noun: πῦρ (“fire”)",
    columns: ["Singular"],
    rows: [
      { label: "Nom", cells: ["πῦρ"] },
      { label: "Gen", cells: ["πυρός"] },
      { label: "Dat", cells: ["πυρί"] },
      { label: "Acc", cells: ["πῦρ"] },
    ],
  },
  νύξ: {
    lemma: "νύξ",
    title: "3rd-Declension Noun: νύξ (“night”)",
    columns: ["Singular", "Plural"],
    rows: [
      { label: "Nom", cells: ["νύξ", "νύκτες"] },
      { label: "Gen", cells: ["νυκτός", "νυκτῶν"] },
      { label: "Dat", cells: ["νυκτί", "νυξί(ν)"] },
      { label: "Acc", cells: ["νύκτα", "νύκτας"] },
    ],
  },
  τίς: {
    lemma: "τίς",
    title: "Interrogative Pronoun: τίς, τί (“who? what?”)",
    columns: ["M/F Sg", "Neut Sg", "M/F Pl", "Neut Pl"],
    rows: [
      { label: "Nom", cells: ["τίς", "τί", "τίνες", "τίνα"] },
      { label: "Gen", cells: ["τίνος", "τίνος", "τίνων", "τίνων"] },
      { label: "Dat", cells: ["τίνι", "τίνι", "τίσι(ν)", "τίσι(ν)"] },
      { label: "Acc", cells: ["τίνα", "τί", "τίνας", "τίνα"] },
    ],
    note: "Unaccented τις / τι (indefinite: “someone / something”) uses the exact same forms.",
  },
  ὅς: {
    lemma: "ὅς",
    title: "Relative Pronoun: ὅς, ἥ, ὅ (“who, which, that”)",
    columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
    rows: [
      { label: "Nom", cells: ["ὅς", "ἥ", "ὅ", "οἵ", "αἵ", "ἅ"] },
      { label: "Gen", cells: ["οὗ", "ἧς", "οὗ", "ὧν", "ὧν", "ὧν"] },
      { label: "Dat", cells: ["ᾧ", "ᾗ", "ᾧ", "οἷς", "αἷς", "οἷς"] },
      { label: "Acc", cells: ["ὅν", "ἥν", "ὅ", "οὕς", "ἅς", "ἅ"] },
    ],
  },
};

// Strip accents from a Greek stem so generated forms don't stack double accents
function stripAccentsKeepBreathing(s: string): string {
  return s
    .normalize("NFD")
    .replace(/[\u0300\u0301\u0342]/g, "")
    .normalize("NFC");
}

// Compute past augment on a Greek verb stem (handles simple & common compound preverbs)
const PREVERBS: [string, string][] = [
  ["συμ", "συνε"], ["συγ", "συνε"], ["συν", "συνε"], ["συ", "συνε"],
  ["ἀπο", "ἀπε"], ["ἀπ", "ἀπε"], ["ἀφ", "ἀφε"],
  ["κατα", "κατε"], ["κατ", "κατε"], ["καθ", "καθε"],
  ["προσ", "προσε"], ["παρα", "παρε"], ["παρ", "παρε"],
  ["δια", "διε"], ["ἀνα", "ἀνε"],
  ["ἐπι", "ἐπε"], ["ἐπ", "ἐπε"], ["ἐφ", "ἐφε"],
  ["ὑπο", "ὑπε"], ["ὑπ", "ὑπε"], ["ὑφ", "ὑφε"],
  ["μετα", "μετε"], ["μετ", "μετε"], ["μεθ", "μεθε"],
  ["εἰσ", "εἰσε"], ["ἐκ", "ἐξε"], ["ἐξ", "ἐξε"], ["περι", "περιε"],
  ["προ", "προε"], ["ἐν", "ἐνε"], ["ἐμ", "ἐνε"],
];

function augmentStem(stem: string): string {
  const clean = stripAccentsKeepBreathing(stem);
  for (const [pre, augPre] of PREVERBS) {
    if (clean.startsWith(pre) && clean.length > pre.length + 2) {
      return augPre + clean.slice(pre.length);
    }
  }
  const first = clean[0] ?? "";
  if (clean.startsWith("αἰ") || clean.startsWith("αἱ")) return "ῃ" + clean.slice(2);
  if (clean.startsWith("εὐ") || clean.startsWith("εὑ")) return "ηὐ" + clean.slice(2);
  if (clean.startsWith("ἀ")) return "ἠ" + clean.slice(1);
  if (clean.startsWith("ἁ")) return "ἡ" + clean.slice(1);
  if (clean.startsWith("ἐ")) return "ἠ" + clean.slice(1);
  if (clean.startsWith("ἑ")) return "ἡ" + clean.slice(1);
  if (clean.startsWith("ὀ")) return "ὠ" + clean.slice(1);
  if (clean.startsWith("ὁ")) return "ὡ" + clean.slice(1);
  if ("αεηιουω".includes(first)) return clean;
  return "ἐ" + clean;
}

// Apply consonant + sigma assimilation for Future/Aorist active stems
function addSigma(stem: string): string {
  const s = stripAccentsKeepBreathing(stem);
  const last = s[s.length - 1] ?? "";
  if ("πβφ".includes(last)) return s.slice(0, -1) + "ψ";
  if ("κγχ".includes(last)) return s.slice(0, -1) + "ξ";
  if ("τδθζ".includes(last)) return s.slice(0, -1) + "σ";
  return s + "σ";
}

/** 3rd-declension neuter -ος nouns (genitive -ους, plural -η) so they never decline as 2nd-decl. masc. */
const NEUTER_3RD_OS = new Set([
  "ἔθνος", "ὄρος", "ἔτος", "μέρος", "τέλος", "μέλος", "πλῆθος", "σκότος",
  "ἔλεος", "σκεῦος", "γένος", "ἔθος", "κράτος", "ψεῦδος", "πάθος", "βάθος",
  "ὕψος", "μῆκος", "πλάτος", "τεῖχος", "κτῆνος", "εἶδος", "ἄνθος", "κέρδος",
  "πέλαγος", "στῆθος",
]);

// Compute Greek Perfect Active reduplication (handles simple, aspirated, vowel-initial & compound stems)
function reduplicateStem(stem: string): string {
  const clean = stripAccentsKeepBreathing(stem);
  for (const [pre] of PREVERBS) {
    if (clean.startsWith(pre) && clean.length > pre.length + 2) {
      return pre + reduplicateStem(clean.slice(pre.length));
    }
  }
  if (!clean) return clean;
  const first = clean[0];
  const pair = clean.slice(0, 2);
  if ("αεηιουωἀἁἐἑἠἡἰἱὀὁὐὑὠὡζξψρ".includes(first) || ["στ", "σπ", "σκ", "γν", "κτ", "πτ", "σμ"].includes(pair)) {
    return augmentStem(clean);
  }
  const redupCons = first === "φ" ? "π" : first === "θ" ? "τ" : first === "χ" ? "κ" : first;
  return `${redupCons}ε${clean}`;
}

function stripAllMarks(s: string): string {
  return s.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

const COMPOUND_PREVERBS: [normPre: string, displayPre: string][] = [
  ["παρα", "παρα"], ["περι", "περι"], ["προσ", "προσ"], ["μετα", "μετα"],
  ["κατα", "κατα"], ["απο", "ἀπο"], ["ανα", "ἀνα"], ["δια", "δια"],
  ["επι", "ἐπι"], ["υπο", "ὑπο"], ["εισ", "εἰσ"], ["συν", "συν"],
  ["συμ", "συμ"], ["συγ", "συγ"], ["προ", "προ"], ["εκ", "ἐκ"], ["εξ", "ἐξ"],
  ["εν", "ἐν"], ["απ", "ἀπ"], ["αφ", "ἀφ"], ["κατ", "κατ"], ["καθ", "καθ"],
  ["επ", "ἐπ"], ["εφ", "ἐφ"], ["υπ", "ὑπ"], ["υφ", "ὑφ"], ["αν", "ἀν"],
  ["δι", "δι"], ["παρ", "παρ"], ["μετ", "μετ"], ["μεθ", "μεθ"],
];

function stripLeadingBreathing(form: string): string {
  return form.normalize("NFD").replace(/[\u0313\u0314]/g, "").normalize("NFC");
}

function prefixForm(pre: string, form: string): string {
  if (!form || form === "—") return form;
  const joinOne = (part: string): string => {
    const bare = stripLeadingBreathing(part);
    const firstNorm = stripAllMarks(bare[0] ?? "");
    const isVowel = "αεηιουω".includes(firstNorm);
    let p = pre;
    if (isVowel) {
      if (p === "ἐκ") p = "ἐξ";
      else if (["παρα", "κατα", "μετα", "δια", "ἀνα", "ἀπο", "ὑπο", "ἐπι"].includes(p)) {
        p = p.slice(0, -1);
      }
    } else {
      // Restore full preverb before consonant when lemma had elided preverb (e.g. ἀνίστημι -> ἀναστήσει)
      if (p === "ἀν") p = "ἀνα";
      else if (p === "ἀπ" || p === "ἀφ") p = "ἀπο";
      else if (p === "κατ" || p === "καθ") p = "κατα";
      else if (p === "ἐπ" || p === "ἐφ") p = "ἐπι";
      else if (p === "ὑπ" || p === "ὑφ") p = "ὑπο";
      else if (p === "μετ" || p === "μεθ") p = "μετα";
      else if (p === "παρ") p = "παρα";
      else if (p === "δι") p = "δια";
    }
    return p + bare;
  };
  return form.split(" / ").map(joinOne).join(" / ");
}

/** Auto-expand a 1st-sg Principal Part string into a full 6-person indicative conjugation. */
function expandPrincipalPart(pp: string, kind: "fut" | "aorA" | "aorP" | "perfA"): string[] | null {
  if (!pp || pp === "—") return null;
  const first = pp.split(" / ")[0].trim();
  if (!first || first === "—") return null;

  if (kind === "fut") {
    if (first.endsWith("οῦμαι")) {
      const s = first.slice(0, -5);
      return [`${s}οῦμαι`, `${s}ῇ`, `${s}εῖται`, `${s}ούμεθα`, `${s}εῖσθε`, `${s}οῦνται`];
    }
    if (first.endsWith("ομαι")) {
      const s = first.slice(0, -4);
      return [`${s}ομαι`, `${s}ῃ`, `${s}εται`, `${s}όμεθα`, `${s}εσθε`, `${s}ονται`];
    }
    if (first.endsWith("ῶ")) {
      // Liquid future (βαλῶ, μενῶ, κρινῶ, ἐγερῶ, ἀποστελῶ)
      const s = first.slice(0, -1);
      return [`${s}ῶ`, `${s}εῖς`, `${s}εῖ`, `${s}οῦμεν`, `${s}εῖτε`, `${s}οῦσι(ν)`];
    }
    if (first.endsWith("ω")) {
      const s = first.slice(0, -1);
      return [`${s}ω`, `${s}εις`, `${s}ει`, `${s}ομεν`, `${s}ετε`, `${s}ουσι(ν)`];
    }
  } else if (kind === "aorA") {
    if (first.endsWith("ον")) {
      const s = first.slice(0, -2);
      return [`${s}ον`, `${s}ες`, `${s}ε(ν)`, `${s}ομεν`, `${s}ετε`, `${s}ον`];
    }
    if (first.endsWith("ην")) {
      const s = first.slice(0, -2);
      return [`${s}ην`, `${s}ης`, `${s}η`, `${s}ημεν`, `${s}ητε`, `${s}ησαν`];
    }
    if (first.endsWith("α")) {
      const s = first.slice(0, -1);
      return [`${s}α`, `${s}ας`, `${s}ε(ν)`, `${s}αμεν`, `${s}ατε`, `${s}αν`];
    }
  } else if (kind === "aorP") {
    const alts = pp.split(" / ").map((x) => x.trim()).filter((x) => x.endsWith("ην"));
    if (alts.length > 0) {
      const expandOne = (f: string) => {
        const s = f.slice(0, -2);
        return [`${s}ην`, `${s}ης`, `${s}η`, `${s}ημεν`, `${s}ητε`, `${s}ησαν`];
      };
      const tables = alts.map(expandOne);
      return [0, 1, 2, 3, 4, 5].map((i) => tables.map((t) => t[i]).join(" / "));
    }
  } else if (kind === "perfA") {
    if (first.endsWith("α")) {
      const s = first.slice(0, -1);
      return [`${s}α`, `${s}ας`, `${s}ε(ν)`, `${s}αμεν`, `${s}ατε`, `${s}ασι(ν)`];
    }
  }
  return null;
}

function findCompoundIrregular(lemma: string): { pre: string; root: string } | null {
  const nl = stripAllMarks(lemma);
  for (const [normPre, dispPre] of COMPOUND_PREVERBS) {
    if (!nl.startsWith(normPre)) continue;
    const rest = nl.slice(normPre.length);
    if (rest.length < 3) continue;
    for (const irrKey of Object.keys(IRREGULAR_VERBS)) {
      if (stripAllMarks(irrKey) === rest) {
        return { pre: dispPre, root: irrKey };
      }
    }
  }
  return null;
}

export interface ConjugatedVerb {
  lemma: string;
  verbClass: string;
  isDeponent: boolean;
  principalParts?: [string, string, string, string, string, string];
  presAct: string[];
  presMP: string[];
  impfAct: string[];
  impfMP: string[];
  futAct: string[];
  futMid: string[];
  futPass: string[];
  aorAct: string[];
  aorMid: string[];
  aorPass: string[];
  perfAct: string[];
  perfMP: string[];
  subjPresAct: string[];
  subjPresMP: string[];
  subjAorAct: string[];
  subjAorPass: string[];
  impPresAct: string[];
  impPresMP: string[];
  impAorAct: string[];
  impAorMid: string[];
  impAorPass: string[];
  inf: { presA: string; presMP: string; aorA: string; aorM: string; aorP: string; perfA: string; perfMP: string };
  part: { presA: string; presMP: string; aorA: string; aorM: string; aorP: string; perfA: string; perfMP: string };
  note?: string;
}

/** Generate actual conjugated forms for any Koine Greek verb lemma (irregular, compound irregular, contract, deponent, or regular -ω). */
export function conjugateVerb(lemma: string): ConjugatedVerb | null {
  if (!lemma || lemma.length < 2) return null;

  if (!IRREGULAR_VERBS[lemma]) {
    const comp = findCompoundIrregular(lemma);
    if (comp) {
      const rootConj = conjugateVerb(comp.root);
      if (rootConj) {
        const p = (arr: string[]) => arr.map((f) => prefixForm(comp.pre, f));
        return {
          ...rootConj,
          lemma,
          verbClass: `Compound of ${comp.root} (${rootConj.verbClass})`,
          principalParts: rootConj.principalParts
            ? (rootConj.principalParts.map((f) => prefixForm(comp.pre, f)) as [string, string, string, string, string, string])
            : undefined,
          presAct: p(rootConj.presAct),
          presMP: p(rootConj.presMP),
          impfAct: p(rootConj.impfAct),
          impfMP: p(rootConj.impfMP),
          futAct: p(rootConj.futAct),
          futMid: p(rootConj.futMid),
          futPass: p(rootConj.futPass),
          aorAct: p(rootConj.aorAct),
          aorMid: p(rootConj.aorMid),
          aorPass: p(rootConj.aorPass),
          perfAct: p(rootConj.perfAct),
          perfMP: p(rootConj.perfMP),
          subjPresAct: p(rootConj.subjPresAct),
          subjPresMP: p(rootConj.subjPresMP),
          subjAorAct: p(rootConj.subjAorAct),
          subjAorPass: p(rootConj.subjAorPass),
          impPresAct: p(rootConj.impPresAct),
          impPresMP: p(rootConj.impPresMP),
          impAorAct: p(rootConj.impAorAct),
          impAorMid: p(rootConj.impAorMid),
          impAorPass: p(rootConj.impAorPass),
          inf: {
            presA: prefixForm(comp.pre, rootConj.inf.presA),
            presMP: prefixForm(comp.pre, rootConj.inf.presMP),
            aorA: prefixForm(comp.pre, rootConj.inf.aorA),
            aorM: prefixForm(comp.pre, rootConj.inf.aorM),
            aorP: prefixForm(comp.pre, rootConj.inf.aorP),
            perfA: prefixForm(comp.pre, rootConj.inf.perfA),
            perfMP: prefixForm(comp.pre, rootConj.inf.perfMP),
          },
          part: {
            presA: prefixForm(comp.pre, rootConj.part.presA),
            presMP: prefixForm(comp.pre, rootConj.part.presMP),
            aorA: prefixForm(comp.pre, rootConj.part.aorA),
            aorM: prefixForm(comp.pre, rootConj.part.aorM),
            aorP: prefixForm(comp.pre, rootConj.part.aorP),
            perfA: prefixForm(comp.pre, rootConj.part.perfA),
            perfMP: prefixForm(comp.pre, rootConj.part.perfMP),
          },
        };
      }
    }
  }

  // Check regular/contract/deponent classification
  const clean = stripAccentsKeepBreathing(lemma);
  const irr = IRREGULAR_VERBS[lemma];

  const isDeponent = lemma.endsWith("ομαι") || lemma.endsWith("αμαι") || lemma.endsWith("εομαι") || lemma.endsWith("αομαι") || lemma.endsWith("οομαι");
  const isEContract = clean.endsWith("εω") || clean.endsWith("εομαι");
  const isAContract = clean.endsWith("αω") || clean.endsWith("αομαι");
  const isOContract = clean.endsWith("οω") || clean.endsWith("οομαι");

  let base = clean;
  if (isEContract) base = clean.endsWith("εομαι") ? clean.slice(0, -5) : clean.slice(0, -2);
  else if (isAContract) base = clean.endsWith("αομαι") ? clean.slice(0, -5) : clean.slice(0, -2);
  else if (isOContract) base = clean.endsWith("οομαι") ? clean.slice(0, -5) : clean.slice(0, -2);
  else if (clean.endsWith("ομαι")) base = clean.slice(0, -4);
  else if (clean.endsWith("ω")) base = clean.slice(0, -1);
  else if (!irr) return null;

  const aug = augmentStem(base);
  const futStem = isEContract || isAContract ? base + "ησ" : isOContract ? base + "ωσ" : addSigma(base);
  const aorStem = isEContract || isAContract ? aug + "ησ" : isOContract ? aug + "ωσ" : addSigma(aug);
  const passStem = isEContract || isAContract ? aug + "ηθ" : isOContract ? aug + "ωθ" : aug + "θ";
  const unaugPass = isEContract || isAContract ? base + "ηθ" : isOContract ? base + "ωθ" : base + "θ";
  const redup = reduplicateStem(base);
  const perfBase = isEContract || isAContract ? redup + "η" : isOContract ? redup + "ω" : redup;

  const presAct = isEContract
    ? [`${base}ῶ`, `${base}εῖς`, `${base}εῖ`, `${base}οῦμεν`, `${base}εῖτε`, `${base}οῦσι(ν)`]
    : isAContract
      ? [`${base}ῶ`, `${base}ᾷς`, `${base}ᾷ`, `${base}ῶμεν`, `${base}ᾶτε`, `${base}ῶσι(ν)`]
      : isOContract
        ? [`${base}ῶ`, `${base}οῖς`, `${base}οῖ`, `${base}οῦμεν`, `${base}οῦτε`, `${base}οῦσι(ν)`]
        : [`${base}ω`, `${base}εις`, `${base}ει`, `${base}ομεν`, `${base}ετε`, `${base}ουσι(ν)`];

  const presMP = isEContract
    ? [`${base}οῦμαι`, `${base}ῇ`, `${base}εῖται`, `${base}ούμεθα`, `${base}εῖσθε`, `${base}οῦνται`]
    : isAContract
      ? [`${base}ῶμαι`, `${base}ᾷ`, `${base}ᾶται`, `${base}ώμεθα`, `${base}ᾶσθε`, `${base}ῶνται`]
      : isOContract
        ? [`${base}οῦμαι`, `${base}οῖ`, `${base}οῦται`, `${base}ούμεθα`, `${base}οῦσθε`, `${base}οῦνται`]
        : [`${base}ομαι`, `${base}ῃ`, `${base}εται`, `${base}όμεθα`, `${base}εσθε`, `${base}ονται`];

  const impfAct = isEContract
    ? [`${aug}ουν`, `${aug}εις`, `${aug}ει`, `${aug}οῦμεν`, `${aug}εῖτε`, `${aug}ουν`]
    : isAContract
      ? [`${aug}ων`, `${aug}ας`, `${aug}α`, `${aug}ῶμεν`, `${aug}ᾶτε`, `${aug}ων`]
      : isOContract
        ? [`${aug}ουν`, `${aug}ους`, `${aug}ου`, `${aug}οῦμεν`, `${aug}οῦτε`, `${aug}ουν`]
        : [`${aug}ον`, `${aug}ες`, `${aug}ε(ν)`, `${aug}ομεν`, `${aug}ετε`, `${aug}ον`];

  const impfMP = isEContract
    ? [`${aug}ούμην`, `${aug}οῦ`, `${aug}εῖτο`, `${aug}ούμεθα`, `${aug}εῖσθε`, `${aug}οῦντο`]
    : [`${aug}όμην`, `${aug}ου`, `${aug}ετο`, `${aug}όμεθα`, `${aug}εσθε`, `${aug}οντο`];

  const futAct = [`${futStem}ω`, `${futStem}εις`, `${futStem}ει`, `${futStem}ομεν`, `${futStem}ετε`, `${futStem}ουσι(ν)`];
  const futMid = [`${futStem}ομαι`, `${futStem}ῃ`, `${futStem}εται`, `${futStem}όμεθα`, `${futStem}εσθε`, `${futStem}ονται`];
  const futPass = [`${unaugPass}ήσομαι`, `${unaugPass}ήσῃ`, `${unaugPass}ήσεται`, `${unaugPass}ησόμεθα`, `${unaugPass}ήσεσθε`, `${unaugPass}ήσονται`];

  const aorAct = [`${aorStem}α`, `${aorStem}ας`, `${aorStem}ε(ν)`, `${aorStem}αμεν`, `${aorStem}ατε`, `${aorStem}αν`];
  const aorMid = [`${aorStem}άμην`, `${aorStem}ω`, `${aorStem}ατο`, `${aorStem}άμεθα`, `${aorStem}ασθε`, `${aorStem}αντο`];
  const aorPass = [`${passStem}ην`, `${passStem}ης`, `${passStem}η`, `${passStem}ημεν`, `${passStem}ητε`, `${passStem}ησαν`];

  const perfAct = [`${perfBase}κα`, `${perfBase}κας`, `${perfBase}κε(ν)`, `${perfBase}καμεν`, `${perfBase}κατε`, `${perfBase}κασι(ν)`];
  const perfMP = [`${perfBase}μαι`, `${perfBase}σαι`, `${perfBase}ται`, `${perfBase}μεθα`, `${perfBase}σθε`, `${perfBase}νται`];

  const subjPresAct = [`${base}ῶ`, `${base}ῇς`, `${base}ῇ`, `${base}ῶμεν`, `${base}ῆτε`, `${base}ῶσι(ν)`];
  const subjPresMP = [`${base}ῶμαι`, `${base}ῇ`, `${base}ῆται`, `${base}ώμεθα`, `${base}ῆσθε`, `${base}ῶνται`];
  const subjAorAct = [`${futStem}ω`, `${futStem}ῃς`, `${futStem}ῃ`, `${futStem}ωμεν`, `${futStem}ητε`, `${futStem}ωσι(ν)`];
  const subjAorPass = [`${unaugPass}ῶ`, `${unaugPass}ῇς`, `${unaugPass}ῇ`, `${unaugPass}ῶμεν`, `${unaugPass}ῆτε`, `${unaugPass}ῶσι(ν)`];

  const impPresAct = isEContract
    ? [`${base}ει`, `${base}είτω`, `${base}εῖτε`, `${base}είτωσαν`]
    : isAContract
      ? [`${base}α`, `${base}άτω`, `${base}ᾶτε`, `${base}άτωσαν`]
      : isOContract
        ? [`${base}ου`, `${base}ούτω`, `${base}οῦτε`, `${base}ούτωσαν`]
        : [`${base}ε`, `${base}έτω`, `${base}ετε`, `${base}έτωσαν`];
  const impPresMP = isEContract
    ? [`${base}οῦ`, `${base}είσθω`, `${base}εῖσθε`, `${base}είσθωσαν`]
    : isAContract
      ? [`${base}ῶ`, `${base}άσθω`, `${base}ᾶσθε`, `${base}άσθωσαν`]
      : isOContract
        ? [`${base}οῦ`, `${base}ούσθω`, `${base}οῦσθε`, `${base}ούσθωσαν`]
        : [`${base}ου`, `${base}έσθω`, `${base}εσθε`, `${base}έσθωσαν`];
  const impAorAct = [`${futStem}ον`, `${futStem}άτω`, `${futStem}ατε`, `${futStem}άτωσαν`];
  const impAorMid = [`${futStem}αι`, `${futStem}άσθω`, `${futStem}ασθε`, `${futStem}άσθωσαν`];
  const impAorPass = [`${unaugPass}ητι`, `${unaugPass}ήτω`, `${unaugPass}ητε`, `${unaugPass}ήτωσαν`];

  const inf = {
    presA: isEContract ? `${base}εῖν` : isAContract ? `${base}ᾶν` : isOContract ? `${base}οῦν` : `${base}ειν`,
    presMP: isEContract ? `${base}εῖσθαι` : isAContract ? `${base}ᾶσθαι` : isOContract ? `${base}οῦσθαι` : `${base}εσθαι`,
    aorA: `${futStem}αι`,
    aorM: `${futStem}ασθαι`,
    aorP: `${unaugPass}ῆναι`,
    perfA: `${perfBase}κέναι`,
    perfMP: `${perfBase}σθαι`,
  };
  const part = {
    presA: isEContract ? `${base}ῶν, -οῦσα, -οῦν` : isAContract ? `${base}ῶν, -ῶσα, -ῶν` : isOContract ? `${base}ῶν, -οῦσα, -οῦν` : `${base}ων, -ουσα, -ον`,
    presMP: isEContract ? `${base}ούμενος, -η, -ον` : `${base}όμενος, -η, -ον`,
    aorA: `${futStem}ας, -ασα, -αν`,
    aorM: `${futStem}άμενος, -η, -ον`,
    aorP: `${unaugPass}είς, -εῖσα, -έν`,
    perfA: `${perfBase}κώς, -υῖα, -ός`,
    perfMP: `${perfBase}μένος, -η, -ον`,
  };

  const verbClass = irr
    ? irr.label
    : isEContract
      ? "-έω Contract Verb"
      : isAContract
        ? "-άω Contract Verb"
        : isOContract
          ? "-όω Contract Verb"
          : isDeponent
            ? "Deponent Verb (-ομαι)"
            : "Regular -ω Verb";

  return {
    lemma,
    verbClass,
    isDeponent,
    principalParts: irr?.principalParts,
    presAct: irr?.presAct ?? presAct,
    presMP: irr?.presMP ?? presMP,
    impfAct: irr?.impfAct ?? impfAct,
    impfMP: irr?.impfMP ?? impfMP,
    futAct: irr?.futAct ?? (irr ? expandPrincipalPart(irr.principalParts[1], "fut") : null) ?? futAct,
    futMid,
    futPass,
    aorAct: irr?.aorAct ?? (irr ? expandPrincipalPart(irr.principalParts[2], "aorA") : null) ?? aorAct,
    aorMid: irr?.aorMid ?? aorMid,
    aorPass: irr?.aorPass ?? (irr ? expandPrincipalPart(irr.principalParts[5], "aorP") : null) ?? aorPass,
    perfAct: irr?.perfAct ?? (irr ? expandPrincipalPart(irr.principalParts[3], "perfA") : null) ?? perfAct,
    perfMP,
    subjPresAct: irr?.subjAct ?? subjPresAct,
    subjPresMP,
    subjAorAct: irr?.subjAct ?? subjAorAct,
    subjAorPass,
    impPresAct: irr?.impAct ?? impPresAct,
    impPresMP,
    impAorAct: irr?.impAct ?? impAorAct,
    impAorMid,
    impAorPass,
    inf: irr?.inf
      ? { presA: irr.inf[0], presMP: inf.presMP, aorA: irr.inf[1], aorM: inf.aorM, aorP: inf.aorP, perfA: irr.inf[2], perfMP: inf.perfMP }
      : inf,
    part: irr?.part
      ? { presA: irr.part[0], presMP: part.presMP, aorA: irr.part[1], aorM: part.aorM, aorP: part.aorP, perfA: irr.part[2], perfMP: part.perfMP }
      : part,
    note: irr?.note,
  };
}

/** Generate an actual declined table for a Greek noun or adjective lemma (irregular or regular). */
export function declineNominal(
  lemma: string,
  pos: string,
  subtitle = "",
  highlightRow?: number,
  highlightCol?: number
): ParadigmTableSpec | null {
  if (!lemma) return null;

  // 1. Dedicated irregular noun / adjective / pronoun
  const irr = IRREGULAR_NOUNS[lemma];
  if (irr) {
    return {
      id: "noun-12",
      title: irr.title,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: irr.columns,
      rows: irr.rows,
      highlightRow,
      highlightCol: irr.columns.length === 2 && highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : highlightCol,
      note: irr.note,
      relatedLinks: [
        { id: "article", label: "Article ὁ, ἡ, τό →" },
        { id: "noun-3", label: "3rd Declension Endings →" },
      ],
    };
  }

  const clean = stripAccentsKeepBreathing(lemma);
  const p = pos.toLowerCase();

  // 2. Regular 2-1-2 Adjectives (-ος, e.g. ἀγαθός, ἅγιος, δίκαιος, καλός)
  if ((p === "adj" || p === "a-") && clean.endsWith("ος") && clean.length >= 3) {
    const stem = clean.slice(0, -2);
    const femE = /[εειρ]$/.test(stem) ? "α" : "η";
    const femDat = femE === "α" ? "ᾳ" : "ῃ";
    return {
      id: "noun-12",
      title: `Adjective Declension: ${lemma}`,
      subtitle: subtitle || `2-1-2 adjective forms by Case, Number & Gender`,
      columns: ["M.Sg", "F.Sg", "N.Sg", "M.Pl", "F.Pl", "N.Pl"],
      rows: [
        { label: "Nom", cells: [`${stem}ος`, `${stem}${femE}`, `${stem}ον`, `${stem}οι`, `${stem}αι`, `${stem}α`] },
        { label: "Gen", cells: [`${stem}ου`, `${stem}${femE}ς`, `${stem}ου`, `${stem}ων`, `${stem}ων`, `${stem}ων`] },
        { label: "Dat", cells: [`${stem}ῳ`, `${stem}${femDat}`, `${stem}ῳ`, `${stem}οις`, `${stem}αις`, `${stem}οις`] },
        { label: "Acc", cells: [`${stem}ον`, `${stem}${femE}ν`, `${stem}ον`, `${stem}ους`, `${stem}ας`, `${stem}α`] },
      ],
      highlightRow,
      highlightCol,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 2b. 3rd-Declension Neuter -ος nouns (ἔθνος, ὄρος, ἔτος, μέρος, τέλος, σκότος, γένος, etc.)
  if (NEUTER_3RD_OS.has(lemma) && clean.endsWith("ος") && clean.length >= 3) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-3",
      title: `Noun Declension: ${lemma} (3rd Decl. Neuter -ος)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma} (stem ${stem}εσ-)`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}η`] },
        { label: "Gen", cells: [`${stem}ους`, `${stem}ῶν`] },
        { label: "Dat", cells: [`${stem}ει`, `${stem}εσι(ν)`] },
        { label: "Acc", cells: [lemma, `${stem}η`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      note: "3rd-declension neuter nouns in -ος contract to -ους (Gen Sg) and -η (Nom/Acc Pl).",
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 3. Regular 2nd-Declension Masculine (-ος, e.g. λόγος, θεός, ἄνθρωπος)
  if (clean.endsWith("ος") && clean.length >= 3) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-12",
      title: `Noun Declension: ${lemma} (2nd Decl. Masc.)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}οι`] },
        { label: "Gen", cells: [`${stem}ου`, `${stem}ων`] },
        { label: "Dat", cells: [`${stem}ῳ`, `${stem}οις`] },
        { label: "Acc", cells: [`${stem}ον`, `${stem}ους`] },
        { label: "Voc", cells: [`${stem}ε`, `${stem}οι`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 4. Regular 2nd-Declension Neuter (-ον, e.g. ἔργον, εὐαγγέλιον, τέκνον)
  if (clean.endsWith("ον") && clean.length >= 3) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-12",
      title: `Noun Declension: ${lemma} (2nd Decl. Neut.)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}α`] },
        { label: "Gen", cells: [`${stem}ου`, `${stem}ων`] },
        { label: "Dat", cells: [`${stem}ῳ`, `${stem}οις`] },
        { label: "Acc", cells: [lemma, `${stem}α`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 5. 3rd-Declension Neuter in -μα (e.g. πνεῦμα, ὄνομα, ῥῆμα, σῶμα, αἷμα)
  if (clean.endsWith("μα") && clean.length >= 4) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-3",
      title: `Noun Declension: ${lemma} (3rd Decl. Neuter -μα)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}ματα`] },
        { label: "Gen", cells: [`${stem}ματος`, `${stem}μάτων`] },
        { label: "Dat", cells: [`${stem}ματι`, `${stem}μασι(ν)`] },
        { label: "Acc", cells: [lemma, `${stem}ματα`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 6. 3rd-Declension Feminine in -ις (e.g. πίστις, πόλις, δύναμις, χάρις)
  if (clean.endsWith("ις") && clean.length >= 4) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-3",
      title: `Noun Declension: ${lemma} (3rd Decl. -ις)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}εις`] },
        { label: "Gen", cells: [`${stem}εως`, `${stem}εων`] },
        { label: "Dat", cells: [`${stem}ει`, `${stem}εσι(ν)`] },
        { label: "Acc", cells: [`${stem}ιν`, `${stem}εις`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 7. 3rd-Declension Masculine in -εύς (e.g. βασιλεύς, ἀρχιερεύς, γραμματεύς)
  if (clean.endsWith("ευς") && clean.length >= 4) {
    const stem = clean.slice(0, -3);
    return {
      id: "noun-3",
      title: `Noun Declension: ${lemma} (3rd Decl. -εύς)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}εῖς`] },
        { label: "Gen", cells: [`${stem}έως`, `${stem}έων`] },
        { label: "Dat", cells: [`${stem}εῖ`, `${stem}εῦσι(ν)`] },
        { label: "Acc", cells: [`${stem}έα`, `${stem}εῖς`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 8. 1st-Declension Feminine (-η or -α, e.g. ἀρχή, ἀγάπη, ἁμαρτία, δόξα, ἡμέρα)
  if ((clean.endsWith("η") || clean.endsWith("α")) && clean.length >= 3) {
    const isEta = clean.endsWith("η");
    const stem = clean.slice(0, -1);
    const keepAlpha = !isEta && /[εειρ]$/.test(stem);
    const genEnd = isEta || !keepAlpha ? "ης" : "ας";
    const datEnd = isEta || !keepAlpha ? "ῃ" : "ᾳ";
    const accEnd = isEta ? "ην" : "αν";
    return {
      id: "noun-12",
      title: `Noun Declension: ${lemma} (1st Decl. Fem.)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}αι`] },
        { label: "Gen", cells: [`${stem}${genEnd}`, `${stem}ῶν`] },
        { label: "Dat", cells: [`${stem}${datEnd}`, `${stem}αις`] },
        { label: "Acc", cells: [`${stem}${accEnd}`, `${stem}ας`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 9. 1st-Declension Masculine (-ης / -ας, e.g. προφήτης, μαθητής, νεανίας)
  if ((clean.endsWith("ης") || clean.endsWith("ας")) && clean.length >= 4) {
    const isEta = clean.endsWith("ης");
    const stem = clean.slice(0, -2);
    return {
      id: "noun-12",
      title: `Noun Declension: ${lemma} (1st Decl. Masc.)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}αι`] },
        { label: "Gen", cells: [`${stem}ου`, `${stem}ῶν`] },
        { label: "Dat", cells: [`${stem}${isEta ? "ῃ" : "ᾳ"}`, `${stem}αις`] },
        { label: "Acc", cells: [`${stem}${isEta ? "ην" : "αν"}`, `${stem}ας`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 10. 3rd-Declension Nasal-Stem (-ων / -ών, e.g. αἰών, Σίμων, ἀγών, χιτών)
  if (clean.endsWith("ων") && clean.length >= 4) {
    const stem = clean.slice(0, -2);
    return {
      id: "noun-3",
      title: `Noun Declension: ${lemma} (3rd Decl. -ων)`,
      subtitle: subtitle || `Actual inflected forms of ${lemma}`,
      columns: ["Singular", "Plural"],
      rows: [
        { label: "Nom", cells: [lemma, `${stem}ωνες`] },
        { label: "Gen", cells: [`${stem}ωνος`, `${stem}ώνων`] },
        { label: "Dat", cells: [`${stem}ωνι`, `${stem}ωσι(ν)`] },
        { label: "Acc", cells: [`${stem}ωνα`, `${stem}ωνας`] },
      ],
      highlightRow,
      highlightCol: highlightCol !== undefined ? (highlightCol >= 3 ? 1 : 0) : undefined,
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  // 11. Indeclinable Semitic / Hebrew Proper Names (e.g. Ἰερουσαλήμ, Ἀβραάμ, Ἰσραήλ, Δαυίδ, Ἰακώβ, Ἰωσήφ)
  if (lemma[0] === lemma[0].toUpperCase() && /[μλδβφκχθτ]$/.test(clean)) {
    return {
      id: "noun-3",
      title: `Indeclinable Proper Name: ${lemma}`,
      subtitle: subtitle || "Semitic / Hebrew loan name — unchanged across all cases",
      columns: ["Singular (All Cases)"],
      rows: [
        { label: "Nom", cells: [lemma] },
        { label: "Gen", cells: [lemma] },
        { label: "Dat", cells: [lemma] },
        { label: "Acc", cells: [lemma] },
      ],
      highlightRow,
      highlightCol: 0,
      note: "Case is indicated by the accompanying definite article (e.g. ὁ Δαυίδ, τοῦ Δαυίδ, τῷ Δαυίδ, τὸν Δαυίδ).",
      relatedLinks: [{ id: "article", label: "Article ὁ, ἡ, τό →" }],
    };
  }

  return null;
}

/** Build a linked ParadigmTableSpec for a specific conjugated verb lemma + ParadigmId. */
export function buildVerbTableForLemma(
  lemma: string,
  id: ParadigmId,
  subtitle = "",
  highlightRow?: number,
  highlightCol?: number
): ParadigmTableSpec | null {
  const c = conjugateVerb(lemma);
  if (!c) return null;
  const ppLine = c.principalParts
    ? `Principal Parts: ${c.principalParts.filter((x) => x !== "—").join(" · ")}`
    : "";
  const baseNote = [ppLine, c.note].filter(Boolean).join(" — ");

  switch (id) {
    case "verb-overview":
      return {
        id,
        title: `${lemma} — Tense × Mood Map (${c.verbClass})`,
        subtitle: subtitle || "Hover or click any form to inspect its full conjugation",
        columns: ["Indicative", "Subjunctive", "Imperative", "Infinitive", "Participle"],
        rows: [
          {
            label: "Present",
            cells: [
              { text: c.isDeponent ? c.presMP[0] : c.presAct[0], linkId: "verb-pres-ind", linkTip: `Present Indicative of ${lemma}` },
              { text: c.isDeponent ? c.subjPresMP[0] : c.subjPresAct[0], linkId: "verb-subj", linkTip: `Subjunctive of ${lemma}` },
              { text: c.impPresAct[0], linkId: "verb-imp", linkTip: `Imperative of ${lemma}` },
              { text: c.isDeponent ? c.inf.presMP : c.inf.presA, linkId: "verb-inf", linkTip: `Infinitives of ${lemma}` },
              { text: (c.isDeponent ? c.part.presMP : c.part.presA).split(",")[0], linkId: "verb-part", linkTip: `Participles of ${lemma}` },
            ],
          },
          {
            label: "Imperfect",
            cells: [
              { text: c.isDeponent ? c.impfMP[0] : c.impfAct[0], linkId: "verb-impf-ind", linkTip: `Imperfect Indicative of ${lemma}` },
              "—", "—", "—", "—",
            ],
          },
          {
            label: "Future",
            cells: [
              { text: c.futAct[0], linkId: "verb-fut-ind", linkTip: `Future Indicative of ${lemma}` },
              "—", "—", "—", "—",
            ],
          },
          {
            label: "Aorist",
            cells: [
              { text: c.aorAct[0], linkId: "verb-aor-ind", linkTip: `Aorist Indicative of ${lemma}` },
              { text: c.subjAorAct[0], linkId: "verb-subj", linkTip: `Subjunctive of ${lemma}` },
              { text: c.impAorAct[0], linkId: "verb-imp", linkTip: `Imperative of ${lemma}` },
              { text: c.inf.aorA, linkId: "verb-inf", linkTip: `Infinitives of ${lemma}` },
              { text: c.part.aorA.split(",")[0], linkId: "verb-part", linkTip: `Participles of ${lemma}` },
            ],
          },
          {
            label: "Perfect",
            cells: [
              { text: c.perfAct[0], linkId: "verb-perf-ind", linkTip: `Perfect Indicative of ${lemma}` },
              "—", "—",
              { text: c.inf.perfA, linkId: "verb-inf", linkTip: `Infinitives of ${lemma}` },
              { text: c.part.perfA.split(",")[0], linkId: "verb-part", linkTip: `Participles of ${lemma}` },
            ],
          },
        ],
        highlightRow,
        highlightCol,
        note: baseNote || `Generated from the stem of ${lemma}; hover any form above to open its full table.`,
      };

    case "verb-pres-ind":
      return {
        id,
        title: `${lemma} — Present Indicative (${c.verbClass})`,
        subtitle: subtitle || "Ongoing / continuous action in present time",
        columns: ["Active", "Middle / Passive"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.presAct[i] ?? "—", c.presMP[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        note: baseNote || undefined,
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-impf-ind", label: "Imperfect →" },
          { id: "verb-aor-ind", label: "Aorist →" },
        ],
      };

    case "verb-impf-ind":
      return {
        id,
        title: `${lemma} — Imperfect Indicative`,
        subtitle: subtitle || "Ongoing / repeated action in past time",
        columns: ["Active", "Middle / Passive"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.impfAct[i] ?? "—", c.impfMP[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        note: baseNote || undefined,
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-pres-ind", label: "Present →" },
          { id: "verb-aor-ind", label: "Aorist →" },
        ],
      };

    case "verb-fut-ind":
      return {
        id,
        title: `${lemma} — Future Indicative`,
        subtitle: subtitle || "Future time",
        columns: ["Active", "Middle", "Passive"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.futAct[i] ?? "—", c.futMid[i] ?? "—", c.futPass[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        note: baseNote || undefined,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-aor-ind":
      return {
        id,
        title: `${lemma} — Aorist Indicative`,
        subtitle: subtitle || "Whole / simple action in past time",
        columns: ["Active", "Middle", "Passive"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.aorAct[i] ?? "—", c.aorMid[i] ?? "—", c.aorPass[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        note: baseNote || undefined,
        relatedLinks: [
          { id: "verb-overview", label: "All Tenses & Moods →" },
          { id: "verb-subj", label: "Subjunctive →" },
          { id: "verb-imp", label: "Imperative →" },
        ],
      };

    case "verb-perf-ind":
      return {
        id,
        title: `${lemma} — Perfect Indicative`,
        subtitle: subtitle || "Completed action with continuing result",
        columns: ["Active", "Middle / Passive"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.perfAct[i] ?? "—", c.perfMP[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        note: baseNote || undefined,
        relatedLinks: [
          { id: "verb-plup-opt", label: "Pluperfect & Optative →" },
          { id: "verb-overview", label: "All Tenses & Moods →" },
        ],
      };

    case "verb-plup-opt": {
      const pStem = (c.perfAct[0] ?? "").replace(/α$/, "");
      const presStem = (c.presAct[0] ?? "").replace(/[ωῶ]$/, "");
      return {
        id,
        title: `${lemma} — Pluperfect & Optative (Rare in NT)`,
        subtitle: subtitle || "Pluperfect = past completed state (~86× NT) · Optative = wish/prayer (~68× NT, e.g. μὴ γένοιτο)",
        columns: ["Pluperfect Act", "Pres Optative Act"],
        rows: [
          { label: "1st Sg", cells: [pStem ? `ἐ${pStem}ειν` : "ἐλελύκειν", presStem ? `${presStem}οιμι` : "λύοιμι"] },
          { label: "2nd Sg", cells: [pStem ? `ἐ${pStem}εις` : "ἐλελύκεις", presStem ? `${presStem}οις` : "λύοις"] },
          { label: "3rd Sg", cells: [pStem ? `ἐ${pStem}ει` : "ἐλελύκει", presStem ? `${presStem}οι` : "λύοι"] },
          { label: "1st Pl", cells: [pStem ? `ἐ${pStem}ειμεν` : "ἐλελύκειμεν", presStem ? `${presStem}οιμεν` : "λύοιμεν"] },
          { label: "2nd Pl", cells: [pStem ? `ἐ${pStem}ειτε` : "ἐλελύκειτε", presStem ? `${presStem}οιτε` : "λύοιτε"] },
          { label: "3rd Pl", cells: [pStem ? `ἐ${pStem}εισαν` : "ἐλελύκεισαν", presStem ? `${presStem}οιεν` : "λύοιεν"] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-perf-ind", label: "Perfect Indicative →" },
          { id: "verb-overview", label: "All Tenses & Moods →" },
        ],
      };
    }

    case "verb-subj":
      return {
        id,
        title: `${lemma} — Subjunctive Mood`,
        subtitle: subtitle || "Present & Aorist Subjunctive (Active, Middle & Passive)",
        columns: ["Pres Act", "Pres M/P", "Aor Act", "Aor Pass"],
        rows: ["1st Sg", "2nd Sg", "3rd Sg", "1st Pl", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [c.subjPresAct[i] ?? "—", c.subjPresMP[i] ?? "—", c.subjAorAct[i] ?? "—", c.subjAorPass[i] ?? "—"],
        })),
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-imp":
      return {
        id,
        title: `${lemma} — Imperative Mood`,
        subtitle: subtitle || "Present & Aorist Commands (Active, Middle & Passive)",
        columns: ["Pres Act", "Pres M/P", "Aor Act", "Aor Mid", "Aor Pass"],
        rows: ["2nd Sg", "3rd Sg", "2nd Pl", "3rd Pl"].map((lbl, i) => ({
          label: lbl,
          cells: [
            c.impPresAct[i] ?? "—",
            c.impPresMP[i] ?? "—",
            c.impAorAct[i] ?? "—",
            c.impAorMid[i] ?? "—",
            c.impAorPass[i] ?? "—",
          ],
        })),
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-inf":
      return {
        id,
        title: `${lemma} — Infinitives`,
        subtitle: subtitle || "Verbal nouns (Active, Middle & Passive)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "Present", cells: [c.inf.presA, c.inf.presMP, c.inf.presMP] },
          { label: "Aorist", cells: [c.inf.aorA, c.inf.aorM, c.inf.aorP] },
          { label: "Perfect", cells: [c.inf.perfA, c.inf.perfMP, c.inf.perfMP] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [{ id: "verb-overview", label: "All Tenses & Moods →" }],
      };

    case "verb-part":
      return {
        id,
        title: `${lemma} — Participles (Masc., Fem. & Neut.)`,
        subtitle: subtitle || "Verbal adjectives (Nom. Sg. Masc., Fem., Neut.)",
        columns: ["Active", "Middle", "Passive"],
        rows: [
          { label: "Present", cells: [c.part.presA, c.part.presMP, c.part.presMP] },
          { label: "Aorist", cells: [c.part.aorA, c.part.aorM, c.part.aorP] },
          { label: "Perfect", cells: [c.part.perfA, c.part.perfMP, c.part.perfMP] },
        ],
        highlightRow,
        highlightCol,
        relatedLinks: [
          { id: "verb-part-decl", label: "Pres Act Declension →" },
          { id: "verb-part-aor-act", label: "Aor Act Declension →" },
          { id: "verb-part-aor-pass", label: "Aor Pass Declension →" },
          { id: "verb-part-perf-act", label: "Perf Act Declension →" },
          { id: "verb-overview", label: "All Tenses & Moods →" },
        ],
      };

    default:
      return null;
  }
}
