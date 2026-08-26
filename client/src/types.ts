export type PersonaCode = "ADV" | "RLX" | "CUL" | "FOD" | "LUX" | "BKP";

export interface Persona {
  code: PersonaCode;
  name: string;
  line: string;
  seedInterests: string[];
}

export interface DestinationPhoto {
  url: string;
  title: string;
  sourceUrl: string;
}

export interface ItineraryDay {
  day: number;
  title: string;
  activities: string[];
  estimatedCostUsd?: number;
}

export interface Itinerary {
  destination: string;
  summary: string;
  estimatedTotalCostUsd?: number;
  days: ItineraryDay[];
  photo?: DestinationPhoto | null;
}

export interface TripValues {
  destination: string;
  days: number;
  budget: number;
}

export interface VoiceBriefFields {
  destination?: string;
  days?: number;
  budget?: number;
  persona?: PersonaCode;
  interests?: string[];
}
