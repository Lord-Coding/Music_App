/**
 * Learn more about light and dark modes:
 * https://docs.expo.dev/guides/color-schemes/
 */

import { useAppTheme, useThemeMode as useThemeModeContext } from "@/contexts/theme-context";


export function useTheme() {
  return useAppTheme();
}

export function useThemeMode() {
  return useThemeModeContext();
}
