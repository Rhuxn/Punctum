import React, { useContext, useEffect } from "react";
import { NavigationContainer, DefaultTheme, DarkTheme } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { StatusBar } from "expo-status-bar";
import * as NavigationBar from "expo-navigation-bar";

// Contexts
import { AuthProvider, AuthContext } from "./Scr/context/AuthContext";
import { AgendaProvider } from "./components/Agenda/AgendaContext";
import { ThemeProvider, ThemeContext } from "./Scr/context/ThemeContext";

// Modal global
import ModalPresenca from "./components/Agenda/ModalPresenca";

// Telas
import Login from "./Scr/Login";
import Dashboard from "./Scr/Dashboard";
import Agenda from "./Scr/Agenda";
import Profile from "./Scr/Profile";
import Historico from "./Scr/Historico";

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

/* ---------- TABS (APP LOGADO) ---------- */
function AppTabs() {
  const { colors } = useContext(ThemeContext);

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        let icon = "home";
        if (route.name === "Dashboard") icon = "home";
        if (route.name === "Agenda") icon = "calendar";
        if (route.name === "Histórico") icon = "time";
        if (route.name === "Perfil") icon = "person";

        return {
          headerShown: false,
          tabBarActiveTintColor: colors.primary,
          tabBarInactiveTintColor: colors.muted,
          tabBarStyle: {
            backgroundColor: colors.card,
            borderTopColor: colors.border,
            height: 62,
            paddingBottom: 8,
          },
          tabBarIcon: ({ color }) => (
            <Ionicons name={icon} size={22} color={color} />
          ),
        };
      }}
    >
      <Tab.Screen name="Dashboard" component={Dashboard} />
      <Tab.Screen name="Agenda" component={Agenda} />
      <Tab.Screen name="Histórico" component={Historico} />
      <Tab.Screen name="Perfil" component={Profile} />
    </Tab.Navigator>
  );
}

/* ---------- ROTAS + CONTROLE IMERSIVO ---------- */
function Routes() {
  const { user, loading } = useContext(AuthContext);

  useEffect(() => {
    if (user) {
      // 🔒 App logado → modo imersivo
      NavigationBar.setVisibilityAsync("hidden");
      NavigationBar.setBehaviorAsync("overlay-swipe");
    } else {
      // 🔓 Login → modo normal
      NavigationBar.setVisibilityAsync("visible");
    }
  }, [user]);

  if (loading) return null;

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {!user ? (
        <Stack.Screen name="Login" component={Login} />
      ) : (
        <Stack.Screen name="App" component={AppTabs} />
      )}
    </Stack.Navigator>
  );
}

/* ---------- APP ROOT ---------- */
function AppContainer() {
  const { theme } = useContext(ThemeContext);

  return (
    <NavigationContainer theme={theme === "dark" ? DarkTheme : DefaultTheme}>
      {/* StatusBar acompanha o modo */}
      <StatusBar hidden />
      <Routes />
      <ModalPresenca />
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AgendaProvider>
          <AppContainer />
        </AgendaProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}
