import { View, Text, StyleSheet } from "react-native";
import { useContext } from "react";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function AgendaHeader() {
  const { colors } = useContext(ThemeContext);

  // 👉 exemplo de data (ajusta se já vier de outro lugar)
  const hoje = new Date();

  const dia = hoje.getDate();
  const semana = hoje.toLocaleDateString("pt-BR", { weekday: "long" });
  const mes = hoje.toLocaleDateString("pt-BR", { month: "long" });

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.primary },
      ]}
    >
      {/* Título */}
      <Text style={styles.title}>Agenda</Text>

      {/* Data (Dia · Semana · Mês) */}
      <View style={styles.dateContainer}>
        <Text style={[styles.dateText, { color: colors.onPrimary || "#fff" }]}>
          {dia}
          <Text style={styles.separator}> · </Text>
          {semana}
          <Text style={styles.separator}> · </Text>
          {mes}
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingTop: 50,
    paddingBottom: 18,
    paddingHorizontal: 20,
    width: "100%",
  },

  title: {
    fontSize: 28,
    fontWeight: "700",
    color: "#FFFFFF",
    textAlign: "center",
  },

  dateContainer: {
    width: "100%",
    alignItems: "center",
    marginTop: 6,
  },

  dateText: {
    fontSize: 14,
    fontWeight: "600",
    opacity: 0.9,
    textAlign: "center",
    letterSpacing: 0.5,
    textTransform: "capitalize",
  },

  separator: {
    opacity: 0.6,
  },
});
