import React, {
  useState,
  useContext,
  useMemo,
  useRef,
  useEffect,
} from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Dimensions,
  Modal,
  TextInput,
  Animated,
  Easing,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { Platform } from "react-native";

import { AgendaContext } from "../components/Agenda/AgendaContext";
import { ThemeContext } from "./context/ThemeContext";

import InfoModal from "../components/Ui/InfoModal";
import ConfirmModal from "../components/Ui/ConfirmModal";
import ModalPresenca from "../components/Agenda/ModalPresenca";

const { width } = Dimensions.get("window");
const CARD_WIDTH = (width - 20 - 20 - 12) / 2;
const PERIODOS = ["dia", "semana", "mes"];

export default function Dashboard() {
  const { colors } = useContext(ThemeContext);

  const {
    agendamentos = [],
    adicionarAgendamento,
    setModalPresencaVisible,
    setAgendamentoPresenca,
  } = useContext(AgendaContext);

  const styles = useMemo(() => createStyles(colors), [colors]);

  const [periodo, setPeriodo] = useState("dia");
  const [modalVisible, setModalVisible] = useState(false);


  // Form
  const [cliente, setCliente] = useState("");
  const [servico, setServico] = useState("");
  const [data, setData] = useState("");
  const [hora, setHora] = useState("");
  const [observacoes, setObservacoes] = useState("");

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const [infoVisible, setInfoVisible] = useState(false);
  const [confirmVisible, setConfirmVisible] = useState(false);

  // -------- ANIMAÇÃO SELETOR --------
  const translateX = useRef(new Animated.Value(0)).current;
  const scaleY = useRef(new Animated.Value(1)).current;
  const [tabWidth, setTabWidth] = useState(0);

  useEffect(() => {
    if (!tabWidth) return;

    const index = PERIODOS.indexOf(periodo);

    Animated.sequence([
      Animated.parallel([
        Animated.timing(translateX, {
          toValue: index * tabWidth,
          duration: 180,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: true,
        }),
        Animated.timing(scaleY, {
          toValue: 0.85,
          duration: 120,
          useNativeDriver: true,
        }),
      ]),
      Animated.spring(scaleY, {
        toValue: 1,
        friction: 6,
        tension: 90,
        useNativeDriver: true,
      }),
    ]).start();
  }, [periodo, tabWidth]);

  /* ---------------- LÓGICA ---------------- */

  const confirmarSalvar = () => {
    if (!cliente || !servico || !data || !hora) {
      setInfoVisible(true);
      return;
    }

    setModalVisible(false); // 👈 fecha o modal principal
    setTimeout(() => {
      setConfirmVisible(true); // 👈 abre o confirm depois
    }, 200);
  };

const formatTime = (value) => {
  if (typeof value === "string") return value;
  return value.toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
};

  const salvarAgendamento = () => {
  adicionarAgendamento({
    cliente,
    servico,
    data, // 👈 JÁ ESTÁ CORRETA
    hora,
    observacoes,
    presencaConfirmada: null,
  });

  setCliente("");
  setServico("");
  setData("");
  setHora("");
  setObservacoes("");
  setModalVisible(false);
  setConfirmVisible(false);
};



  const parseDataHora = (data, hora) => {
    if (!data || !hora) return new Date(0);
    const [d, m, a] = data.split("/");
    const [h, min] = hora.split(":");
    return new Date(a, m - 1, d, h, min);
  };

  const hoje = new Date();
  const hojeStr = hoje.toLocaleDateString("pt-BR");

  const filtrarPorPeriodo = (item) => {
    const [d, m, a] = item.data.split("/");
    const dataItem = new Date(a, m - 1, d);

    if (periodo === "dia") return item.data === hojeStr;

    if (periodo === "semana") {
      const inicioSemana = new Date(hoje);
      inicioSemana.setDate(hoje.getDate() - hoje.getDay());
      inicioSemana.setHours(0, 0, 0, 0);

      const fimSemana = new Date(inicioSemana);
      fimSemana.setDate(inicioSemana.getDate() + 6);
      fimSemana.setHours(23, 59, 59, 999);

      return dataItem >= inicioSemana && dataItem <= fimSemana;
    }

    if (periodo === "mes") {
      return (
        dataItem.getMonth() === hoje.getMonth() &&
        dataItem.getFullYear() === hoje.getFullYear()
      );
    }
  };

  const filtrados = agendamentos.filter(filtrarPorPeriodo);

  const presencasPeriodo = filtrados.filter(
    (a) => a.presencaConfirmada === true
  ).length;

  const faltasPeriodo = filtrados.filter(
    (a) => a.presencaConfirmada === false
  ).length;

  const pendentesPeriodo = filtrados.filter(
    (a) => a.presencaConfirmada === null
  ).length;

  const proximo = useMemo(() => {
  const agora = new Date();

  return (
    agendamentos
      .map((item) => ({
        ...item,
        dateObj: parseDataHora(item.data, item.hora),
      }))
      .filter(
        (item) =>
          item.presencaConfirmada === null &&
          item.dateObj >= agora
      )
      .sort((a, b) => a.dateObj - b.dateObj)[0] || null
  );
}, [agendamentos]);


  const contador = useMemo(() => {
  if (!proximo) return "Nenhum próximo";

  const diff = proximo.dateObj - new Date();
  const totalMin = Math.floor(diff / 60000);

  if (totalMin < 0) return "Atrasado";
  if (totalMin < 1) return "Agora";

  const dias = Math.floor(totalMin / (60 * 24));
  const horas = Math.floor((totalMin % (60 * 24)) / 60);
  const minutos = totalMin % 60;

  if (dias > 0) {
    if (horas > 0) {
      return `Em ${dias}d ${horas}h`;
    }
    return `Em ${dias}d`;
  }

  if (horas > 0) {
    return `Em ${horas}h ${minutos}min`;
  }

  return `Em ${minutos} min`;
}, [proximo]);


  const proximos3 = useMemo(() => {
  return agendamentos
    .map(item => ({
      ...item,
      dateObj: parseDataHora(item.data, item.hora),
    }))
    .filter(item => 
      item.presencaConfirmada === null &&
      item.dateObj >= new Date()
    )
    .sort((a, b) => a.dateObj - b.dateObj)
    .slice(0, 3);
}, [agendamentos]);


  const abrirModalPresenca = (item) => {
    setAgendamentoPresenca(item);
    setModalPresencaVisible(true);
  };

  const dataParaInputWeb = (data) => {
  if (!data || typeof data !== "string") return "";

  const partes = data.split("/");
  if (partes.length !== 3) return "";

  const [dia, mes, ano] = partes;
  if (!dia || !mes || !ano) return "";

  return `${ano}-${mes.padStart(2, "0")}-${dia.padStart(2, "0")}`;
};


  /* ---------------- UI ---------------- */

  return (
    <View style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <Text style={styles.title}>Punctum</Text>
        <Text style={styles.subtitle}>Resumo Inteligente</Text>

        <View style={styles.cardsWrapper}>
          <View style={styles.card}>
            <Ionicons
              name="calendar-outline"
              size={24}
              color={colors.primary}
            />
            <Text style={styles.cardTitle}>Hoje</Text>
            <Text style={styles.cardValue}>{pendentesPeriodo}</Text>
          </View>

          <View style={styles.card}>
            <Ionicons name="time-outline" size={24} color={colors.primary} />
            <Text style={styles.cardTitle}>Próximo</Text>
            <Text style={styles.cardValue}>
              {proximo ? proximo.hora : "--"}
            </Text>
            {proximo && <Text style={styles.contador}>{contador}</Text>}
          </View>
        </View>

        <Text style={styles.sectionTitle}>Próximos Agendamentos</Text>

        {proximos3.map((item, i) => (
          <TouchableOpacity
            key={i}
            onPress={() => abrirModalPresenca(item)}
            style={styles.proximoItem}
          >
            <Ionicons
              name="person-circle-outline"
              size={34}
              color={colors.primary}
            />
            <View style={{ marginLeft: 10 }}>
              <Text style={styles.proximoCliente}>{item.cliente}</Text>
              <Text style={styles.proximoServico}>{item.servico}</Text>
              <Text style={styles.proximoData}>
                {item.data} — {item.hora}
              </Text>
            </View>
          </TouchableOpacity>
        ))}

        {/* SELETOR PERÍODO */}
        <Text style={styles.sectionTitle}>Estatísticas</Text>
        <View
          style={styles.periodSelector}
          onLayout={(e) =>
            setTabWidth(e.nativeEvent.layout.width / PERIODOS.length)
          }
        >
          <Animated.View
            style={[
              styles.periodActive,
              {
                width: tabWidth - 8,
                position: "absolute",
                left: 4,
                top: 4,
                height: 32,
                borderRadius: 8,
                transform: [{ translateX }, { scaleY }],
              },
            ]}
          />

          {PERIODOS.map((p) => (
            <TouchableOpacity
              key={p}
              style={styles.periodButton}
              onPress={() => setPeriodo(p)}
              activeOpacity={0.8}
            >
              <Text
                style={[
                  styles.periodText,
                  periodo === p && styles.periodTextActive,
                ]}
              >
                {p === "dia" ? "Dia" : p === "semana" ? "Semana" : "Mês"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <View style={styles.insightBox}>
          <Insight
            icon="checkmark-outline"
            value={presencasPeriodo}
            label="Confirmados"
            color={colors.primary}
            styles={styles}
          />
          <Insight
            icon="hourglass-outline"
            value={pendentesPeriodo}
            label="Pendentes"
            color={colors.muted}
            styles={styles}
          />
          <Insight
            icon="close-outline"
            value={faltasPeriodo}
            label="Cancelados"
            color="#8E3B46"
            styles={styles}
          />
        </View>
      </ScrollView>

      <TouchableOpacity
        style={styles.fab}
        onPress={() => setModalVisible(true)}
      >
        <Ionicons name="add" size={28} color="#fff" />
      </TouchableOpacity>

      {/* MODAIS */}
      <Modal visible={modalVisible} animationType="slide" transparent>
        <View style={styles.modalBackground}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Criar Agendamento</Text>

            <Input
              value={cliente}
              onChangeText={setCliente}
              placeholder="Cliente"
              colors={colors}
            />
            <Input
              value={servico}
              onChangeText={setServico}
              placeholder="Serviço"
              colors={colors}
            />

            {Platform.OS === "web" ? (
              <TextInput
                type="text"
                placeholder="DD/MM/AAAA"
                value={data}
                onChange={(e) => {
                  let v = e.target.value.replace(/\D/g, "");

                  if (v.length > 2) v = v.slice(0, 2) + "/" + v.slice(2);
                  if (v.length > 5) v = v.slice(0, 5) + "/" + v.slice(5, 9);

                  setData(v);
                }}
                style={styles.input}
              />
            ) : (
              <TouchableOpacity
                style={styles.input}
                onPress={() => setShowDatePicker(true)}
              >
                <Text style={{ color: data ? colors.text : colors.muted }}>
                  {data || "Selecionar data"}
                </Text>
              </TouchableOpacity>
            )}




            {showDatePicker && (
              <DateTimePicker
                mode="date"
                value={new Date()}
                onChange={(e, d) => {
                  setShowDatePicker(false);
                  if (d)
                    setData(
                      `${String(d.getDate()).padStart(2, "0")}/${String(
                        d.getMonth() + 1
                      ).padStart(2, "0")}/${d.getFullYear()}`
                    );
                }}
              />
            )}

            {Platform.OS === "web" ? (
              <input
                type="time"
                value={hora}
                onChange={(e) => setHora(e.target.value)}
                style={{
                  width: "100%",
                  padding: 10,
                  marginBottom: 10,
                  borderRadius: 8,
                  border: `1px solid ${colors.border}`,
                  backgroundColor: colors.card,
                  color: colors.text,
                  fontSize: 14,
                }}
              />
            ) : (
              <>
                <TouchableOpacity
                  style={styles.input}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={{ color: hora ? colors.text : colors.muted }}>
                    {hora || "Selecionar horário"}
                  </Text>
                </TouchableOpacity>

                {showTimePicker && (
                  <DateTimePicker
                    mode="time"
                    is24Hour
                    value={new Date()}
                    onChange={(e, d) => {
                      setShowTimePicker(false);
                      if (d)
                        setHora(
                          `${String(d.getHours()).padStart(2, "0")}:${String(
                            d.getMinutes()
                          ).padStart(2, "0")}`
                        );
                    }}
                  />
                )}
              </>
            )}

            <Input
              value={observacoes}
              onChangeText={setObservacoes}
              placeholder="Observações"
              colors={colors}
              multiline
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.border }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={{ color: colors.text, fontWeight: "700" }}>
                  Cancelar
                </Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.primary }]}
                onPress={confirmarSalvar}
              >
                <Text style={styles.btnText}>Salvar</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      <InfoModal
        visible={infoVisible}
        title="Campos obrigatórios"
        message="Preencha cliente, serviço, data e horário."
        type="warning"
        onClose={() => setInfoVisible(false)}
      />

      <ConfirmModal
        visible={confirmVisible}
        title="Confirmar agendamento"
        message="Deseja salvar este agendamento?"
        confirmText="Salvar"
        onCancel={() => setConfirmVisible(false)}
        onConfirm={salvarAgendamento}
      />
      <ModalPresenca />

    </View>
  );
}

/* ---------------- COMPONENTES AUX ---------------- */

function Insight({ icon, value, label, color, styles }) {
  return (
    <View style={styles.insightItem}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.insightValue, { color }]}>{value}</Text>
      <Text style={styles.insightLabel}>{label}</Text>
    </View>
  );
}

function Input({ colors, ...props }) {
  return (
    <TextInput
      {...props}
      placeholderTextColor={colors.muted}
      style={{
        borderWidth: 1,
        borderColor: colors.border,
        borderRadius: 8,
        padding: 10,
        marginBottom: 10,
        color: colors.text,
        backgroundColor: colors.card,
      }}
    />
  );
}

/* ---------------- STYLES ---------------- */

const createStyles = (colors) =>
  StyleSheet.create({
    root: { flex: 1, backgroundColor: colors.background },
    container: {
    padding: 20,
    paddingTop: 40,
    flexGrow: 1,
  },

    title: { fontSize: 26, fontWeight: "700", color: colors.primary },
    subtitle: { fontSize: 16, color: colors.muted, marginBottom: 20 },

    cardsWrapper: { flexDirection: "row", justifyContent: "space-between" },

    card: {
      width: CARD_WIDTH,
      height: 130,
      borderRadius: 14,
      padding: 15,
      backgroundColor: colors.card,
      justifyContent: "center",
      gap: 6,
      elevation: 3,
    },

    cardTitle: { fontSize: 13, color: colors.muted },
    cardValue: { fontSize: 22, fontWeight: "700", color: colors.primary },
    contador: { fontSize: 12, color: colors.muted },

    sectionTitle: {
      marginTop: 30,
      fontSize: 18,
      fontWeight: "700",
      color: colors.text,
    },

    proximoItem: {
      flexDirection: "row",
      backgroundColor: colors.card,
      padding: 12,
      marginTop: 10,
      borderRadius: 10,
      alignItems: "center",
      elevation: 2,
    },

    proximoCliente: { fontSize: 16, fontWeight: "700", color: colors.primary },
    proximoServico: { fontSize: 14, color: colors.muted },
    proximoData: { fontSize: 12, color: colors.muted },

    periodSelector: {
      marginTop: 24,
      flexDirection: "row",
      backgroundColor: colors.border,
      borderRadius: 10,
      padding: 4,
      height: 40,
      overflow: "hidden",
    },

    periodButton: {
      flex: 1,
      alignItems: "center",
      justifyContent: "center",
      zIndex: 2,
    },

    periodActive: {
      backgroundColor: colors.primary,
    },

    periodText: {
      fontSize: 13,
      color: colors.muted,
    },

    periodTextActive: {
      color: "#fff",
      fontWeight: "700",
    },

    insightBox: {
      flexDirection: "row",
      justifyContent: "space-between",
      backgroundColor: colors.card,
      borderRadius: 14,
      paddingVertical: 18,
      marginTop: 12,
      elevation: 3,
    },

    insightItem: {
      flex: 1,
      alignItems: "center",
    },

    insightValue: {
      fontSize: 24,
      fontWeight: "800",
      marginVertical: 4,
    },

    insightLabel: {
      fontSize: 13,
      color: colors.muted,
    },

    fab: {
      position: "absolute",
      bottom: 30,
      right: 30,
      backgroundColor: colors.primary,
      width: 60,
      height: 60,
      borderRadius: 30,
      justifyContent: "center",
      alignItems: "center",
      elevation: 6,
    },

    modalBackground: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.55)",
      justifyContent: "center",
      padding: 20,
    },

    modalContainer: {
      backgroundColor: colors.card,
      borderRadius: 14,
      padding: 20,
    },

    modalTitle: {
      fontSize: 20,
      fontWeight: "700",
      marginBottom: 15,
      color: colors.text,
    },

    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 8,
      padding: 10,
      marginBottom: 10,
      backgroundColor: colors.card,
    },

    modalButtons: {
      flexDirection: "row",
      gap: 10,
      marginTop: 10,
    },

    btn: {
      flex: 1,
      padding: 12,
      borderRadius: 10,
      alignItems: "center",
    },

    btnText: {
      color: "#fff",
      fontWeight: "700",
    },
  });
