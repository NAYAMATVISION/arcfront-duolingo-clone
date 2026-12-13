"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter } from "next/navigation";
import {
  api,
  clearActiveUserId,
  getActiveUserId,
  setActiveUserId,
} from "@/lib/api";
import type { User } from "@/types/duolingo";

interface Toast {
  id: number;
  message: string;
  type: "success" | "error" | "info";
}

interface UserContextValue {
  user: User | null;
  activeUserId: number | null;
  loading: boolean;
  displayName: string;
  setDisplayName: (n: string) => void;
  refreshUser: () => Promise<void>;
  loginAsUser: (username: string, isSignup: boolean) => Promise<User>;
  loginAsDemoLearner: () => Promise<User>;
  logout: () => void;
  showToast: (message: string, type?: Toast["type"]) => void;
  heartModalOpen: boolean;
  setHeartModalOpen: (open: boolean) => void;
  toasts: Toast[];
  isDark: boolean;
  toggleTheme: () => void;
}

const UserContext = createContext<UserContextValue | null>(null);

const LS_NAME = "duo_display_name";
const LS_THEME = "duo_theme";

export function UserProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeUserId, setActiveUserIdState] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [heartModalOpen, setHeartModalOpen] = useState(false);
  const [isDark, setIsDark] = useState(true);
  const [displayName, setDisplayNameState] = useState("Nayamat");
  const toastId = useRef(0);

  /* Apply theme to <html> */
  useEffect(() => {
    const savedTheme = localStorage.getItem(LS_THEME);
    if (savedTheme) setIsDark(savedTheme === "dark");
  }, []);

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
    const rawId = getActiveUserId();
    if (!rawId) {
      setActiveUserIdState(null);
      setUser(null);
      return;
    }
    const uid = Number(rawId);
    if (!uid || Number.isNaN(uid)) {
      clearActiveUserId();
      setActiveUserIdState(null);
      setUser(null);
      return;
    }
    setActiveUserIdState(uid);
    try {
      const u = await api.getUser();
      setUser(u);
      setDisplayNameState(u.display_name);
    } catch {
      /* backend offline */
    }
  }, []);

  /* Hydrate activeUserId from localStorage once on client; do NOT default to "1" */
  useEffect(() => {
    refreshUser().finally(() => setLoading(false));
  }, [refreshUser]);

  const loginAsUser = useCallback(
    async (username: string, isSignup: boolean): Promise<User> => {
      const u = await api.loginOrRegister({
        username,
        display_name: username.trim(),
        is_signup: isSignup,
      });
      setActiveUserId(u.id);
      setActiveUserIdState(u.id);
      setUser(u);
      setDisplayNameState(u.display_name);
      localStorage.setItem(LS_NAME, u.display_name);
      return u;
    },
    []
  );

  const loginAsDemoLearner = useCallback(async (): Promise<User> => {
    setActiveUserId("1");
    setActiveUserIdState(1);
    const u = await api.getUser();
    setUser(u);
    setDisplayNameState(u.display_name);
    localStorage.setItem(LS_NAME, u.display_name);
    return u;
  }, []);

  const logout = useCallback(() => {
    clearActiveUserId();
    try {
      localStorage.removeItem(LS_NAME);
    } catch {
      // ignore
    }
    setActiveUserIdState(null);
    setUser(null);
    setDisplayNameState("Nayamat");
    router.replace("/welcome");
  }, [router]);

  const showToast = useCallback(
    (message: string, type: Toast["type"] = "success") => {
      const id = ++toastId.current;
      setToasts((prev) => [...prev, { id, message, type }]);
      setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
    },
    []
  );

  return (
    <UserContext.Provider
      value={{
        user,
        activeUserId,
        loading,
        displayName,
        setDisplayName,
        refreshUser,
        loginAsUser,
        loginAsDemoLearner,
        logout,
        showToast,
        heartModalOpen,
        setHeartModalOpen,
        toasts,
        isDark,
        toggleTheme,
      }}
    >
      {children}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[100] flex flex-col gap-2 items-center pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`px-5 py-3 rounded-2xl font-bold text-white text-sm shadow-xl animate-bounce-in ${
              t.type === "success"
                ? "bg-[#58CC02]"
                : t.type === "error"
                ? "bg-[#FF4B4B]"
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
