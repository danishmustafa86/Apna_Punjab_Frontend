"use client";

import { useEffect, useState } from "react";
import { DEMO_NOW } from "./data";

/** A ticking clock that starts at DEMO_NOW (keeps SSR/CSR in sync). */
export function useNow(intervalMs = 30_000) {
  const [now, setNow] = useState(DEMO_NOW);
  useEffect(() => {
    const start = Date.now();
    const id = setInterval(() => setNow(DEMO_NOW + (Date.now() - start)), intervalMs);
    return () => clearInterval(id);
  }, [intervalMs]);
  return now;
}

/** Read text aloud for users who can't read. Uses the browser's voices. */
export function speak(text: string, lang: "en" | "ur") {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
  const synth = window.speechSynthesis;
  synth.cancel();
  const u = new SpeechSynthesisUtterance(text);
  const voices = synth.getVoices();
  const want = lang === "ur" ? ["ur-PK", "ur-IN", "ur"] : ["en-IN", "en-GB", "en-US", "en"];
  const voice = want.map((w) => voices.find((v) => v.lang.toLowerCase().startsWith(w.toLowerCase()))).find(Boolean);
  if (voice) u.voice = voice;
  u.lang = lang === "ur" ? "ur-PK" : "en-IN";
  u.rate = 0.92;
  synth.speak(u);
}
