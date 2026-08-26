import ListenButton from "./ListenButton";
import type { Itinerary } from "../types";

function speechText(itinerary: Itinerary) {
  const parts = [`Your ${itinerary.destination} itinerary.`];
  if (itinerary.summary) parts.push(itinerary.summary);

  itinerary.days?.forEach((d) => {
    const cost = typeof d.estimatedCostUsd === "number" ? ` Estimated cost, ${d.estimatedCostUsd} dollars.` : "";
    parts.push(`Day ${d.day}: ${d.title}. ${d.activities?.join(". ") || ""}.${cost}`);
  });

  if (typeof itinerary.estimatedTotalCostUsd === "number") {
    parts.push(`Total estimated fare: ${itinerary.estimatedTotalCostUsd} dollars.`);
  }

  return parts.join(" ");
}

interface ItineraryResultsProps {
  itinerary: Itinerary | null;
}

export default function ItineraryResults({ itinerary }: ItineraryResultsProps) {
  if (!itinerary) return null;

  return (
    <section className="results" aria-label="Generated itinerary">
      {itinerary.photo && (
        <figure className="hero-photo">
          <img src={itinerary.photo.url} alt={itinerary.photo.title} loading="lazy" />
          <figcaption>
            <a href={itinerary.photo.sourceUrl} target="_blank" rel="noopener noreferrer">
              {itinerary.photo.title} — Wikipedia
            </a>
          </figcaption>
        </figure>
      )}

      <div className="results__head">
        <div className="results__title-row">
          <p className="stub__eyebrow">Itinerary — {itinerary.destination}</p>
          <ListenButton text={speechText(itinerary)} />
        </div>
        {itinerary.summary && <p className="results__summary">{itinerary.summary}</p>}
      </div>

      <ol className="day-list">
        {itinerary.days?.map((d) => (
          <li className="day-card" key={d.day}>
            <div className="day-card__perf" aria-hidden="true" />
            <div className="day-card__head">
              <span className="day-card__num">{String(d.day).padStart(2, "0")}</span>
              <h3 className="day-card__title">{d.title}</h3>
              {typeof d.estimatedCostUsd === "number" && (
                <span className="day-card__cost">${d.estimatedCostUsd.toLocaleString("en-US")}</span>
              )}
            </div>
            <ul className="day-card__activities">
              {d.activities?.map((a, i) => (
                <li key={i}>{a}</li>
              ))}
            </ul>
          </li>
        ))}
      </ol>

      {typeof itinerary.estimatedTotalCostUsd === "number" && (
        <div className="fare-total">
          <span>Fare Total</span>
          <span className="fare-total__amount">
            ${itinerary.estimatedTotalCostUsd.toLocaleString("en-US")}
          </span>
        </div>
      )}
    </section>
  );
}
