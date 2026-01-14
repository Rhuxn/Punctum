import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  Pressable,
  StyleSheet,
  Platform,
  Animated,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useContext, useMemo, useRef, useEffect } from "react";
import { ThemeContext } from "../../Scr/context/ThemeContext";

export default function ConfirmModal({
  visible,
  title = "Tem certeza?",
  message,
  confirmText = "Confirmar",
  cancelText = "Cancelar",
  onConfirm,
  onCancel,
  danger = false,
}) {
  const { colors } = useContext(ThemeContext);
  const styles = useMemo(() => createStyles(colors, danger), [colors, danger]);

  // 🔥 animação suave de entrada
  const scaleAnim = useRef(new Animated.Value(0.9)).current;
  const fadeAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      Animated.parallel([
        Animated.timing(scaleAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
        Animated.timing(fadeAnim, {
          toValue: 1,
          duration: 220,
          useNativeDriver: true,
        }),
      ]).start();
    }
  }, [visible]);

  return (
    <Modal transparent visible={visible} animationType="fade">
      <Pressable style={styles.overlay} onPress={onCancel}>
        <Animated.View
          style={[
            styles.container,
            {
              opacity: fadeAnim,
              transform: [{ scale: scaleAnim }],
            },
          ]}
        >
          {/* 🔥 ÍCONE CENTRALIZADO */}
          <View style={styles.iconWrapper}>
            <Ionicons
              name={danger ? "warning-outline" : "help-circle-outline"}
              size={42}
              color={danger ? colors.danger : colors.primary}
            />
          </View>

          <Text style={styles.title}>{title}</Text>

          <Text style={styles.message}>{message}</Text>

          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.btn, styles.cancel]}
              onPress={onCancel}
              activeOpacity={0.8}
            >
              <Text style={styles.cancelText}>{cancelText}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.btn,
                { backgroundColor: danger ? colors.danger : colors.primary },
              ]}
              onPress={onConfirm}
              activeOpacity={0.85}
            >
              <Text style={styles.confirmText}>{confirmText}</Text>
            </TouchableOpacity>
          </View>
        </Animated.View>
      </Pressable>
    </Modal>
  );
}

/* ---------------- STYLES ---------------- */

const createStyles = (colors, danger) =>
  StyleSheet.create({
    overlay: {
      flex: 1,
      backgroundColor: "rgba(0,0,0,0.6)",
      justifyContent: "center",
      padding: 20,
    },

    container: {
      backgroundColor: colors.card,
      borderRadius: 20,
      padding: 26,

      ...Platform.select({
        android: { elevation: 14 },
        ios: {
          shadowColor: "#000",
          shadowOpacity: 0.35,
          shadowRadius: 14,
          shadowOffset: { width: 0, height: 6 },
        },
      }),
    },

    /* 🔥 BADGE DO ÍCONE */
    iconWrapper: {
      width: 70,
      height: 70,
      borderRadius: 35,
      alignItems: "center",
      justifyContent: "center",
      alignSelf: "center",
      marginBottom: 14,
      backgroundColor: danger
        ? colors.danger + "20"
        : colors.primary + "20",
    },

    title: {
      fontSize: 20,
      fontWeight: "700",
      color: colors.text,
      textAlign: "center",
      marginBottom: 8,
    },

    message: {
      fontSize: 16,
      color: colors.muted,
      textAlign: "center",
      marginBottom: 22,
      lineHeight: 22,
    },

    actions: {
      flexDirection: "row",
      gap: 12,
    },

    btn: {
      flex: 1,
      paddingVertical: 14,
      borderRadius: 14,
      alignItems: "center",
    },

    cancel: {
      backgroundColor: colors.border,
    },

    cancelText: {
      color: colors.text,
      fontWeight: "600",
      fontSize: 15,
    },

    confirmText: {
      color: "#fff",
      fontWeight: "700",
      fontSize: 15,
    },
  });
