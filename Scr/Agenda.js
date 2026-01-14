import { View, StyleSheet, Animated, Text, ScrollView } from "react-native";
import { useState, useContext, useRef, useEffect } from "react";

import AgendaHeader from "../components/Agenda/AgendaHeader";
import AgendaTabs from "../components/Agenda/AgendaTabs";
import AgendaList from "../components/Agenda/AgendaList";

import { AgendaContext } from "../components/Agenda/AgendaContext";
import { ThemeContext } from "../Scr/context/ThemeContext";

export default function AgendaScreen() {
  const [tab, setTab] = useState("dia");
  const fade = useRef(new Animated.Value(1)).current;

  const { agendaDiaria, agendaSemanal, agendaMensal } =
    useContext(AgendaContext);

  const { colors } = useContext(ThemeContext);

  const getData = () => {
    switch (tab) {
      case "dia":
        return agendaDiaria;
      case "semana":
        return agendaSemanal;
      case "mes":
        return agendaMensal;
      default:
        return [];
    }
  };

  const data = getData();

  const animate = () => {
    fade.setValue(0);
    Animated.timing(fade, {
      toValue: 1,
      duration: 250,
      useNativeDriver: true,
    }).start();
  };

  useEffect(() => {
    animate();
  }, [tab]);

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <AgendaHeader />

      <View
        style={[
          styles.wrapper,
          {
            backgroundColor: colors.card,
            borderTopWidth: tab === "dia" ? 2 : 0,
            borderTopColor: colors.primary,
          },
        ]}
      >
        <AgendaTabs
          tab={tab}
          setTab={(v) => {
            setTab(v);
            animate();
          }}
        />

        {/* 🔹 CONTEXTO */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {tab === "dia" && "Hoje"}
          {tab === "semana" && "Próximos 7 dias"}
          {tab === "mes" && "Este mês"}
        </Text>

        <Text style={[styles.sectionSubtitle, { color: colors.muted }]}>
          {data.length} agendamento{data.length !== 1 && "s"}
        </Text>

        {/* 🔹 TIMELINE */}
        <View style={styles.timelineHint}>
          <View
            style={[
              styles.timelineDot,
              { backgroundColor: colors.primary },
            ]}
          />
          <View
            style={[
              styles.timelineLine,
              { backgroundColor: colors.border },
            ]}
          />
        </View>

        {/* 🔹 SOMENTE A LISTA TEM SCROLL */}
        <Animated.View style={{ flex: 1, opacity: fade }}>
          {data.length === 0 ? (
            <View style={styles.empty}>
              <Text style={styles.emptyIcon}>
                {tab === "dia" ? "📅" : tab === "semana" ? "🗂️" : "🗓️"}
              </Text>

              <Text
                style={[
                  styles.emptyTitle,
                  { color: colors.primary },
                ]}
              >
                Nenhum agendamento
              </Text>

              <Text
                style={[
                  styles.emptySubtitle,
                  { color: colors.muted },
                ]}
              >
                Não há registros nesta visualização.
              </Text>
            </View>
          ) : (
            <ScrollView
              showsVerticalScrollIndicator={false}
              contentContainerStyle={{ paddingBottom: 40 }}
            >
              <AgendaList data={data} />
            </ScrollView>
          )}
        </Animated.View>
      </View>
    </View>
  );
}

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },

  wrapper: {
    flex: 1,
    marginTop: -20,
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: 10,
    elevation: 6,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    marginLeft: 16,
    marginTop: 10,
  },

  sectionSubtitle: {
    fontSize: 13,
    marginLeft: 16,
    marginBottom: 10,
  },

  timelineHint: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: 16,
    marginBottom: 8,
  },

  timelineDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },

  timelineLine: {
    flex: 1,
    height: 1,
    marginRight: 16,
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },

  emptyIcon: {
    fontSize: 48,
    marginBottom: 10,
  },

  emptyTitle: {
    fontSize: 20,
    fontWeight: "700",
  },

  emptySubtitle: {
    marginTop: 5,
    fontSize: 14,
    textAlign: "center",
  },
});
