import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Platform,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useContext, useMemo } from "react";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function InfoModal({
  visible,
  title = "Atenção",
  message,
  buttonText = "Entendi",
  onClose,
  type = "warning", // warning | error | success
}) {
  const { colors } = useContext(ThemeContext);
  const styles = useMemo(() => createStyles(colors), [colors]);

  const config = {
    warning: { icon: "alert-circle-outline", color: colors.warning },
    error: { icon: "close-circle-outline", color: colors.danger },
    success: { icon: "checkmark-circle-outline", color: colors.success },
  };

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.overlay} onPress={onClose}>
        <Pressable style={styles.container} onPress={e => e.stopPropagation()}>
          <Ionicons
            name={config[type].icon}
            size={44}
            color={config[type].color}
            style={{ marginBottom: 10 }}
          />

          <Text style={styles.title}>{title}</Text>
          <Text style={styles.message}>{message}</Text>

          <TouchableOpacity
            style={[styles.btn, { backgroundColor: config[type].color }]}
            onPress={onClose}
          >
            <Text style={styles.btnText}>{buttonText}</Text>
          </TouchableOpacity>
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
      padding: 20,
    },

    container: {
      backgroundColor: colors.card,
      borderRadius: 18,
      padding: 24,
      alignItems: "center",

      ...Platform.select({
        android: { elevation: 12 },
        ios: {
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 12,
          shadowOffset: { width: 0, height: 6 },
        },
      }),
    },

    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      marginBottom: 6,
    },

    message: {
      fontSize: 16,
      color: colors.muted,
      textAlign: "center",
      marginBottom: 18,
    },

    btn: {
      paddingVertical: 14,
      paddingHorizontal: 26,
      borderRadius: 12,
    },

    btnText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 16,
    },
  });
