import type { CSSProperties } from "react";
import { PERSONAS } from "../data/personas";
import PersonaIcon from "./PersonaIcon";
import type { PersonaCode } from "../types";

interface PersonaPickerProps {
  selected: PersonaCode | null;
  onSelect: (code: PersonaCode | null) => void;
}

export default function PersonaPicker({ selected, onSelect }: PersonaPickerProps) {
  return (
    <div className="persona-grid" role="radiogroup" aria-label="Traveler persona">
      {PERSONAS.map((p, i) => {
        const active = selected === p.code;
        return (
          <button
            key={p.code}
            type="button"
            role="radio"
            aria-checked={active}
            className={`stamp${active ? " stamp--active" : ""}`}
            style={{ "--tilt": `${(i % 2 === 0 ? -1 : 1) * (2 + (i % 3))}deg` } as CSSProperties}
            onClick={() => onSelect(active ? null : p.code)}
          >
            <span className="stamp__code">{p.code}</span>
            <PersonaIcon code={p.code} className="stamp__icon" />
            <span className="stamp__name">{p.name}</span>
            <span className="stamp__line">{p.line}</span>
          </button>
        );
      })}
    </div>
  );
}
