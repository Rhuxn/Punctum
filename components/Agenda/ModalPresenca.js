import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Pressable,
  Animated,
  StyleSheet,
  Platform,
} from "react-native";
import { useContext, useState, useRef, useMemo } from "react";
import { AgendaContext } from "./AgendaContext";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function ModalPresenca() {
  const {
    modalPresencaVisible,
    agendamentoPresenca,
    registrarPresenca,
    cancelarPresenca,
    setModalPresencaVisible,
  } = useContext(AgendaContext);

  const { colors } = useContext(ThemeContext);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const [feedback, setFeedback] = useState("");
  const fadeAnim = useRef(new Animated.Value(0)).current;

  const showFeedback = (mensagem, callback) => {
    setFeedback(mensagem);

    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 250,
        useNativeDriver: true,
      }),
      Animated.delay(1000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 250,
        useNativeDriver: true,
      }),
    ]).start(() => {
      setFeedback("");
      callback && callback();
    });
  };

  const fecharModal = () => {
    setModalPresencaVisible(false);
  };

  const handleRegistrar = () => {
    registrarPresenca();
    showFeedback("Presença confirmada ✅", fecharModal);
  };

  const handleCancelar = () => {
    cancelarPresenca();
    showFeedback("Não compareceu ❌", fecharModal);
  };

  return (
    <Modal
      transparent
      visible={modalPresencaVisible}
      animationType="fade"
      statusBarTranslucent
    >
      <Pressable onPress={fecharModal} style={styles.overlay}>
        <Pressable
          onPress={(e) => e.stopPropagation()}
          style={styles.container}
        >
          {!agendamentoPresenca ? (
            <Text style={styles.loading}>Carregando...</Text>
          ) : !feedback ? (
            <>
              <Text style={styles.title}>Próximo Atendimento</Text>

              <Text style={styles.text}>
                Cliente:{" "}
                <Text style={styles.bold}>
                  {agendamentoPresenca.cliente}
                </Text>
              </Text>

              <Text style={styles.text}>
                Serviço: {agendamentoPresenca.servico}
              </Text>

              <Text style={[styles.text, { marginBottom: 20 }]}>
                Horário: {agendamentoPresenca.data} às{" "}
                {agendamentoPresenca.hora}
              </Text>

              <Text style={styles.question}>O cliente chegou?</Text>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.success }]}
                onPress={handleRegistrar}
                activeOpacity={0.85}
              >
                <Text style={styles.btnText}>SIM, ESTÁ PRESENTE</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.btn, { backgroundColor: colors.danger }]}
                onPress={handleCancelar}
                activeOpacity={0.85}
              >
                <Text style={styles.btnText}>NÃO COMPARECEU</Text>
              </TouchableOpacity>
            </>
          ) : (
            <Animated.Text
              style={[
                styles.feedback,
                {
                  opacity: fadeAnim,
                  color: feedback.includes("✅")
                    ? colors.success
                    : colors.danger,
                },
              ]}
            >
              {feedback}
            </Animated.Text>
          )}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

/* ---------------- STYLES ---------------- */

const createStyles = (colors) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      alignItems: "center",
      padding: 20,
    },

    container: {
      width: "100%",
      backgroundColor: colors.card,
      padding: 24,
      borderRadius: 16,

      ...Platform.select({
        android: { elevation: 10 },
        ios: {
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 10,
          shadowOffset: { width: 0, height: 6 },
        },
      }),
    },

    loading: {
      textAlign: "center",
      color: colors.muted,
      fontSize: 16,
    },

    title: {
      fontSize: 22,
      fontWeight: "700",
      marginBottom: 12,
      color: colors.primary,
      textAlign: "center",
    },

    text: {
      fontSize: 16,
      marginBottom: 6,
      color: colors.text,
    },

    bold: {
      fontWeight: "700",
      color: colors.text,
    },

    question: {
      fontSize: 17,
      marginBottom: 18,
      color: colors.text,
      fontWeight: "600",
      textAlign: "center",
    },

    btn: {
      padding: 14,
      borderRadius: 12,
      marginBottom: 12,
      alignItems: "center",
    },

    btnText: {
      color: "#fff",
      fontSize: 16,
      fontWeight: "700",
    },

    feedback: {
      fontSize: 18,
      fontWeight: "700",
      textAlign: "center",
    },
  });
