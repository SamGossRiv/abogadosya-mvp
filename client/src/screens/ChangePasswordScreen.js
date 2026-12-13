import React, { useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import {
  Banner,
  BackHeader,
  Button,
  Card,
  FadeIn,
  Field,
  Screen,
} from "../components/ui";
import { AuthAPI } from "../api/endpoints";
import { passwordChecks } from "../utils";
import { colors } from "../theme";

function Rule({ ok, label }) {
  return (
    <View style={styles.rule}>
      <Text style={styles.ruleText}>{label}</Text>
      <Ionicons
        name={ok ? "checkmark" : "close"}
        size={16}
        color={ok ? colors.success : colors.danger}
      />
    </View>
  );
}

export default function ChangePasswordScreen({ navigation }) {
  const [actual, setActual] = useState("");
  const [nueva, setNueva] = useState("");
  const [confirmar, setConfirmar] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: null, text: "" });
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  const c = passwordChecks(nueva);
  const allOk = c.mayusculas && c.minusculas && c.numeros && c.longitud;

  const submit = async () => {
    if (!actual)
      return setMsg({ type: "error", text: "Ingresa tu contraseña actual." });
    if (!allOk)
      return setMsg({
        type: "error",
        text: "La nueva contraseña no cumple los requisitos.",
      });
    if (nueva !== confirmar)
      return setMsg({ type: "error", text: "Las contraseñas no coinciden." });
    setLoading(true);
    setMsg({ type: null, text: "" });
    try {
      const res = await AuthAPI.changePassword({
        password_actual: actual,
        nueva_password: nueva,
        confirmar_password: confirmar,
      }); // PATCH /auth/password
      setMsg({
        type: "success",
        text: res.mensaje || "Contraseña actualizada correctamente.",
      });
      setActual("");
      setNueva("");
      setConfirmar("");
      timer.current = setTimeout(() => navigation.goBack(), 1400);
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <FadeIn>
        <Card style={{ paddingVertical: 18 }}>
          <BackHeader
            title="Cambio de contraseña"
            onBack={() => navigation.goBack()}
          />
          <Text style={styles.intro}>Ingresa los datos requeridos</Text>

          <Field
            label="Contraseña actual"
            placeholder="Contraseña actual"
            value={actual}
            onChangeText={setActual}
            secure
            eye
          />
          <Field
            label="Nueva contraseña"
            placeholder="Nueva contraseña"
            value={nueva}
            onChangeText={setNueva}
            secure
            eye
            style={{ marginBottom: 18 }}
          />

          <Text style={styles.reqTitle}>
            Recuerda que tu contraseña deberá contener los siguientes caracteres
          </Text>
          <View style={styles.rules}>
            <View style={styles.rulesCol}>
              <Rule ok={c.mayusculas} label="Mayúsculas" />
              <Rule ok={c.minusculas} label="Minúsculas" />
            </View>
            <View style={styles.rulesCol}>
              <Rule ok={c.numeros} label="Números" />
              <Rule ok={c.longitud} label="8 o más caracteres" />
            </View>
          </View>

          <Field
            label="Vuelve a escribir tu nueva contraseña"
            placeholder="Nueva contraseña"
            value={confirmar}
            onChangeText={setConfirmar}
            secure
            eye
          />

          <Banner
            type={msg.type}
            text={msg.text}
            style={{ marginBottom: 10 }}
          />
          <Button
            title="cambiar contraseña"
            onPress={submit}
            loading={loading}
            style={{ alignSelf: "flex-end" }}
          />
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    textAlign: "center",
    fontSize: 13,
    color: colors.strong,
    fontWeight: "500",
    marginBottom: 20,
  },
  reqTitle: { fontSize: 11.5, color: colors.muted, marginBottom: 10 },
  rules: { flexDirection: "row", marginBottom: 18 },
  rulesCol: { flex: 1, gap: 8 },
  rule: { flexDirection: "row", alignItems: "center", gap: 8 },
  ruleText: { fontSize: 11.5, color: colors.muted },
});
