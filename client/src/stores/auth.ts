import { create } from "zustand";
import { isTokenExpired } from "../utils/auth";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
};

type AuthState = {
  accessToken: string | null;
  admin: AdminUser | null;
  isLoading: boolean;
  setAuth: (payload: { accessToken: string; admin: AdminUser }) => void;
  clearAuth: () => void;
  setLoading: (v: boolean) => void;
  hydrateFromStorage: () => void;
};

const LS_KEY = "suvan_admin_auth";

export const useAuthStore = create<AuthState>((set) => ({
  accessToken: null,
  admin: null,
  isLoading: false,

  setAuth: ({ accessToken, admin }) => {
    localStorage.setItem(
      LS_KEY,
      JSON.stringify({ accessToken, admin, t: Date.now() })
    );
    set({ accessToken, admin });
  },

  clearAuth: () => {
    localStorage.removeItem(LS_KEY);
    set({ accessToken: null, admin: null });
  },

  setLoading: (v) => set({ isLoading: v }),

  hydrateFromStorage: () => {
    try {
      const raw = localStorage.getItem(LS_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (parsed?.accessToken && parsed?.admin && !isTokenExpired(parsed.accessToken)) {
        set({ accessToken: parsed.accessToken, admin: parsed.admin });
      } else {
        // Clear expired token
        localStorage.removeItem(LS_KEY);
        set({ accessToken: null, admin: null });
      }
    } catch {
      // Clear corrupted data
      localStorage.removeItem(LS_KEY);
      set({ accessToken: null, admin: null });
    }
  },
}));
