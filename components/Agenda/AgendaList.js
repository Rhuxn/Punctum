import { View, Text, StyleSheet, FlatList } from "react-native";
import { useContext } from "react";
import AgendaItem from "./AgendaItem";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function AgendaList({ data }) {
  const { colors } = useContext(ThemeContext);

  if (!data || data.length === 0) {
    return (
      <View style={styles.empty}>
        <Text style={[styles.emptyText, { color: colors.muted }]}>
          Nenhum agendamento encontrado
        </Text>
      </View>
    );
  }

  // 🔹 Ordena por hora
  const sorted = [...data].sort((a, b) => {
    const [h1, m1] = a.hora.split(":").map(Number);
    const [h2, m2] = b.hora.split(":").map(Number);
    return h1 - h2 || m1 - m2;
  });

  // 🔹 Divide em períodos
  const periods = {
    manha: sorted.filter((i) => Number(i.hora.split(":")[0]) < 12),
    tarde: sorted.filter((i) => {
      const h = Number(i.hora.split(":")[0]);
      return h >= 12 && h < 18;
    }),
    noite: sorted.filter((i) => Number(i.hora.split(":")[0]) >= 18),
  };

  const renderGroup = (title, list, accent) => {
    if (list.length === 0) return null;

    return (
      <View style={styles.group}>
        {/* 🔹 Cabeçalho do período */}
        <View style={styles.groupHeader}>
          <View
            style={[
              styles.periodDot,
              { backgroundColor: accent },
            ]}
          />
          <Text
            style={[
              styles.groupTitle,
              { color: colors.text },
            ]}
          >
            {title}
          </Text>
        </View>

        <FlatList
          data={list}
          keyExtractor={(_, i) => i.toString()}
          scrollEnabled={false}
          ItemSeparatorComponent={() => (
            <View style={styles.separator} />
          )}
          renderItem={({ item }) => (
            <AgendaItem item={item} />
          )}
        />
      </View>
    );
  };

  return (
    <View style={styles.container}>
      {renderGroup("Manhã", periods.manha, colors.warning)}
      {renderGroup("Tarde", periods.tarde, colors.primary)}
      {renderGroup("Noite", periods.noite, colors.muted)}
    </View>
  );
}

/* -------------------- STYLES -------------------- */

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 30,
  },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 20,
  },

  emptyText: {
    fontSize: 15,
  },

  group: {
    marginBottom: 28,
  },

  groupHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 12,
  },

  periodDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 8,
  },

  groupTitle: {
    fontSize: 17,
    fontWeight: "700",
  },

  separator: {
    height: 12,
  },
});
