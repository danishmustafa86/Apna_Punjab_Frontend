"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square, Trash2, RotateCcw } from "lucide-react";
import { useLang } from "@/lib/i18n";
import { cn } from "../ui";

/** Big-button voice recorder with a live level meter (MediaRecorder + AnalyserNode). */
export default function VoiceRecorder({ value, onChange }: { value: string | null; onChange: (url: string | null) => void }) {
  const { t, lang } = useLang();
  const [recording, setRecording] = useState(false);
  const [secs, setSecs] = useState(0);
  const [levels, setLevels] = useState<number[]>(Array(28).fill(4));
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number>(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const ctxRef = useRef<AudioContext | null>(null);

  const cleanup = () => {
    cancelAnimationFrame(rafRef.current);
    if (timerRef.current) clearInterval(timerRef.current);
    streamRef.current?.getTracks().forEach((tr) => tr.stop());
    ctxRef.current?.close().catch(() => {});
  };
  useEffect(() => cleanup, []);

  const start = async () => {
    setError(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      rec.ondataavailable = (e) => chunks.push(e.data);
      rec.onstop = () => {
        onChange(URL.createObjectURL(new Blob(chunks, { type: rec.mimeType || "audio/webm" })));
        cleanup();
      };
      recRef.current = rec;
      rec.start();

      const ctx = new AudioContext();
      ctxRef.current = ctx;
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 64;
      ctx.createMediaStreamSource(stream).connect(analyser);
      const data = new Uint8Array(analyser.frequencyBinCount);
      const loop = () => {
        analyser.getByteFrequencyData(data);
        setLevels(Array.from({ length: 28 }, (_, i) => 4 + (data[i % data.length] / 255) * 52));
        rafRef.current = requestAnimationFrame(loop);
      };
      loop();

      setSecs(0);
      timerRef.current = setInterval(() => {
        setSecs((s) => {
          if (s >= 59) stop(); // voice notes are kept short (weak networks)
          return s + 1;
        });
      }, 1000);
      setRecording(true);
    } catch {
      setError(lang === "ur" ? "مائیک کی اجازت نہیں ملی۔ آپ نیچے لکھ بھی سکتے ہیں۔" : "Microphone permission denied. You can type below instead.");
    }
  };

  const stop = () => {
    if (recRef.current?.state === "recording") recRef.current.stop();
    setRecording(false);
    setLevels(Array(28).fill(4));
  };

  return (
    <div className="flex flex-col items-center">
      {!value ? (
        <>
          <button
            type="button"
            onClick={recording ? stop : start}
            className={cn(
              "relative flex h-40 w-40 items-center justify-center rounded-full text-white shadow-2xl transition active:scale-95",
              recording ? "bg-khatra-600 shadow-khatra-600/40" : "bg-gradient-to-br from-saffron-400 to-saffron-600 shadow-saffron-500/40",
            )}
            aria-label={recording ? t("tapToStop") : t("holdToRecord")}
          >
            <span className={cn("absolute inset-0 rounded-full", recording ? "animate-pulse-ring bg-khatra-500" : "animate-pulse-ring bg-saffron-400")} />
            {recording ? <Square className="relative h-14 w-14" fill="currentColor" /> : <Mic className="relative h-16 w-16" />}
          </button>
          <div className="mt-4 flex h-16 items-center gap-1" dir="ltr">
            {levels.map((h, i) => (
              <span key={i} className={cn("w-1.5 rounded-full transition-all duration-75", recording ? "bg-khatra-500" : "bg-black/15")} style={{ height: h }} />
            ))}
          </div>
          <div className="font-latin text-2xl font-bold tabular-nums">{recording ? `0:${String(secs).padStart(2, "0")}` : ""}</div>
          <p className="mt-1 text-center font-semibold text-ink/70">{recording ? t("tapToStop") : t("holdToRecord")}</p>
          {error && <p className="mt-2 rounded-2xl bg-khatra-50 px-4 py-2 text-center text-sm text-khatra-700">{error}</p>}
        </>
      ) : (
        <div className="w-full max-w-md rounded-3xl bg-brand-50 p-4 ring-1 ring-brand-200">
          <div className="flex items-center gap-3">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-600 text-white">
              <Mic className="h-6 w-6" />
            </span>
            <audio src={value} controls className="h-10 flex-1" />
          </div>
          <div className="mt-3 flex gap-2">
            <button type="button" onClick={() => { onChange(null); start(); }} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-2.5 text-sm font-semibold ring-1 ring-black/10">
              <RotateCcw className="h-4 w-4" /> {lang === "ur" ? "دوبارہ" : "Again"}
            </button>
            <button type="button" onClick={() => onChange(null)} className="flex flex-1 items-center justify-center gap-2 rounded-2xl bg-white py-2.5 text-sm font-semibold text-khatra-700 ring-1 ring-black/10">
              <Trash2 className="h-4 w-4" /> {lang === "ur" ? "مٹائیں" : "Delete"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
