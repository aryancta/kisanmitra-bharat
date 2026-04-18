"use client";

import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { LANGS } from "@/lib/i18n";
import type { Lang } from "@/lib/types";
import { useToast } from "@/components/Toast";

// Silence gap before auto-submit (ms)
const SILENCE_MS = 1500;

declare global {
  interface Window {
    webkitSpeechRecognition: any;
    SpeechRecognition: any;
  }
}

export function VoiceRecorder({
  language,
  onTranscript,
}: {
  language: Lang;
  onTranscript: (t: string) => void;
}) {
  const [recording, setRecording] = useState(false);
  const [interim, setInterim] = useState("");
  const recogRef = useRef<any>(null);
  const silenceTimer = useRef<number | null>(null);
  const finalTextRef = useRef("");
  const { push } = useToast();

  function stop() {
    setRecording(false);
    try {
      recogRef.current?.stop();
    } catch {}
    if (silenceTimer.current) window.clearTimeout(silenceTimer.current);
    silenceTimer.current = null;
  }

  async function fallbackMock() {
    const form = new FormData();
    form.append("language", language);
    form.append("audio", new Blob(["mock"], { type: "audio/wav" }));
    const res = await fetch("/api/voice/transcribe", { method: "POST", body: form });
    const data = await res.json();
    onTranscript(data.transcript);
  }

  function start() {
    finalTextRef.current = "";
    setInterim("");
    const SR = (typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition)) as any;
    if (!SR) {
      push({ kind: "info", title: "Voice not supported here — using demo transcript" });
      setRecording(true);
      setTimeout(() => {
        fallbackMock();
        setRecording(false);
      }, 1800);
      return;
    }
    const recog = new SR();
    recog.lang = LANGS.find((l) => l.code === language)?.locale || "hi-IN";
    recog.continuous = true;
    recog.interimResults = true;
    recog.onresult = (ev: any) => {
      let interimText = "";
      for (let i = ev.resultIndex; i < ev.results.length; i++) {
        const r = ev.results[i];
        if (r.isFinal) finalTextRef.current += r[0].transcript + " ";
        else interimText += r[0].transcript;
      }
      setInterim(interimText);
      if (silenceTimer.current) window.clearTimeout(silenceTimer.current);
      silenceTimer.current = window.setTimeout(() => {
        const text = (finalTextRef.current + interimText).trim();
        if (text) onTranscript(text);
        stop();
      }, SILENCE_MS);
    };
    recog.onerror = (e: any) => {
      if (e.error === "not-allowed" || e.error === "service-not-allowed") {
        push({ kind: "error", title: "Microphone blocked — check permissions" });
      } else if (e.error === "no-speech") {
        push({ kind: "info", title: "Didn't catch that — try again" });
      }
      stop();
    };
    recog.onend = () => {
      const text = (finalTextRef.current + interim).trim();
      if (text && recording) onTranscript(text);
      setRecording(false);
    };
    recogRef.current = recog;
    try {
      recog.start();
      setRecording(true);
    } catch (e) {
      push({ kind: "error", title: "Couldn't start microphone" });
    }
  }

  useEffect(() => () => stop(), []);

  return (
    <>
      <button
        type="button"
        aria-label={recording ? "Stop recording" : "Start voice input"}
        onClick={recording ? stop : start}
        className={`grid h-10 w-10 shrink-0 place-items-center rounded-full text-white shadow-md transition ${
          recording ? "bg-rose-500 animate-pulse" : "bg-kisan-700 hover:bg-kisan-800"
        }`}
      >
        {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
      </button>
      <AnimatePresence>
        {recording && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute inset-x-4 bottom-20 z-20 rounded-2xl border border-rose-200 bg-white p-4 shadow-xl"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-semibold text-rose-600">
                <span className="inline-block h-2 w-2 animate-pulse rounded-full bg-rose-500" />
                Recording · {LANGS.find((l) => l.code === language)?.native}
              </div>
              <button onClick={stop} className="text-xs font-semibold text-slate-500 hover:text-slate-800">
                Stop
              </button>
            </div>
            <Waveform />
            <div className="mt-2 min-h-[20px] text-sm italic text-slate-600">
              {interim || finalTextRef.current || <span className="opacity-50">Listening…</span>}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Waveform() {
  return (
    <div className="mt-3 flex h-12 items-center gap-1">
      {Array.from({ length: 32 }).map((_, i) => (
        <motion.div
          key={i}
          className="w-1 rounded-full bg-rose-500"
          initial={{ height: 6 }}
          animate={{ height: [6, 8 + Math.random() * 28, 6] }}
          transition={{
            repeat: Infinity,
            duration: 0.6 + Math.random() * 0.6,
            delay: i * 0.02,
          }}
        />
      ))}
    </div>
  );
}
