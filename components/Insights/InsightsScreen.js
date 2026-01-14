import React, { useContext, useMemo } from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import Svg, { Rect } from "react-native-svg";
import { AgendaContext } from "../Agenda/AgendaContext";

export default function InsightsScreen() {
  const { agendamentos } = useContext(AgendaContext);

  /* -------------------- MÉTRICAS -------------------- */
  const stats = useMemo(() => {
    const total = agendamentos.length;
    const compareceu = agendamentos.filter(a => a.presencaConfirmada === true).length;
    const faltou = agendamentos.filter(a => a.presencaConfirmada === false).length;
    const pendente = agendamentos.filter(a => a.presencaConfirmada === null).length;

    const taxa = total > 0 ? Math.round((compareceu / total) * 100) : 0;

    return { total, compareceu, faltou, pendente, taxa };
  }, [agendamentos]);

  /* -------------------- TEXTO DE INSIGHT -------------------- */
  const insightTexto = useMemo(() => {
    if (stats.total === 0) return "Nenhum dado ainda. Comece criando agendamentos.";

    if (stats.taxa >= 80) return "Ótimo desempenho! Sua agenda está bem organizada.";
    if (stats.taxa >= 60) return "Bom resultado, mas dá pra melhorar a constância.";
    return "Muitas faltas registradas. Talvez seja hora de ajustes.";
  }, [stats]);

  /* -------------------- UI -------------------- */
  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Insights</Text>
      <Text style={styles.subtitle}>Resumo da sua agenda</Text>

      {/* CARDS */}
      <View style={styles.grid}>
        <Card icon="calendar-outline" label="Total" value={stats.total} />
        <Card icon="checkmark-outline" label="Compareceu" value={stats.compareceu} />
        <Card icon="close-outline" label="Faltou" value={stats.faltou} />
        <Card icon="time-outline" label="Pendentes" value={stats.pendente} />
      </View>

      {/* PROGRESSO */}
      <Text style={styles.section}>Taxa de Comparecimento</Text>
      <ProgressBar value={stats.taxa} />

      {/* GRÁFICO */}
      <Text style={styles.section}>Distribuição</Text>
      <BarChart
        data={[
          { label: "OK", value: stats.compareceu },
          { label: "X", value: stats.faltou },
          { label: "...", value: stats.pendente },
        ]}
      />

      {/* INSIGHT */}
      <View style={styles.insightBox}>
        <Ionicons name="bulb-outline" size={22} color="#1A73E8" />
        <Text style={styles.insightText}>{insightTexto}</Text>
      </View>
    </ScrollView>
  );
}

/* -------------------- COMPONENTS -------------------- */

function Card({ icon, label, value }) {
  return (
    <View style={styles.card}>
      <Ionicons name={icon} size={24} color="#1A73E8" />
      <Text style={styles.cardValue}>{value}</Text>
      <Text style={styles.cardLabel}>{label}</Text>
    </View>
  );
}

function ProgressBar({ value }) {
  return (
    <View style={styles.progressContainer}>
      <View style={[styles.progressFill, { width: `${value}%` }]} />
      <Text style={styles.progressText}>{value}%</Text>
    </View>
  );
}

function BarChart({ data }) {
  const max = Math.max(...data.map(d => d.value), 1);

  return (
    <View style={styles.chart}>
      <Svg height={110} width="100%">
        {data.map((item, index) => {
          const barHeight = (item.value / max) * 80;
          return (
            <Rect
              key={index}
              x={index * 70 + 40}
              y={90 - barHeight}
              width={28}
              height={barHeight}
              rx={6}
              fill="#1A73E8"
              opacity={0.7}
            />
          );
        })}
      </Svg>

      <View style={styles.chartLabels}>
        {data.map((item, i) => (
          <Text key={i} style={styles.chartLabel}>{item.label}</Text>
        ))}
      </View>
    </View>
  );
}

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F6F8",
    padding: 20,
    paddingTop: 40,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    color: "#1A73E8",
  },
  subtitle: {
    fontSize: 15,
    color: "#666",
    marginBottom: 20,
  },
  section: {
    marginTop: 26,
    marginBottom: 10,
    fontSize: 15,
    fontWeight: "700",
    color: "#333",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
  },
  card: {
    width: "48%",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    marginBottom: 14,
    alignItems: "center",
    elevation: 2,
  },
  cardValue: {
    fontSize: 22,
    fontWeight: "700",
    marginTop: 6,
    color: "#222",
  },
  cardLabel: {
    fontSize: 13,
    color: "#777",
    marginTop: 2,
  },
  progressContainer: {
    height: 18,
    backgroundColor: "#E0E0E0",
    borderRadius: 10,
    overflow: "hidden",
    justifyContent: "center",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#1A73E8",
  },
  progressText: {
    position: "absolute",
    alignSelf: "center",
    fontSize: 12,
    fontWeight: "700",
    color: "#fff",
  },
  chart: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    paddingVertical: 10,
    elevation: 2,
  },
  chartLabels: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginTop: 6,
  },
  chartLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#555",
  },
  insightBox: {
    marginTop: 28,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    elevation: 2,
  },
  insightText: {
    fontSize: 14,
    color: "#444",
    flex: 1,
  },
});
