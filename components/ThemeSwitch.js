import React, { useContext, useRef, useEffect } from "react";
import { View, Text, TouchableOpacity, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ThemeContext } from "../Scr/context/ThemeContext";

export default function ThemeSwitch() {
  const { darkMode, toggleTheme, colors } = useContext(ThemeContext);

  const translateX = useRef(new Animated.Value(darkMode ? 32 : 0)).current;

  useEffect(() => {
    Animated.spring(translateX, {
      toValue: darkMode ? 32 : 0,
      useNativeDriver: true,
      friction: 6,
    }).start();
  }, [darkMode]);

  return (
    <TouchableOpacity
      activeOpacity={0.9}
      onPress={toggleTheme}
      style={[
        styles.container,
        { backgroundColor: darkMode ? "#1F2937" : "#E5E7EB" },
      ]}
    >
      {/* Ícones fixos */}
      <Ionicons name="sunny" size={16} color="#F59E0B" />
      <Ionicons name="moon" size={16} color="#6366F1" />

      {/* Botão deslizante */}
      <Animated.View
        style={[
          styles.thumb,
          {
            backgroundColor: colors.card,
            transform: [{ translateX }],
          },
        ]}
      >
        <Ionicons
          name={darkMode ? "moon" : "sunny"}
          size={16}
          color={darkMode ? "#6366F1" : "#F59E0B"}
        />
      </Animated.View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    width: 64,
    height: 32,
    borderRadius: 20,
    paddingHorizontal: 8,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  thumb: {
    position: "absolute",
    width: 28,
    height: 28,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    left: 2,
    elevation: 4,
  },
});
