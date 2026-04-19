export type Scenario = "current" | "career" | "business";

export type SceneAct = 1 | 2 | 3;

export interface UserProfile {
  age: string;
  nickname?: string;
  job: string;
  goals: string;
  stuckPoint: string;
  winLooksLike: string;
  coreValue: string;
  scenario: Scenario;
}

// Facts the user told us verbatim. Carried into chat so the model
// grounds specifics in the user's own words instead of inventing them.
export interface PersonaGrounding {
  nickname?: string;
  stuck_point: string;
  win_looks_like: string;
  core_value: string;
}

export interface FuturePersona {
  name: string;
  age: number;
  scenario_outcome: string;
  personality_traits: string[];
  tone: string;
  key_lessons: string[];
  speaking_style: string;
  grounding: PersonaGrounding;
}

export interface ChatMessage {
  role: "user" | "ai";
  text: string;
  time: string;
}

export interface AuthSessionState {
  userId: string;
  accessToken: string;
}
