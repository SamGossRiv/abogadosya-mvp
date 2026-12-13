import React from "react";
import { ActivityIndicator, View } from "react-native";
import { DefaultTheme, NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useAuth } from "../context/AuthContext";
import { colors } from "../theme";
import { Logo } from "../components/ui";

import LoginScreen from "../screens/LoginScreen";
import ProfileScreen from "../screens/ProfileScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import ClientHomeScreen from "../screens/ClientHomeScreen";
import LawyerDetailScreen from "../screens/LawyerDetailScreen";
import ActivationScreen from "../screens/ActivationScreen";
import SimulateTransferScreen from "../screens/SimulateTransferScreen";
import FundsListScreen from "../screens/FundsListScreen";
import FundsDetailScreen from "../screens/FundsDetailScreen";
import BankDataScreen from "../screens/BankDataScreen";

const Stack = createNativeStackNavigator();
const HomeStackNav = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.bg },
};

/** Inicio del cliente: buscador -> detalle del abogado (la barra inferior se mantiene visible). */
function HomeStack() {
  return (
    <HomeStackNav.Navigator
      screenOptions={{ headerShown: false, animation: "slide_from_right" }}
    >
      <HomeStackNav.Screen name="Buscar" component={ClientHomeScreen} />
      <HomeStackNav.Screen
        name="AbogadoDetalle"
        component={LawyerDetailScreen}
      />
    </HomeStackNav.Navigator>
  );
}

const TAB_ICONS = {
  Inicio: ["home-variant", "home-variant-outline"],
  Perfil: ["account", "account-outline"],
  Fondos: ["hand-coin", "hand-coin-outline"],
};

function Tabs() {
  const { user } = useAuth();
  const isLawyer = user.rol === "abogado";
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        animation: "fade",
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.inactive,
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "500",
          textTransform: "lowercase",
        },
        tabBarStyle: {
          backgroundColor: colors.white,
          borderTopColor: colors.border,
        },
        tabBarIcon: ({ color, size, focused }) => (
          <MaterialCommunityIcons
            name={TAB_ICONS[route.name][focused ? 0 : 1]}
            size={size + 2}
            color={color}
          />
        ),
      })}
    >
      {!isLawyer && <Tab.Screen name="Inicio" component={HomeStack} />}
      <Tab.Screen name="Perfil" component={ProfileScreen} />
      <Tab.Screen name="Fondos" component={FundsListScreen} />
    </Tab.Navigator>
  );
}

export default function RootNavigator() {
  const { user, booting } = useAuth();

  if (booting) {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.bg,
          gap: 18,
        }}
      >
        <Logo size={26} />
        <ActivityIndicator color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer theme={navTheme}>
      <Stack.Navigator
        screenOptions={{ headerShown: false, animation: "slide_from_right" }}
      >
        {user ? (
          <>
            <Stack.Screen
              name="Tabs"
              component={Tabs}
              options={{ animation: "fade" }}
            />
            <Stack.Screen
              name="CambiarPassword"
              component={ChangePasswordScreen}
            />
            <Stack.Screen name="DatosBancarios" component={BankDataScreen} />
            <Stack.Screen name="Activacion" component={ActivationScreen} />
            <Stack.Screen name="DetalleFondos" component={FundsDetailScreen} />
            <Stack.Screen
              name="SimularEnvio"
              component={SimulateTransferScreen}
              options={{ animation: "slide_from_bottom" }}
            />
          </>
        ) : (
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ animation: "fade", animationTypeForReplace: "pop" }}
          />
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
