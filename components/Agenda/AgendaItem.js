import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Animated,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useContext, useRef, useEffect } from "react";
import { AgendaContext } from "./AgendaContext";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function AgendaItem({ item }) {
  const {
    removerAgendamento,
    setAgendamentoPresenca,
    setModalPresencaVisible,
  } = useContext(AgendaContext);

  const { colors, darkMode } = useContext(ThemeContext);

  const slide = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(slide, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, []);

  const openModal = () => {
    setAgendamentoPresenca(item);
    setModalPresencaVisible(true);
  };

  return (
    <Animated.View
      style={{
        opacity: slide,
        transform: [
          {
            translateY: slide.interpolate({
              inputRange: [0, 1],
              outputRange: [15, 0],
            }),
          },
        ],
      }}
    >
      {/* CONTAINER DA SOMBRA */}
      <View
        style={[
          styles.shadow,
          {
            shadowColor: darkMode ? "#000" : "#000",
          },
        ]}
      >
        {/* CARD */}
        <TouchableOpacity
          activeOpacity={0.9}
          onPress={openModal}
          style={[
            styles.card,
            {
              backgroundColor: colors.card,
              borderColor: colors.border,
            },
          ]}
        >
          {/* Avatar */}
          <View style={styles.avatar}>
            <Ionicons name="person" size={22} color="#fff" />
          </View>

          {/* Infos */}
          <View style={styles.info}>
            <Text
              style={[styles.nome, { color: colors.text }]}
              numberOfLines={1}
            >
              {item.cliente}
            </Text>

            <Text
              style={[styles.servico, { color: colors.muted }]}
              numberOfLines={1}
            >
              {item.servico}
            </Text>

            <View style={styles.footer}>
              <Ionicons
                name="calendar-outline"
                size={14}
                color={colors.muted}
              />
              <Text style={[styles.data, { color: colors.muted }]}>
                {item.data}
              </Text>
            </View>
          </View>

          {/* Direita */}
          <View style={styles.right}>
            <View style={styles.horaBadge}>
              <Ionicons name="time-outline" size={14} color="#fff" />
              <Text style={styles.horaText}>{item.hora}</Text>
            </View>

            <TouchableOpacity
              onPress={() => removerAgendamento(item)}
              style={styles.deleteBtn}
            >
              <Ionicons
                name="trash-outline"
                size={18}
                color={colors.danger}
              />
            </TouchableOpacity>
          </View>
        </TouchableOpacity>
      </View>
    </Animated.View>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  shadow: {
    marginBottom: 14,
    borderRadius: 18,
    backgroundColor: "transparent",

    ...Platform.select({
      android: {
        elevation: 6,
      },
      ios: {
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.25,
        shadowRadius: 6,
      },
    }),
  },

  card: {
    flexDirection: "row",
    alignItems: "center",
    padding: 14,
    borderRadius: 18,
  },

  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#6366F1",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },

  info: {
    flex: 1,
  },

  nome: {
    fontSize: 16,
    fontWeight: "700",
  },

  servico: {
    fontSize: 14,
    marginTop: 2,
  },

  footer: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 4,
  },

  data: {
    fontSize: 12,
  },

  right: {
    alignItems: "flex-end",
    gap: 10,
  },

  horaBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#6366F1",
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 20,
    gap: 4,
  },

  horaText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 13,
  },

  deleteBtn: {
    padding: 6,
  },
});
