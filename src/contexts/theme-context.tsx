import { createContext, useCallback, useContext, useMemo, useState } from "react";
import { useColorScheme } from "react-native";

import { Colors, Theme } from "@/constants/theme";

export type ThemeMode = keyof typeof Colors;

type ThemeContextValue = {
  theme: Theme;
  mode: ThemeMode;
  toggleTheme: () => void;
};

export const ThemeContext = createContext<ThemeContextValue | null>(null);

function useThemeContext(): ThemeContextValue {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("Theme hooks must be used within a ThemeProvider.");
  }
  return context;
}

export function useAppTheme(): Theme {
  return useThemeContext().theme;
}

export function useThemeMode() {
  const { mode, toggleTheme } = useThemeContext();
  return { mode, toggleTheme };
}

type ThemeProviderProps = {
  children: React.ReactNode;
};

export function ThemeProvider({ children }: ThemeProviderProps) {
  const scheme = useColorScheme();
  const [themeOverride, setThemeOverride] = useState<ThemeMode | null>(null);
  const mode = themeOverride ?? scheme ?? "light";
  const toggleTheme = useCallback(
    () =>
      setThemeOverride((current) => {
        const currentMode = current ?? scheme ?? "light";
        return currentMode === "dark" ? "light" : "dark";
      }),
    [scheme],
  );
  const theme = useMemo(() => Colors[mode], [mode]);
  const contextValue = useMemo(
    () => ({ theme, mode, toggleTheme }),
    [theme, mode, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={contextValue}>
      {children}
    </ThemeContext.Provider>
  );
}
