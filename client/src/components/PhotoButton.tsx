import { useRef, useState, type ChangeEvent } from "react";
import { speak } from "../utils/speech";

type PhotoStatus = "idle" | "uploading" | "done" | "error";

interface PhotoButtonProps {
  onResult: (destination: string) => void;
  disabled?: boolean;
}

export default function PhotoButton({ onResult, disabled }: PhotoButtonProps) {
  const [status, setStatus] = useState<PhotoStatus>("idle");
  const [message, setMessage] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const clearRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function flash(nextStatus: PhotoStatus, text: string) {
    setStatus(nextStatus);
    setMessage(text);
    clearTimeout(clearRef.current);
    clearRef.current = setTimeout(() => {
      setStatus((s) => (s === nextStatus ? "idle" : s));
    }, 3600);
  }

  async function handleFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setStatus("uploading");

    const form = new FormData();
    form.append("image", file);

    try {
      const res = await fetch("/identify-destination", {
        method: "POST",
        body: form
      });
      const data = await res.json();

      if (!res.ok || !data.success) {
        flash("error", data.message || "Couldn't recognize that photo");
        return;
      }

      onResult(data.destination);
      flash("done", `Recognized: ${data.destination}`);
      speak(`Got it. Destination: ${data.destination}.`);
    } catch {
      flash("error", "Upload failed — check your connection");
    }
  }

  const label = status === "uploading" ? "Identifying photo…" : "Show us a photo of the destination";

  return (
    <span className="photo-wrap">
      <button
        type="button"
        className={`photo-btn photo-btn--${status}`}
        onClick={() => inputRef.current?.click()}
        disabled={disabled || status === "uploading"}
        aria-label={label}
        title={label}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h2l1-2h7l1 2h2A1.5 1.5 0 0 1 20 8.5V18a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18Z" />
          <circle cx="12" cy="13" r="3.4" />
        </svg>
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        capture="environment"
        onChange={handleFile}
        hidden
      />
      {(status === "error" || status === "done") && (
        <span className={`photo-note photo-note--${status}`}>{message}</span>
      )}
    </span>
  );
}
