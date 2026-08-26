import { useState, type KeyboardEvent } from "react";
import MicButton from "./MicButton";
import PhotoButton from "./PhotoButton";
import type { TripValues, VoiceBriefFields } from "../types";

const MIN_BUDGET = 200;
const MAX_BUDGET = 12000;
const BUDGET_STEP = 100;

function formatMoney(n: number) {
  return `$${Number(n).toLocaleString("en-US")}`;
}

interface TripFormProps {
  values: TripValues;
  onChange: (field: keyof TripValues, value: string | number) => void;
  interests: string[];
  onAddInterest: (tag: string) => void;
  onRemoveInterest: (tag: string) => void;
  suggestions?: string[];
  onVoiceBrief: (fields: VoiceBriefFields) => void;
  onPhotoDestination: (destination: string) => void;
}

export default function TripForm({
  values,
  onChange,
  interests,
  onAddInterest,
  onRemoveInterest,
  suggestions,
  onVoiceBrief,
  onPhotoDestination
}: TripFormProps) {
  const [interestDraft, setInterestDraft] = useState("");

  function commitInterest() {
    const val = interestDraft.trim();
    if (!val) return;
    onAddInterest(val);
    setInterestDraft("");
  }

  function handleInterestKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      commitInterest();
    }
  }

  return (
    <div className="stub">
      <div className="stub__head">
        <p className="stub__eyebrow">Trip Details</p>
        <div className="voice-controls">
          <MicButton onResult={onVoiceBrief} />
          <PhotoButton onResult={onPhotoDestination} />
        </div>
      </div>
      <p className="voice-hint">
        Or just say it, or show us a photo of the place — we'll pick up the destination, days,
        budget and traveler style.
      </p>

      <label className="field">
        <span className="field__label">Destination</span>
        <input
          className="field__input field__input--lg"
          type="text"
          placeholder="e.g. Lisbon, Portugal"
          value={values.destination}
          onChange={(e) => onChange("destination", e.target.value)}
          required
        />
      </label>

      <div className="field-row">
        <div className="field">
          <span className="field__label">Duration</span>
          <div className="stepper">
            <button
              type="button"
              className="stepper__btn"
              aria-label="Decrease days"
              onClick={() => onChange("days", Math.max(1, values.days - 1))}
            >
              &minus;
            </button>
            <span className="stepper__value">
              {String(values.days).padStart(2, "0")}
              <span className="stepper__unit">{values.days === 1 ? "DAY" : "DAYS"}</span>
            </span>
            <button
              type="button"
              className="stepper__btn"
              aria-label="Increase days"
              onClick={() => onChange("days", Math.min(30, values.days + 1))}
            >
              +
            </button>
          </div>
        </div>

        <div className="field">
          <span className="field__label">Budget</span>
          <div className="budget">
            <span className="budget__value">{formatMoney(values.budget)}</span>
            <input
              className="budget__slider"
              type="range"
              min={MIN_BUDGET}
              max={MAX_BUDGET}
              step={BUDGET_STEP}
              value={values.budget}
              onChange={(e) => onChange("budget", Number(e.target.value))}
              aria-label="Budget in US dollars"
            />
            <div className="budget__scale">
              <span>{formatMoney(MIN_BUDGET)}</span>
              <span>{formatMoney(MAX_BUDGET)}+</span>
            </div>
          </div>
        </div>
      </div>

      <div className="field">
        <span className="field__label">Interests</span>
        <div className="tags">
          {interests.map((tag) => (
            <button
              type="button"
              key={tag}
              className="tag"
              onClick={() => onRemoveInterest(tag)}
              title="Remove"
            >
              {tag} <span aria-hidden="true">&times;</span>
            </button>
          ))}
          <div className="tags__form">
            <input
              className="tags__input"
              type="text"
              placeholder={interests.length ? "add another…" : "e.g. street food, hiking, live music"}
              value={interestDraft}
              onChange={(e) => setInterestDraft(e.target.value)}
              onKeyDown={handleInterestKeyDown}
              onBlur={commitInterest}
            />
          </div>
        </div>
        {suggestions && suggestions.length > 0 && (
          <div className="suggestions">
            <span className="suggestions__label">Suggested for this persona</span>
            <div className="suggestions__row">
              {suggestions
                .filter((s) => !interests.includes(s))
                .map((s) => (
                  <button
                    type="button"
                    key={s}
                    className="suggestion"
                    onClick={() => onAddInterest(s)}
                  >
                    + {s}
                  </button>
                ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
