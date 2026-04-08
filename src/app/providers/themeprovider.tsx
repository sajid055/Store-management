"use client";

import { createContext, useState, useEffect, ReactNode } from "react";

interface ThemeContextType {
  theme: "dark" | "light";
  setTheme: (theme: "dark" | "light") => void;
}

export const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  setTheme: () => {},
});

const getInitialTheme = (): "dark" | "light" => {
  if (typeof window === "undefined") {
    return "dark";
  }

  const savedTheme = localStorage.getItem("theme");
  if (savedTheme === "dark" || savedTheme === "light") {
    return savedTheme;
  }

  const savedPrefs = localStorage.getItem("app-preferences");
  if (savedPrefs) {
    try {
      const parsed = JSON.parse(savedPrefs) as { darkMode?: boolean };
      if (typeof parsed.darkMode === "boolean") {
        return parsed.darkMode ? "dark" : "light";
      }
    } catch {
      return "dark";
    }
  }

  return "dark";
};

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setTheme] = useState<"dark" | "light">(getInitialTheme);

  // Apply theme to document root
  useEffect(() => {
    if (theme === "dark") {
      document.documentElement.classList.add("dark");
      document.documentElement.classList.remove("light");
    } else {
      document.documentElement.classList.add("light");
      document.documentElement.classList.remove("dark");
    }

    localStorage.setItem("theme", theme);

    const savedPrefs = localStorage.getItem("app-preferences");
    if (savedPrefs) {
      try {
        const parsed = JSON.parse(savedPrefs) as Record<string, unknown>;
        localStorage.setItem(
          "app-preferences",
          JSON.stringify({
            ...parsed,
            darkMode: theme === "dark",
          })
        );
      } catch {
        localStorage.setItem(
          "app-preferences",
          JSON.stringify({ darkMode: theme === "dark" })
        );
      }
    } else {
      localStorage.setItem(
        "app-preferences",
        JSON.stringify({ darkMode: theme === "dark" })
      );
    }
  }, [theme]);

  return <ThemeContext.Provider value={{ theme, setTheme }}>{children}</ThemeContext.Provider>;
}
