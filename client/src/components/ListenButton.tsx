import { useEffect, useState } from "react";
import { speechSupported, stopSpeaking } from "../utils/speech";

interface ListenButtonProps {
  text: string;
}

export default function ListenButton({ text }: ListenButtonProps) {
  const [speaking, setSpeaking] = useState(false);

  useEffect(() => {
    return stopSpeaking;
  }, []);

  useEffect(() => {
    stopSpeaking();
    setSpeaking(false);
  }, [text]);

  if (!speechSupported) return null;

  function toggle() {
    if (speaking) {
      window.speechSynthesis.cancel();
      setSpeaking(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.rate = 1;
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(utterance);
    setSpeaking(true);
  }

  return (
    <button type="button" className={`listen${speaking ? " listen--active" : ""}`} onClick={toggle}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {speaking ? (
          <>
            <rect x="6" y="6" width="4" height="12" rx="1" />
            <rect x="14" y="6" width="4" height="12" rx="1" />
          </>
        ) : (
          <>
            <path d="M4 9v6h4l5 4V5L8 9Z" />
            <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
          </>
        )}
      </svg>
      {speaking ? "Stop" : "Listen to itinerary"}
    </button>
  );
}
