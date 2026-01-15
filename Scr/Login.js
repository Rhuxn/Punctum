import React, { useState, useContext } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthContext } from "./context/AuthContext";

const USERS_KEY = "@users";

export default function Login() {
  const { login } = useContext(AuthContext);

  const [isCadastro, setIsCadastro] = useState(false);
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");

  const isValidEmail = (email) =>
    /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);

  async function entrar() {
    setError("");

    if (!email.trim()) return setError("Informe o email");
    if (!isValidEmail(email)) return setError("Email inválido");

    const saved = await AsyncStorage.getItem(USERS_KEY);
    const users = saved ? JSON.parse(saved) : [];

    const user = users.find(
      (u) => u.email === email.trim().toLowerCase()
    );

    if (!user) return setError("Usuário não encontrado");

    login(user);
  }

  async function cadastrar() {
    setError("");

    if (!nome.trim() || !email.trim())
      return setError("Preencha todos os campos");

    if (nome.trim().length < 3)
      return setError("Nome muito curto");

    if (!isValidEmail(email))
      return setError("Email inválido");

    const saved = await AsyncStorage.getItem(USERS_KEY);
    const users = saved ? JSON.parse(saved) : [];

    const exists = users.some(
      (u) => u.email === email.trim().toLowerCase()
    );

    if (exists) return setError("Email já cadastrado");

    const newUser = {
      nome: nome.trim(),
      email: email.trim().toLowerCase(),
      tipoUso: "pessoal",
      plano: "Gratuito",
      createdAt: new Date().toISOString(),
    };

    await AsyncStorage.setItem(
      USERS_KEY,
      JSON.stringify([...users, newUser])
    );

    login(newUser);
  }

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>Punctum</Text>
      <Text style={styles.subtitle}>
        {isCadastro ? "Criar conta" : "Entrar"}
      </Text>

      {error ? <Text style={styles.error}>{error}</Text> : null}

      {isCadastro && (
        <TextInput
          placeholder="Seu nome"
          placeholderTextColor="#8B8FA3"
          style={styles.input}
          value={nome}
          onChangeText={setNome}
        />
      )}

      <TextInput
        placeholder="Seu email"
        placeholderTextColor="#8B8FA3"
        style={styles.input}
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
      />


      <TouchableOpacity
        style={styles.button}
        onPress={isCadastro ? cadastrar : entrar}
      >
        <Text style={styles.buttonText}>
          {isCadastro ? "Criar conta" : "Entrar"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => setIsCadastro(!isCadastro)}>
        <Text style={styles.toggle}>
          {isCadastro
            ? "Já tem conta? Entrar"
            : "Não tem conta? Criar agora"}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 30,
    backgroundColor: "#F4F5F7",
  },

  logo: {
    fontSize: 34,
    fontWeight: "800",
    color: "#6366F1",
    textAlign: "center",
    marginBottom: 6,
  },

  subtitle: {
    fontSize: 16,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 20,
  },

  input: {
    backgroundColor: "#FFFFFF",
    padding: 15,
    borderRadius: 14,
    marginBottom: 14,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    color: "#111827",
  },

  button: {
    backgroundColor: "#6366F1",
    padding: 15,
    borderRadius: 14,
    alignItems: "center",
    marginTop: 5,
  },

  buttonText: {
    color: "#fff",
    fontWeight: "700",
    fontSize: 16,
  },

  toggle: {
    marginTop: 16,
    textAlign: "center",
    color: "#6366F1",
    fontWeight: "600",
  },

  error: {
    color: "#EF4444",
    textAlign: "center",
    marginBottom: 12,
    fontWeight: "600",
  },
});
