import React, {
  createContext,
  useState,
  useMemo,
  useEffect,
} from "react";
import { StatusBar, Platform } from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

export const ThemeContext = createContext();

/* ===============================
   🌞 LIGHT THEME
================================ */
const lightColors = {
  background: "#F4F5F7",
  card: "#FFFFFF",
  cardElevated: "#F9FAFB",

  text: "#111827",
  muted: "#6B7280",

  primary: "#6366F1",

  border: "#E5E7EB",
  danger: "#EF4444",
  success: "#22C55E",
  warning: "#FACC15",
};

/* ===============================
   🌙 DARK THEME (REFINADO)
================================ */
const darkColors = {
  background: "#0B1220",     // fundo mais profundo
  card: "#111827",           // card com destaque
  cardElevated: "#161E2E",   // cards/modais importantes

  text: "#E5E7EB",           // branco suave
  muted: "#9CA3AF",

  primary: "#6366F1",

  border: "#1F2937",         // borda sutil
  danger: "#F87171",
  success: "#22C55E",
  warning: "#FBBF24",
};

export function ThemeProvider({ children }) {
  const [theme, setTheme] = useState("light");

  /* ===============================
     🔁 CARREGA TEMA SALVO
  ================================ */
  useEffect(() => {
    AsyncStorage.getItem("@theme").then(saved => {
      if (saved) setTheme(saved);
    });
  }, []);

  /* ===============================
     🌗 TOGGLE THEME
  ================================ */
  const toggleTheme = async () => {
    const nextTheme = theme === "light" ? "dark" : "light";
    setTheme(nextTheme);
    await AsyncStorage.setItem("@theme", nextTheme);
  };

  const colors = theme === "dark" ? darkColors : lightColors;

  /* ===============================
     📦 CONTEXT VALUE
  ================================ */
  const value = useMemo(
    () => ({
      theme,
      darkMode: theme === "dark",
      toggleTheme,
      colors,
    }),
    [theme]
  );

  return (
    <ThemeContext.Provider value={value}>
      <StatusBar
        barStyle={theme === "dark" ? "light-content" : "dark-content"}
        backgroundColor={
          Platform.OS === "android" ? colors.background : undefined
        }
      />
      {children}
    </ThemeContext.Provider>
  );
}
