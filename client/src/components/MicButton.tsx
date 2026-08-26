import { useEffect, useRef, useState } from "react";
import { PERSONAS } from "../data/personas";
import { speak, stopSpeaking } from "../utils/speech";
import type { VoiceBriefFields } from "../types";

type MicStatus = "idle" | "recording" | "transcribing" | "done" | "error";

const MAX_RECORDING_MS = 12000;
const MIME_CANDIDATES = [
  "audio/webm;codecs=opus",
  "audio/webm",
  "audio/ogg;codecs=opus",
  "audio/mp4"
];

function pickMimeType() {
  if (typeof window === "undefined" || !window.MediaRecorder) return null;
  return MIME_CANDIDATES.find((type) => MediaRecorder.isTypeSupported(type)) || "";
}

const supported =
  typeof navigator !== "undefined" &&
  !!navigator.mediaDevices &&
  typeof window !== "undefined" &&
  !!window.MediaRecorder;

function summarize(fields: VoiceBriefFields) {
  const parts: string[] = [];
  if (fields.destination) parts.push(fields.destination);
  if (fields.days) parts.push(`${fields.days} day${fields.days === 1 ? "" : "s"}`);
  if (fields.budget) parts.push(`$${fields.budget.toLocaleString("en-US")}`);
  if (fields.persona) {
    const persona = PERSONAS.find((p) => p.code === fields.persona);
    if (persona) parts.push(persona.name);
  }
  if (fields.interests?.length) parts.push(fields.interests.join(", "));
  return parts.join(" · ");
}

function announce(fields: VoiceBriefFields) {
  const parts: string[] = ["Got it."];
  if (fields.destination) parts.push(`Destination: ${fields.destination}.`);
  if (fields.days) parts.push(`${fields.days} day${fields.days === 1 ? "" : "s"}.`);
  if (fields.budget) parts.push(`Budget: ${fields.budget.toLocaleString("en-US")} dollars.`);
  if (fields.persona) {
    const persona = PERSONAS.find((p) => p.code === fields.persona);
    if (persona) parts.push(`Traveler style: ${persona.name}.`);
  }
  if (fields.interests?.length) parts.push(`Interests: ${fields.interests.join(", ")}.`);
  return parts.join(" ");
}

interface MicButtonProps {
  onResult: (fields: VoiceBriefFields) => void;
  disabled?: boolean;
}

export default function MicButton({ onResult, disabled }: MicButtonProps) {
  const [status, setStatus] = useState<MicStatus>("idle");
  const [message, setMessage] = useState("");
  const recorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<BlobPart[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const clearRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  useEffect(() => {
    return () => {
      clearTimeout(timeoutRef.current);
      clearTimeout(clearRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      stopSpeaking();
    };
  }, []);

  function flash(nextStatus: MicStatus, text: string) {
    setStatus(nextStatus);
    setMessage(text);
    clearTimeout(clearRef.current);
    clearRef.current = setTimeout(() => {
      setStatus((s) => (s === nextStatus ? "idle" : s));
    }, 3600);
  }

  async function startRecording() {
    if (!supported || disabled) return;
    stopSpeaking();

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;

      const mimeType = pickMimeType();
      const recorder = mimeType
        ? new MediaRecorder(stream, { mimeType })
        : new MediaRecorder(stream);

      chunksRef.current = [];
      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };
      recorder.onstop = handleStop;

      recorderRef.current = recorder;
      recorder.start();
      setStatus("recording");

      timeoutRef.current = setTimeout(stopRecording, MAX_RECORDING_MS);
    } catch {
      flash("error", "Mic access denied — fill it in by hand instead");
    }
  }

  function stopRecording() {
    clearTimeout(timeoutRef.current);
    if (recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
    streamRef.current?.getTracks().forEach((t) => t.stop());
  }

  async function handleStop() {
    setStatus("transcribing");

    const blob = new Blob(chunksRef.current, {
      type: recorderRef.current?.mimeType || "audio/webm"
    });

    if (blob.size < 500) {
      flash("error", "Didn't catch that — try again");
      return;
    }

    const form = new FormData();
    form.append("audio", blob, "trip-brief.webm");

    try {
      const res = await fetch("/transcribe-trip-brief", {
        method: "POST",
        body: form
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        flash("error", data.message || "Couldn't make that out");
        return;
      }

      onResult(data.fields);
      flash("done", `Heard: ${summarize(data.fields)}`);
      speak(announce(data.fields));
    } catch {
      flash("error", "Transcription failed — check your connection");
    }
  }

  function handleClick() {
    if (status === "recording") {
      stopRecording();
    } else {
      startRecording();
    }
  }

  if (!supported) return null;

  const label =
    status === "recording"
      ? "Stop recording"
      : status === "transcribing"
      ? "Transcribing…"
      : "Speak your trip — destination, days, budget, traveler style";

  return (
    <span className="mic-wrap">
      <button
        type="button"
        className={`mic mic--${status}`}
        onClick={handleClick}
        disabled={disabled || status === "transcribing"}
        aria-label={label}
        title={label}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="9" y="3" width="6" height="11" rx="3" />
          <path d="M5 11a7 7 0 0 0 14 0" />
          <path d="M12 18v3M9 21h6" />
        </svg>
      </button>
      {(status === "error" || status === "done") && (
        <span className={`mic__note mic__note--${status}`}>{message}</span>
      )}
    </span>
  );
}
