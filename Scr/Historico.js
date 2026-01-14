import React, {
  useContext,
  useState,
  useMemo,
  useRef,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Animated,
  Easing,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import Constants from "expo-constants";
import * as Haptics from "expo-haptics";

import { AgendaContext } from "../components/Agenda/AgendaContext";
import { ThemeContext } from "../Scr/context/ThemeContext";

/* --------------------------------------------------
   🔧 Converte data + hora
--------------------------------------------------- */
const parseDataHora = (data, hora) => {
  if (!data || !hora) return null;

  if (data.includes("/")) {
    const [dia, mes, ano] = data.split("/");
    const [h, m] = hora.split(":");
    return new Date(ano, mes - 1, dia, h, m);
  }

  return new Date(`${data}T${hora}:00`);
};

const PRESENCA_TABS = ["todos", "compareceu", "faltou"];

export default function HistoricoScreen() {
  const { agendamentos } = useContext(AgendaContext);
  const { colors } = useContext(ThemeContext);

  const [filtroCliente, setFiltroCliente] = useState("");
  const [filtroData, setFiltroData] = useState("");
  const [filtroPresenca, setFiltroPresenca] = useState("todos");
  const [ordem, setOrdem] = useState("desc");

  /* --------------------------------------------------
     🎞 animação filtro presença (FIX)
  --------------------------------------------------- */
  const translateX = useRef(new Animated.Value(0)).current;
  const scaleY = useRef(new Animated.Value(1)).current;
  const [tabWidth, setTabWidth] = useState(0);

  useEffect(() => {
    if (!tabWidth) return;

    const index = PRESENCA_TABS.indexOf(filtroPresenca);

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
      Haptics.selectionAsync();
    });
  }, [filtroPresenca, tabWidth]);

  /* --------------------------------------------------
     📜 Histórico filtrado
  --------------------------------------------------- */
  const historicoFiltrado = useMemo(() => {
    let lista = [...agendamentos];
    const agora = new Date();

    lista = lista.filter((item) => {
      const dh = parseDataHora(item.data, item.hora);
      return dh && (dh < agora || item.presencaConfirmada !== null);
    });

    if (filtroCliente) {
      lista = lista.filter((i) =>
        i.cliente?.toLowerCase().includes(filtroCliente.toLowerCase())
      );
    }

    if (filtroData) {
      lista = lista.filter((i) => i.data?.includes(filtroData));
    }

    if (filtroPresenca === "compareceu") {
      lista = lista.filter((i) => i.presencaConfirmada === true);
    }

    if (filtroPresenca === "faltou") {
      lista = lista.filter((i) => i.presencaConfirmada === false);
    }

    lista.sort((a, b) => {
      const da = parseDataHora(a.data, a.hora);
      const db = parseDataHora(b.data, b.hora);
      return ordem === "desc" ? db - da : da - db;
    });

    return lista;
  }, [agendamentos, filtroCliente, filtroData, filtroPresenca, ordem]);

  const limparFiltros = () => {
    setFiltroCliente("");
    setFiltroData("");
    setFiltroPresenca("todos");
    setOrdem("desc");
  };

  /* --------------------------------------------------
     🎴 Card
  --------------------------------------------------- */
  const renderItem = ({ item }) => (
    <View style={[styles.card, { backgroundColor: colors.card }]}>
      <View style={styles.row}>
        <Text style={[styles.hora, { backgroundColor: colors.primary }]}>
          {item.hora}
        </Text>

        <View style={{ flex: 1 }}>
          <Text style={[styles.cliente, { color: colors.text }]}>
            {item.cliente}
          </Text>

          <Text style={{ color: colors.muted }}>
            {item.servico}
          </Text>

          <Text style={{ color: colors.muted, fontSize: 13 }}>
            {item.data} —{" "}
            {item.presencaConfirmada ? "Compareceu" : "Não compareceu"}
          </Text>

          {item.observacoes ? (
            <Text style={[styles.obs, { color: colors.muted }]}>
              Obs: {item.observacoes}
            </Text>
          ) : null}
        </View>
      </View>
    </View>
  );

  return (
    <SafeAreaView
      style={[styles.safe, { backgroundColor: colors.background }]}
      edges={["top"]}
    >
      <View style={styles.container}>
        {/* 🔎 FILTROS */}
        <View style={styles.filtrosContainer}>
          <TextInput
            placeholder="Buscar cliente"
            placeholderTextColor={colors.muted}
            value={filtroCliente}
            onChangeText={setFiltroCliente}
            style={[
              styles.input,
              { backgroundColor: colors.card, color: colors.text },
            ]}
          />

          <TextInput
            placeholder="Filtrar por data (DD/MM)"
            placeholderTextColor={colors.muted}
            value={filtroData}
            onChangeText={setFiltroData}
            style={[
              styles.input,
              { backgroundColor: colors.card, color: colors.text },
            ]}
          />

          {/* PRESENÇA */}
          <View
            style={[
              styles.filtroWrapper,
              { backgroundColor: colors.border },
            ]}
            onLayout={(e) => {
              const width =
                e.nativeEvent.layout.width / PRESENCA_TABS.length;
              setTabWidth(width);

              const index =
                PRESENCA_TABS.indexOf(filtroPresenca);
              translateX.setValue(index * width);
            }}
          >
            {tabWidth > 0 && (
              <Animated.View
                style={[
                  styles.filtroIndicador,
                  {
                    width: tabWidth,
                    backgroundColor: colors.primary,
                    transform: [{ translateX }, { scaleY }],
                  },
                ]}
              />
            )}

            {PRESENCA_TABS.map((tipo) => (
              <TouchableOpacity
                key={tipo}
                style={styles.filtroBtn}
                onPress={() => setFiltroPresenca(tipo)}
              >
                <Text
                  style={{
                    color:
                      filtroPresenca === tipo
                        ? "#FFFFFF"
                        : colors.text,
                    fontWeight: "600",
                  }}
                >
                  {tipo === "todos"
                    ? "Todos"
                    : tipo === "compareceu"
                    ? "Compareceu"
                    : "Faltou"}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          {/* ORDEM + LIMPAR */}
          <View style={styles.linhaAcoes}>
            <TouchableOpacity
              onPress={() =>
                setOrdem((o) => (o === "desc" ? "asc" : "desc"))
              }
            >
              <Text style={[styles.ordemText, { color: colors.text }]}>
                {ordem === "desc"
                  ? "Mais recentes ↓"
                  : "Mais antigos ↑"}
              </Text>
            </TouchableOpacity>

            <TouchableOpacity onPress={limparFiltros}>
              <Text style={[styles.limparText, { color: colors.primary }]}>
                Limpar
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* 📜 LISTA */}
        {historicoFiltrado.length === 0 ? (
          <View style={styles.empty}>
            <Text style={{ color: colors.muted, fontSize: 16 }}>
              Nenhum agendamento encontrado
            </Text>
          </View>
        ) : (
          <FlatList
            data={historicoFiltrado}
            keyExtractor={(item, i) =>
              item.id ?? `${item.data}-${item.hora}-${i}`
            }
            renderItem={renderItem}
            contentContainerStyle={{ paddingBottom: 30 }}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */

const styles = StyleSheet.create({
  safe: { flex: 1 },
  container: { flex: 1 },

  filtrosContainer: {
    paddingHorizontal: 20,
    paddingTop: Constants.statusBarHeight + 12,
    paddingBottom: 12,
  },

  input: {
    padding: 12,
    borderRadius: 10,
    marginBottom: 10,
    fontSize: 14,
  },

  filtroWrapper: {
    flexDirection: "row",
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 10,
    height: 40,
  },

  filtroIndicador: {
    position: "absolute",
    height: "100%",
    borderRadius: 8,
    zIndex: 0,
  },

  filtroBtn: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    zIndex: 1,
  },

  linhaAcoes: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginTop: 6,
  },

  ordemText: { fontWeight: "700" },
  limparText: { fontWeight: "700" },

  empty: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  card: {
    padding: 15,
    marginHorizontal: 20,
    marginVertical: 6,
    borderRadius: 12,
    elevation: 3,
  },

  row: {
    flexDirection: "row",
  },

  hora: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 20,
    fontWeight: "700",
    marginRight: 15,
    minWidth: 68,
    textAlign: "center",
    alignSelf: "flex-start",
    color: "#FFFFFF",
  },

  cliente: {
    fontSize: 16,
    fontWeight: "700",
  },

  obs: {
    fontSize: 13,
    marginTop: 4,
    fontStyle: "italic",
  },
});
