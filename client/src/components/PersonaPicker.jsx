import { PERSONAS } from "../data/personas.js";
import PersonaIcon from "./PersonaIcon.jsx";

export default function PersonaPicker({ selected, onSelect }) {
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
            style={{ "--tilt": `${(i % 2 === 0 ? -1 : 1) * (2 + (i % 3))}deg` }}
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
