"use client";

import {
  ReactNode,
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";
import { safeLocalStorage } from "@/utils/localStorage";

const COOKIE_NAME = "active_theme";
const DEFAULT_THEME = "default";

function setThemeCookie(theme: string) {
  if (typeof window === "undefined") return;

  const cookie = `${COOKIE_NAME}=${theme}; path=/; max-age=31536000; SameSite=Lax; ${window.location.protocol === "https:" ? "Secure;" : ""}`;
  document.cookie = cookie;
  safeLocalStorage.setItem(COOKIE_NAME, theme);
}

type ThemeContextType = {
  activeTheme: string;
  setActiveTheme: (theme: string) => void;
};

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ActiveThemeProvider({
  children,
  initialTheme,
}: {
  children: ReactNode;
  initialTheme?: string;
}) {
  const [activeTheme, setActiveTheme] = useState<string>(() => {
    if (typeof window !== "undefined") {
      // First try to get from localStorage
      const storedTheme = safeLocalStorage.getItem(COOKIE_NAME);
      if (storedTheme) return storedTheme;
    }
    // Then try initialTheme prop
    if (initialTheme) return initialTheme;
    // Finally fallback to default
    return DEFAULT_THEME;
  });

  useEffect(() => {
    // Update cookie and localStorage when theme changes
    setThemeCookie(activeTheme);

    // Only manipulate DOM if we're in the browser
    if (typeof window !== "undefined" && typeof document !== "undefined") {
      // Remove all existing theme classes
      Array.from(document.body.classList)
        ?.filter((className) => className.startsWith("theme-"))
        ?.forEach((className) => {
          document.body.classList.remove(className);
        });

      // Add new theme class
      document.body.classList.add(`theme-blue`);
      if (activeTheme.endsWith("-scaled")) {
        document.body.classList.add("theme-scaled");
      }
    }
  }, [activeTheme]);

  return (
    <ThemeContext.Provider value={{ activeTheme, setActiveTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useThemeConfig() {
  const context = useContext(ThemeContext);
  if (context === undefined) {
    throw new Error(
      "useThemeConfig must be used within an ActiveThemeProvider"
    );
  }
  return context;
}
