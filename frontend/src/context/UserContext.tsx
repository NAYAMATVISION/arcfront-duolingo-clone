"use client";

import React, {
  createContext, useCallback, useContext,
  useEffect, useRef, useState,
} from "react";
import { api } from "@/lib/api";
import type { User } from "@/types/duolingo";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface UserContextValue {
  user: User | null;
  loading: boolean;
  displayName: string;           // overrideable display name
  setDisplayName: (n: string) => void;
  refreshUser: () => Promise<void>;
  showToast: (message: string, type?: Toast["type"]) => void;
  heartModalOpen: boolean;
  setHeartModalOpen: (open: boolean) => void;
  toasts: Toast[];
  isDark: boolean;
  toggleTheme: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

const LS_NAME  = "duo_display_name";
const LS_THEME = "duo_theme";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser]                     = useState<User | null>(null);
  const [loading, setLoading]               = useState(true);
  const [toasts, setToasts]                 = useState<Toast[]>([]);
  const [heartModalOpen, setHeartModalOpen] = useState(false);
  const [isDark, setIsDark]                 = useState(true);
  const [displayName, setDisplayNameState]  = useState("Nayamat");
  const toastId = useRef(0);

  /* Hydrate from localStorage once on client */
  useEffect(() => {
    const savedName  = localStorage.getItem(LS_NAME);
    const savedTheme = localStorage.getItem(LS_THEME);
    if (savedName)  setDisplayNameState(savedName);
    if (savedTheme) setIsDark(savedTheme === "dark");
  }, []);

  /* Apply theme to <html> */
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", isDark ? "dark" : "light");
    localStorage.setItem(LS_THEME, isDark ? "dark" : "light");
  }, [isDark]);

  const toggleTheme = useCallback(() => setIsDark((d) => !d), []);

  const setDisplayName = useCallback((n: string) => {
    setDisplayNameState(n);
    localStorage.setItem(LS_NAME, n);
  }, []);

  const refreshUser = useCallback(async () => {
    try {
      const u = await api.getUser();
      setUser(u);
    } catch { /* backend offline */ }
  }, []);

  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  /* Sync displayName from API user on first load if no override */
  useEffect(() => {
    if (user && !localStorage.getItem(LS_NAME)) {
      setDisplayNameState(user.display_name);
    }
  }, [user]);

  const showToast = useCallback(
    (message: string, type: Toast["type"] = "success") => {
      const id = ++toastId.current;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
    },
    []
  );

  return (
    <UserContext.Provider value={{
      user, loading, displayName, setDisplayName,
      refreshUser, showToast,
      heartModalOpen, setHeartModalOpen, toasts,
      isDark, toggleTheme,
    }}>
      {children}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-3 rounded-2xl font-bold text-white text-sm shadow-xl animate-bounce-in ${
              t.type === "success" ? "bg-[#58CC02]"
              : t.type === "error" ? "bg-[#FF4B4B]"
              : "bg-[#49C0F8]"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </UserContext.Provider>
  );
}

export function useUser(): UserContextValue {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error("useUser must be used within UserProvider");
  return ctx;
}
