import type { Persona } from "../types";

export const PERSONAS: Persona[] = [
  {
    code: "ADV",
    name: "Adventurer",
    line: "Peaks, trails, and things that require a waiver.",
    seedInterests: ["hiking", "outdoor adrenaline", "off-the-beaten-path"]
  },
  {
    code: "RLX",
    name: "Relaxer",
    line: "Slow mornings, warm water, zero itinerary guilt.",
    seedInterests: ["beaches", "spa & wellness", "low-key pace"]
  },
  {
    code: "CUL",
    name: "Culture Seeker",
    line: "Museums, ruins, and the best local stories.",
    seedInterests: ["history", "museums", "architecture"]
  },
  {
    code: "FOD",
    name: "Foodie",
    line: "Plans built around the next meal.",
    seedInterests: ["local food", "markets", "wine & drinks"]
  },
  {
    code: "LUX",
    name: "Luxury",
    line: "Upgrade everything. Skip every line.",
    seedInterests: ["fine dining", "private tours", "5-star stays"]
  },
  {
    code: "BKP",
    name: "Backpacker",
    line: "Light pack, long roads, cheap beds.",
    seedInterests: ["hostels", "budget transit", "meeting travelers"]
  }
];
