import React, { useState } from "react";
import {
  Image,
  KeyboardAvoidingView,
  Linking,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Banner, Button, FadeIn, Field, Logo } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { CONTACTO } from "../config";
import { colors } from "../theme";

export default function LoginScreen() {
  const { login } = useAuth();
  const insets = useSafeAreaInsets();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const onSubmit = async () => {
    if (!username.trim() || !password) {
      setError("Ingresa tu usuario y contraseña.");
      return;
    }
    setError("");
    setLoading(true);
    try {
      await login(username.trim(), password); // POST /auth/login
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  };

  const open = (url) =>
    Linking.openURL(url).catch(() => setError("No se pudo abrir el enlace."));

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: colors.bg }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={{ flexGrow: 1 }}
        keyboardShouldPersistTaps="handled"
        bounces={false}
      >
        <View style={{ marginHorizontal: 14, marginTop: insets.top + 8 }}>
          <Image
            source={require("../../assets/cochabamba-illustration.jpeg")}
            style={styles.hero}
            resizeMode="cover"
          />
          <FadeIn style={styles.sheet} distance={24}>
            <Logo size={22} style={{ marginBottom: 22 }} />
            <Text style={styles.welcome}>Te damos la bienvenida</Text>

            <Field
              label="Usuario"
              placeholder="Usuario"
              value={username}
              onChangeText={setUsername}
              eye
              outlined={false}
            />
            <Field
              label="Contraseña"
              placeholder="Contraseña"
              value={password}
              onChangeText={setPassword}
              secure
              eye
            />

            <Banner type="error" text={error} style={{ marginBottom: 10 }} />
            <Button
              title="Iniciar sesión"
              size="lg"
              onPress={onSubmit}
              loading={loading}
            />

            <View style={styles.footer}>
              <Pressable
                style={styles.footerItem}
                onPress={() => open(CONTACTO.telefono)}
              >
                <Ionicons name="call-outline" size={26} color={colors.strong} />
                <Text style={styles.footerText}>Contáctanos</Text>
              </Pressable>
              <Pressable
                style={styles.footerItem}
                onPress={() => open(CONTACTO.mapa)}
              >
                <Ionicons
                  name="location-outline"
                  size={26}
                  color={colors.strong}
                />
                <Text style={styles.footerText}>Encuéntranos</Text>
              </Pressable>
            </View>
          </FadeIn>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  hero: {
    width: "100%",
    height: 270,
    borderTopLeftRadius: 22,
    borderTopRightRadius: 22,
  },
  sheet: {
    marginTop: -22,
    backgroundColor: colors.white,
    borderTopLeftRadius: 26,
    borderTopRightRadius: 26,
    paddingHorizontal: 18,
    paddingTop: 20,
    paddingBottom: 24,
  },
  welcome: {
    fontSize: 20,
    fontStyle: "italic",
    fontWeight: "700",
    color: colors.strong,
    marginBottom: 22,
  },
  footer: {
    flexDirection: "row",
    justifyContent: "space-between",
    paddingHorizontal: 12,
    marginTop: 14,
  },
  footerItem: { alignItems: "center", gap: 4 },
  footerText: { fontSize: 13, color: colors.strong },
});
