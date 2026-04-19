import { create } from "zustand";
import type {
  AuthSessionState,
  ChatMessage,
  FuturePersona,
  SceneAct,
  UserProfile,
} from "@/types";

interface AppState {
  // Onboarding
  profile: UserProfile;
  setProfile: (profile: Partial<UserProfile>) => void;

  // Persona
  persona: FuturePersona | null;
  setPersona: (persona: FuturePersona) => void;

  // Chat
  messages: ChatMessage[];
  addMessage: (message: ChatMessage) => void;
  updateLastAIMessage: (text: string) => void;
  resetChat: () => void;

  // UI
  isTyping: boolean;
  setIsTyping: (v: boolean) => void;
  showPersonaCard: boolean;
  setShowPersonaCard: (v: boolean) => void;
  currentAct: SceneAct;
  setCurrentAct: (act: SceneAct) => void;

  // Auth session
  authSession: AuthSessionState | null;
  setAuthSession: (session: AuthSessionState) => void;
  clearAuthSession: () => void;

  // Session — generated lazily on the client so SSR output stays stable
  sessionId: string;
  ensureSessionId: () => string;
}

export const useAppStore = create<AppState>((set, get) => ({
  profile: {
    age: "",
    nickname: "",
    job: "",
    goals: "",
    stuckPoint: "",
    winLooksLike: "",
    coreValue: "",
    scenario: "current",
  },
  setProfile: (partial) =>
    set((s) => ({ profile: { ...s.profile, ...partial } })),

  persona: null,
  setPersona: (persona) => set({ persona }),

  messages: [],
  addMessage: (message) => set((s) => ({ messages: [...s.messages, message] })),
  updateLastAIMessage: (text) =>
    set((s) => {
      const msgs = [...s.messages];
      const last = msgs[msgs.length - 1];
      if (last?.role === "ai") {
        msgs[msgs.length - 1] = { ...last, text: last.text + text };
      }
      return { messages: msgs };
    }),
  resetChat: () => set({ messages: [] }),

  isTyping: false,
  setIsTyping: (v) => set({ isTyping: v }),
  showPersonaCard: false,
  setShowPersonaCard: (v) => set({ showPersonaCard: v }),
  currentAct: 1,
  setCurrentAct: (act) => set({ currentAct: act }),

  authSession: null,
  setAuthSession: (session) => set({ authSession: session }),
  clearAuthSession: () => set({ authSession: null }),

  sessionId: "",
  ensureSessionId: () => {
    let id = get().sessionId;
    if (!id) {
      id =
        typeof crypto !== "undefined" && "randomUUID" in crypto
          ? crypto.randomUUID()
          : Math.random().toString(36).slice(2);
      set({ sessionId: id });
    }
    return id;
  },
}));
