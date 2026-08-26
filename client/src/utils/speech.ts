export const speechSupported = typeof window !== "undefined" && "speechSynthesis" in window;

export function speak(text?: string | null) {
  if (!speechSupported || !text) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

export function stopSpeaking() {
  if (speechSupported) window.speechSynthesis.cancel();
}
