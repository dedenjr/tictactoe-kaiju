import { create } from "zustand";

const STORAGE_KEY = "kaiju_crisis_audio_muted";

interface AudioStoreState {
  isMuted: boolean;
  isInitialized: boolean;
  hydrate: () => void;
  toggleMute: () => void;
  setMuted: (muted: boolean) => void;
}

export const useAudioStore = create<AudioStoreState>((set) => ({
  isMuted: false,
  isInitialized: false,

  hydrate: () => {
    if (typeof window === "undefined") return;
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      set({
        isMuted: saved === "true",
        isInitialized: true,
      });
    } catch {
      set({ isInitialized: true });
    }
  },

  toggleMute: () => {
    set((state) => {
      const nextMuted = !state.isMuted;
      if (typeof window !== "undefined") {
        try {
          window.localStorage.setItem(STORAGE_KEY, String(nextMuted));
        } catch {
          // Ignore storage quota / privacy mode errors
        }
      }
      return { isMuted: nextMuted };
    });
  },

  setMuted: (muted) => {
    if (typeof window !== "undefined") {
      try {
        window.localStorage.setItem(STORAGE_KEY, String(muted));
      } catch {
        // Ignore
      }
    }
    set({ isMuted: muted });
  },
}));
