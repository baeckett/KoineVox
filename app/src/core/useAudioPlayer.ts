import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { BookAudioManifest, SequenceMode, UserSettings, VerseRecord } from "./types";

export interface SequenceStep {
  track: "grc" | "eng";
  label: string;
  shortLabel: string;
}

export function buildSequence(mode: SequenceMode, isLoopNoEng: boolean): SequenceStep[] {
  if (isLoopNoEng || mode === "grc-only") {
    return [{ track: "grc", label: "Greek", shortLabel: "Greek" }];
  }
  if (mode === "eng-only") {
    return [{ track: "eng", label: "English", shortLabel: "English" }];
  }
  if (mode === "grc-eng") {
    return [
      { track: "grc", label: "Greek", shortLabel: "1. Greek" },
      { track: "eng", label: "English", shortLabel: "2. English" },
    ];
  }
  if (mode === "eng-grc") {
    return [
      { track: "eng", label: "English", shortLabel: "1. English" },
      { track: "grc", label: "Greek", shortLabel: "2. Greek" },
    ];
  }
  if (mode === "eng-grc-3x") {
    return [
      { track: "eng", label: "English", shortLabel: "1. English" },
      { track: "grc", label: "Greek (1/3)", shortLabel: "2. Greek" },
      { track: "grc", label: "Greek (2/3)", shortLabel: "3. Greek" },
      { track: "grc", label: "Greek (3/3)", shortLabel: "4. Greek" },
    ];
  }
  if (mode === "grc-eng-grc-2x") {
    return [
      { track: "grc", label: "Greek (intro)", shortLabel: "1. Greek" },
      { track: "eng", label: "English", shortLabel: "2. English" },
      { track: "grc", label: "Greek (1/2)", shortLabel: "3. Greek" },
      { track: "grc", label: "Greek (2/2)", shortLabel: "4. Greek" },
    ];
  }
  if (mode === "grc-eng-grc-3x") {
    return [
      { track: "grc", label: "Greek (intro)", shortLabel: "1. Greek" },
      { track: "eng", label: "English", shortLabel: "2. English" },
      { track: "grc", label: "Greek (1/3)", shortLabel: "3. Greek" },
      { track: "grc", label: "Greek (2/3)", shortLabel: "4. Greek" },
      { track: "grc", label: "Greek (3/3)", shortLabel: "5. Greek" },
    ];
  }
  return [
    { track: "grc", label: "Greek (1st listen)", shortLabel: "1. Greek" },
    { track: "eng", label: "English", shortLabel: "2. English" },
    { track: "grc", label: "Greek (2nd listen)", shortLabel: "3. Greek" },
  ];
}

interface UseAudioPlayerArgs {
  bookCode: string;
  bookName: string;
  verses: VerseRecord[];
  manifest: BookAudioManifest | null;
  audioBaseUrl: string;
  slideIdx: number;
  setSlideIdx: (idx: number) => void;
  settings: UserSettings;
}

export function useAudioPlayer({
  bookCode,
  bookName,
  verses,
  manifest,
  audioBaseUrl,
  slideIdx,
  setSlideIdx,
  settings,
}: UseAudioPlayerArgs) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [stepIdx, setStepIdx] = useState(0);
  const [phaseNote, setPhaseNote] = useState("Ready");
  const [activeTrack, setActiveTrack] = useState<"grc" | "eng" | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const prefetchedRef = useRef<Set<string>>(new Set());

  const isLoopNoEng = settings.advanceMode === "loop-verse" && !settings.loopIncludeEnglish;
  const sequence = useMemo(
    () => buildSequence(settings.sequenceMode, isLoopNoEng),
    [settings.sequenceMode, isLoopNoEng]
  );

  // Latest state refs so audio event listeners never go stale
  const stateRef = useRef({
    slideIdx,
    stepIdx,
    isPlaying,
    sequence,
    settings,
    verses,
    manifest,
    audioBaseUrl,
  });
  stateRef.current = {
    slideIdx,
    stepIdx,
    isPlaying,
    sequence,
    settings,
    verses,
    manifest,
    audioBaseUrl,
  };

  const clearTimer = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const getTrackUrl = useCallback((verseCode: string, track: "grc" | "eng"): string | null => {
    const { manifest: m, settings: st, audioBaseUrl: base } = stateRef.current;
    const item = m?.items[verseCode];
    if (!item) return null;
    const rel =
      track === "eng"
        ? item.eng
        : st.pronunciationMode === "modern-greek"
          ? item.grcModern
          : item.grcErasmian;
    return `${base.replace(/\/$/, "")}/${rel}`;
  }, []);

  // Lookahead prefetch for current + next 2 verses
  const prefetchAround = useCallback(
    (idx: number) => {
      const { verses: vs } = stateRef.current;
      for (const offset of [0, 1, 2]) {
        const v = vs[idx + offset];
        if (!v) continue;
        for (const tr of ["grc", "eng"] as const) {
          const url = getTrackUrl(v.code, tr);
          if (url && !prefetchedRef.current.has(url)) {
            prefetchedRef.current.add(url);
            fetch(url, { mode: "cors" }).catch(() => {});
          }
        }
      }
    },
    [getTrackUrl]
  );

  const playStep = useCallback(
    (targetSlide: number, targetStep: number) => {
      clearTimer();
      const { verses: vs, sequence: seq, settings: st } = stateRef.current;
      const verse = vs[targetSlide];
      const step = seq[targetStep];
      if (!verse || !step) return;

      const url = getTrackUrl(verse.code, step.track);
      if (!url) {
        setPhaseNote("Loading audio manifest…");
        return;
      }

      if (!audioRef.current) {
        audioRef.current = new Audio();
      }
      const audio = audioRef.current;
      audio.src = url;
      audio.playbackRate = st.playbackRate;

      setStepIdx(targetStep);
      setActiveTrack(step.track);
      setPhaseNote(`Playing: ${step.label}`);
      setIsPlaying(true);

      prefetchAround(targetSlide);

      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: `${bookName} ${verse.ch}:${verse.v} — ${step.label}`,
          artist: st.pronunciationMode === "modern-greek" ? "KoineVox · Modern Greek" : "KoineVox · Near-Erasmian",
          album: bookName,
        });
      }

      audio.play().catch(() => {
        setIsPlaying(false);
        setActiveTrack(null);
        setPhaseNote("Press Play to start");
      });
    },
    [bookName, clearTimer, getTrackUrl, prefetchAround]
  );

  // Sync playbackRate live when user changes speed
  useEffect(() => {
    if (audioRef.current) {
      audioRef.current.playbackRate = settings.playbackRate;
    }
  }, [settings.playbackRate]);

  // Attach ended handler once
  useEffect(() => {
    if (!audioRef.current) {
      audioRef.current = new Audio();
    }
    const audio = audioRef.current;

    const handleEnded = () => {
      const {
        isPlaying: playing,
        stepIdx: curStep,
        slideIdx: curSlide,
        sequence: seq,
        settings: st,
        verses: vs,
      } = stateRef.current;

      if (!playing) return;

      if (curStep + 1 < seq.length) {
        setActiveTrack(null);
        setPhaseNote("Pause…");
        timerRef.current = window.setTimeout(() => {
          if (stateRef.current.isPlaying) {
            playStep(curSlide, curStep + 1);
          }
        }, st.gapMs);
      } else if (st.advanceMode === "loop-verse") {
        setActiveTrack(null);
        setPhaseNote("Looping verse…");
        timerRef.current = window.setTimeout(() => {
          if (stateRef.current.isPlaying) {
            playStep(curSlide, 0);
          }
        }, st.gapMs + 350);
      } else if (st.advanceMode === "auto" && curSlide + 1 < vs.length) {
        setActiveTrack(null);
        setPhaseNote("Next verse…");
        timerRef.current = window.setTimeout(() => {
          if (stateRef.current.isPlaying) {
            const next = curSlide + 1;
            setSlideIdx(next);
            playStep(next, 0);
          }
        }, st.gapMs + 450);
      } else {
        setIsPlaying(false);
        setActiveTrack(null);
        setPhaseNote(curSlide + 1 >= vs.length ? "Book complete" : "Slide complete");
      }
    };

    audio.addEventListener("ended", handleEnded);
    return () => {
      audio.removeEventListener("ended", handleEnded);
      clearTimer();
      audio.pause();
    };
  }, [clearTimer, playStep, setSlideIdx]);

  const stopAndReset = useCallback(() => {
    clearTimer();
    const audio = audioRef.current;
    if (audio) {
      audio.pause();
      audio.currentTime = 0;
      audio.removeAttribute("src");
      audio.load();
    }
    prefetchedRef.current.clear();
    setIsPlaying(false);
    setActiveTrack(null);
    setStepIdx(0);
    setPhaseNote("Ready");
  }, [clearTimer]);

  // Immediately stop and clear audio whenever the active book changes
  useEffect(() => {
    stopAndReset();
  }, [bookCode, stopAndReset]);

  // If pronunciation mode changes while playing, immediately switch to the new track
  const prevPronRef = useRef(settings.pronunciationMode);
  useEffect(() => {
    if (prevPronRef.current !== settings.pronunciationMode) {
      prevPronRef.current = settings.pronunciationMode;
      const wasPlaying = stateRef.current.isPlaying;
      stopAndReset();
      if (wasPlaying) {
        playStep(stateRef.current.slideIdx, 0);
      }
    }
  }, [settings.pronunciationMode, stopAndReset, playStep]);

  const pause = useCallback(() => {
    clearTimer();
    audioRef.current?.pause();
    setIsPlaying(false);
    setActiveTrack(null);
    setPhaseNote("Paused");
  }, [clearTimer]);

  const togglePlay = useCallback(() => {
    if (isPlaying) {
      pause();
      return;
    }
    const audio = audioRef.current;
    const verse = stateRef.current.verses[slideIdx];
    const step = sequence[stepIdx];
    const expectedUrl = verse && step ? getTrackUrl(verse.code, step.track) : null;
    const resolvedExpectedUrl = expectedUrl
      ? new URL(expectedUrl, window.location.href).href
      : null;
    if (
      audio &&
      resolvedExpectedUrl &&
      audio.src === resolvedExpectedUrl &&
      audio.currentTime > 0 &&
      !audio.ended
    ) {
      setIsPlaying(true);
      setActiveTrack(step?.track ?? "grc");
      setPhaseNote(step ? `Playing: ${step.label}` : "Playing");
      audio.play().catch(() => setIsPlaying(false));
    } else {
      playStep(slideIdx, stepIdx < sequence.length ? stepIdx : 0);
    }
  }, [getTrackUrl, isPlaying, pause, playStep, sequence, slideIdx, stepIdx]);

  const goToSlide = useCallback(
    (newIdx: number, autoStart?: boolean) => {
      clearTimer();
      const audio = audioRef.current;
      if (audio) {
        audio.pause();
        audio.currentTime = 0;
        audio.removeAttribute("src");
        audio.load();
      }
      const vs = stateRef.current.verses;
      if (!vs.length) return;
      const clamped = ((newIdx % vs.length) + vs.length) % vs.length;
      const wasPlaying = stateRef.current.isPlaying;
      stateRef.current.slideIdx = clamped;
      stateRef.current.stepIdx = 0;
      setSlideIdx(clamped);
      setStepIdx(0);
      const shouldPlay = autoStart !== undefined ? autoStart : wasPlaying;
      if (shouldPlay && stateRef.current.manifest) {
        playStep(clamped, 0);
      } else {
        setIsPlaying(false);
        setActiveTrack(null);
        setPhaseNote("Ready");
      }
    },
    [clearTimer, playStep, setSlideIdx]
  );

  const replaySlide = useCallback(() => {
    playStep(slideIdx, 0);
  }, [playStep, slideIdx]);

  return {
    isPlaying,
    stepIdx,
    activeTrack,
    phaseNote,
    sequence,
    togglePlay,
    pause,
    stopAndReset,
    goToSlide,
    replaySlide,
  };
}
