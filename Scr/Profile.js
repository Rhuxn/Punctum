import React, { useContext, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
  Animated,
  Easing,
  Image,
} from "react-native";

import { AuthContext } from "./context/AuthContext";
import { ThemeContext } from "./context/ThemeContext";
import ThemeSwitch from "../components/ThemeSwitch";

import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { Platform } from "react-native";

const AVATAR_KEY = "@profile_avatar";

export default function Perfil() {
  const { user, login, logout } = useContext(AuthContext);
  const { colors, darkMode } = useContext(ThemeContext);

  const [avatar, setAvatar] = useState(null);

  // 🔥 animação botão PRO
  const glowAnim = useRef(new Animated.Value(0)).current;

  // 👉 PRO por enquanto = profissional
  const isPro = user?.tipoUso === "profissional";

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(glowAnim, {
          toValue: 1,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
        Animated.timing(glowAnim, {
          toValue: 0,
          duration: 1200,
          easing: Easing.inOut(Easing.ease),
          useNativeDriver: false,
        }),
      ])
    ).start();
  }, []);

  useEffect(() => {
    carregarAvatar();
  }, []);

  async function carregarAvatar() {
    const saved = await AsyncStorage.getItem(AVATAR_KEY);
    if (saved) setAvatar(saved);
  }

  async function escolherImagem() {
    const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!perm.granted) return;

    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setAvatar(uri);
      await AsyncStorage.setItem(AVATAR_KEY, uri);
    }
  }

  if (!user) {
    return (
      <View style={styles.loading}>
        <Text style={{ color: colors.text }}>Carregando perfil...</Text>
      </View>
    );
  }

  const inicial = user.nome?.charAt(0).toUpperCase();

  const trocarTipoUso = (tipo) => {
    login({ ...user, tipoUso: tipo });
  };

  const confirmarLogout = () => {
  if (Platform.OS === "web") {
    const ok = window.confirm("Deseja realmente sair da conta?");
    if (ok) logout();
  } else {
    Alert.alert("Sair da conta", "Deseja realmente sair?", [
      { text: "Cancelar", style: "cancel" },
      { text: "Sair", style: "destructive", onPress: logout },
    ]);
  }
};

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.background }]}
      showsVerticalScrollIndicator={false}
    >
      {/* 🔥 HEADER */}
      <View style={styles.headerWrapper}>
        <View style={[styles.headerBgTop, { backgroundColor: colors.primary }]} />
        <View
          style={[
            styles.headerBgBottom,
            { backgroundColor: colors.background },
          ]}
        />

        <View style={styles.headerContent}>
          <TouchableOpacity
            style={styles.avatar}
            onPress={escolherImagem}
            activeOpacity={0.85}
          >
            {avatar ? (
              <Image source={{ uri: avatar }} style={styles.avatarImage} />
            ) : (
              <Text style={styles.avatarText}>{inicial}</Text>
            )}
          </TouchableOpacity>

          <Text style={[styles.nome, { color: colors.text }]}>
            {user.nome}
          </Text>
          <Text style={[styles.email, { color: colors.muted }]}>
            {user.email}
          </Text>

          <View
            style={[
              styles.badge,
              { backgroundColor: darkMode ? "#1F2937" : "#E5E7EB" },
            ]}
          >
            <Text style={{ color: colors.text, fontSize: 12 }}>
              {isPro ? "Conta Profissional (PRO)" : "Conta Pessoal"}
            </Text>
          </View>
        </View>
      </View>

      {/* 📊 INSIGHTS — SOMENTE PRO */}
      {isPro && (
        <View style={styles.resumo}>
          {[
            { v: "124", l: "Agendamentos" },
            { v: "87%", l: "Presença" },
            { v: "13%", l: "Faltas" },
          ].map((i, idx) => (
            <View
              key={idx}
              style={[styles.resumoCard, { backgroundColor: colors.card }]}
            >
              <Text style={styles.resumoValor}>{i.v}</Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>{i.l}</Text>
            </View>
          ))}
        </View>
      )}

      {/* 📋 CONTA */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Conta
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <Text style={{ color: colors.text }}>Tipo de uso</Text>

          <View style={styles.tipoUso}>
            {["pessoal", "profissional"].map((tipo) => {
              const ativo = user.tipoUso === tipo;

              return (
                <TouchableOpacity
                  key={tipo}
                  style={[
                    styles.botaoTipo,
                    {
                      backgroundColor: ativo
                        ? colors.primary
                        : "transparent",
                      borderColor: ativo
                        ? colors.primary
                        : colors.border,
                    },
                  ]}
                  onPress={() => trocarTipoUso(tipo)}
                >
                  <Text
                    style={{
                      color: ativo ? "#fff" : colors.text,
                      fontWeight: ativo ? "bold" : "500",
                    }}
                  >
                    {tipo === "pessoal" ? "👤 Pessoal" : "💼 Profissional"}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>

          {isPro && (
            <Text style={styles.infoPro}>
              🚀 Você está usando recursos PRO
            </Text>
          )}
        </View>
      </View>

      {/* ⚙️ PREFERÊNCIAS */}
      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          Preferências
        </Text>

        <View style={[styles.card, { backgroundColor: colors.card }]}>
          <View style={styles.item}>
            <View>
              <Text style={{ color: colors.text, fontWeight: "600" }}>
                {darkMode ? "Modo escuro" : "Modo claro"}
              </Text>
              <Text style={{ color: colors.muted, fontSize: 12 }}>
                {darkMode
                  ? "🌙 Tema noturno ativado"
                  : "☀️ Tema claro ativado"}
              </Text>
            </View>

            <ThemeSwitch />
          </View>
        </View>
      </View>

      {/* ⭐ PLANO */}
      {!isPro && (
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>
            Plano
          </Text>

          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={[styles.plano, { color: colors.text }]}>
              Plano atual: Gratuito
            </Text>

            <Animated.View
              style={[
                styles.botaoPro,
                {
                  backgroundColor: glowAnim.interpolate({
                    inputRange: [0, 1],
                    outputRange: ["#6366F1", "#4338CA"],
                  }),
                  shadowOpacity: glowAnim,
                },
              ]}
            >
              <TouchableOpacity>
                <Text style={styles.textoPro}>🚀 Seja Pro</Text>
              </TouchableOpacity>
            </Animated.View>
          </View>
        </View>
      )}

      {/* 🚪 LOGOUT */}
      <View style={styles.section}>
        <TouchableOpacity
          style={[
            styles.botaoLogout,
            {
              backgroundColor: colors.card,
              borderColor: "#EF4444",
            },
          ]}
          onPress={confirmarLogout}
        >
          <Text style={styles.textoLogout}>Sair da conta</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: { flex: 1 },
  loading: { flex: 1, justifyContent: "center", alignItems: "center" },

  headerWrapper: { height: 220, marginBottom: 40 },
  headerBgTop: { position: "absolute", top: 0, height: 140, width: "100%" },
  headerBgBottom: {
    position: "absolute",
    top: 120,
    height: 120,
    width: "100%",
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  headerContent: { alignItems: "center", marginTop: 50 },

  avatar: {
    width: 86,
    height: 86,
    borderRadius: 43,
    backgroundColor: "#4338CA",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 8,
    elevation: 8,
    overflow: "hidden",
  },
  avatarImage: { width: "100%", height: "100%" },
  avatarText: { color: "#fff", fontSize: 34, fontWeight: "bold" },

  nome: { fontSize: 18, fontWeight: "bold" },
  email: { fontSize: 14, marginBottom: 6 },

  badge: {
    paddingHorizontal: 14,
    paddingVertical: 4,
    borderRadius: 20,
  },

  resumo: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  resumoCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 14,
    padding: 12,
    alignItems: "center",
    elevation: 3,
  },
  resumoValor: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#6366F1",
  },

  section: { paddingHorizontal: 16, marginBottom: 12 },
  sectionTitle: { fontSize: 16, fontWeight: "bold", marginBottom: 6 },

  card: { borderRadius: 14, padding: 16, elevation: 3 },

  item: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  tipoUso: { flexDirection: "row", marginTop: 12 },

  botaoTipo: {
    flex: 1,
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    marginRight: 8,
    alignItems: "center",
  },

  infoPro: { marginTop: 10, color: "#6B7280", fontSize: 13 },

  plano: { fontSize: 15, marginBottom: 12 },

  botaoPro: {
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
    shadowColor: "#1A73E8",
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 12,
    elevation: 8,
  },
  textoPro: { color: "#fff", fontWeight: "bold", fontSize: 15 },

  botaoLogout: {
    borderWidth: 1,
    padding: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  textoLogout: { color: "#EF4444", fontWeight: "bold" },
});
