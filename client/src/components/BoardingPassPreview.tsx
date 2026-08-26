import { PERSONAS } from "../data/personas";
import type { PersonaCode, TripValues } from "../types";

function budgetClass(budget: number) {
  if (budget < 1000) return "BUDGET";
  if (budget < 3000) return "STANDARD";
  if (budget < 7000) return "COMFORT";
  return "LUXURY";
}

function barcodeBars(seed: string) {
  const str = seed || "TRAVEL-AGENT";
  const bars: number[] = [];
  for (let i = 0; i < 34; i++) {
    const code = str.charCodeAt(i % str.length) + i * 13;
    bars.push(1 + (code % 4));
  }
  return bars;
}

interface BoardingPassPreviewProps {
  values: TripValues;
  personaCode: PersonaCode | null;
}

export default function BoardingPassPreview({ values, personaCode }: BoardingPassPreviewProps) {
  const persona = PERSONAS.find((p) => p.code === personaCode);
  const destination = values.destination?.trim() || "ANYWHERE";
  const seed = `${destination}-${values.days}-${values.budget}-${personaCode || ""}`;

  return (
    <aside className="pass" aria-label="Boarding pass preview">
      <div className="pass__top">
        <span className="pass__eyebrow">Boarding Pass</span>
        <span className="pass__flight">TA&nbsp;{String(values.days).padStart(3, "0")}</span>
      </div>

      <p className="pass__destination">{destination}</p>

      <div className="pass__grid">
        <div>
          <span className="pass__label">Passenger</span>
          <span className="pass__data">{persona ? persona.name : "Unassigned"}</span>
        </div>
        <div>
          <span className="pass__label">Seat</span>
          <span className="pass__data">{personaCode || "—"}</span>
        </div>
        <div>
          <span className="pass__label">Duration</span>
          <span className="pass__data">{values.days}D</span>
        </div>
        <div>
          <span className="pass__label">Class</span>
          <span className="pass__data">{budgetClass(values.budget)}</span>
        </div>
      </div>

      <div className="pass__perf" aria-hidden="true" />

      <div className="pass__stub">
        <span className="pass__label">Fare Est.</span>
        <span className="pass__fare">${Number(values.budget).toLocaleString("en-US")}</span>
        <div className="barcode" aria-hidden="true">
          {barcodeBars(seed).map((w, i) => (
            <span key={i} style={{ width: `${w}px` }} />
          ))}
        </div>
      </div>
    </aside>
  );
}
