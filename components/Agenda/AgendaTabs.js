import {
  View,
  TouchableOpacity,
  Text,
  StyleSheet,
  Animated,
  Easing,
} from "react-native";
import { useEffect, useRef, useContext, useState } from "react";
import * as Haptics from "expo-haptics";
import { ThemeContext } from "../../Scr/context/ThemeContext";

const TABS = ["dia", "semana", "mes"];

export default function AgendaTabs({ tab, setTab }) {
  const { colors } = useContext(ThemeContext);

  const translateX = useRef(new Animated.Value(0)).current;
  const scaleY = useRef(new Animated.Value(1)).current;

  const [tabWidth, setTabWidth] = useState(0);

  useEffect(() => {
    if (!tabWidth) return;

    const index = TABS.indexOf(tab);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: index * tabWidth,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scaleY, {
          toValue: 0.7,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(scaleY, {
        toValue: 1,
        tension: 90,
        friction: 6,
        useNativeDriver: true,
      }),
    ]).start(() => {
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    });
  }, [tab, tabWidth]);

  return (
    <View style={styles.wrapper}>
      <View
        style={[styles.container, { backgroundColor: colors.card }]}
        onLayout={(e) => {
          const width = e.nativeEvent.layout.width / TABS.length;
          setTabWidth(width);

          // garante posição correta inicial
          const index = TABS.indexOf(tab);
          translateX.setValue(index * width);
        }}
      >
        {/* Fundo ativo (só renderiza quando já tem largura) */}
        {tabWidth > 0 && (
          <Animated.View
            style={[
              styles.activeBg,
              {
                backgroundColor: colors.primary,
                width: tabWidth,
                transform: [{ translateX }, { scaleY }],
              },
            ]}
          />
        )}

        {TABS.map((item) => (
          <TouchableOpacity
            key={item}
            style={styles.tab}
            activeOpacity={0.85}
            onPress={() => setTab(item)}
          >
            <Text
              style={[
                styles.text,
                {
                  color: tab === item ? "#fff" : colors.text,
                },
              ]}
            >
              {item.charAt(0).toUpperCase() + item.slice(1)}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  wrapper: {
    alignItems: "center",
    marginTop: 14,
  },

  container: {
    flexDirection: "row",
    borderRadius: 30,
    padding: 4,
    width: "90%",
    overflow: "hidden",
  },

  tab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    zIndex: 2,
  },

  text: {
    fontSize: 15,
    fontWeight: "600",
    textTransform: "capitalize",
  },

  activeBg: {
    position: "absolute",
    left: 4,
    top: 4,
    bottom: 4,
    borderRadius: 26,
    zIndex: 1,
  },
});
