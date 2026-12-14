import React, { useCallback, useState } from "react";
import {
  Alert,
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import {
  Banner,
  BackHeader,
  Button,
  Card,
  FadeIn,
  Info,
  Screen,
  Spinner,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import {
  cargarCuentas,
  getCuenta,
  liberarFondos,
} from "../services/fondosService";
import { EMPRESA } from "../config";
import { formatBs } from "../utils";
import { colors, radius } from "../theme";

export default function FundsDetailScreen({ route, navigation }) {
  const { cuentaId } = route.params;
  const { user } = useAuth();
  const isLawyer = user.rol === "abogado";

  const [cuenta, setCuenta] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [error, setError] = useState("");

  const loadLocal = useCallback(
    () => getCuenta(cuentaId).then((c) => c && setCuenta(c)),
    [cuentaId],
  );
  useFocusEffect(
    useCallback(() => {
      loadLocal();
    }, [loadLocal]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await cargarCuentas(user);
    await loadLocal();
    setRefreshing(false);
  };

  const liberar = async () => {
    setReleasing(true);
    setError("");
    try {
      setCuenta(await liberarFondos(cuentaId)); // PATCH accion "liberar"
    } catch (e) {
      setError(e.message);
    } finally {
      setReleasing(false);
    }
  };

  const confirmarLiberar = () =>
    Alert.alert(
      "Liberar fondos",
      "Esta acción no se puede revertir. ¿Deseas liberar los fondos ahora?",
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Liberar fondos", style: "destructive", onPress: liberar },
      ],
    );

  if (!cuenta) {
    return (
      <Screen>
        <Spinner style={{ marginTop: 40 }} />
      </Screen>
    );
  }

  const liberada = cuenta.estado === "LIBERADO";
  const saldo = Number(cuenta.cantidad_retenida) || 0;
  const telefono = cuenta.meta?.abogado_telefono
    ? `+591 ${cuenta.meta.abogado_telefono}`
    : "—";

  return (
    <Screen
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <FadeIn>
        <Card>
          <BackHeader
            title="Detalles de la cuenta de fondos"
            onBack={() => navigation.goBack()}
          />

          <View style={styles.box}>
            <Info
              label="Número de la cuenta destinada a los fondos"
              value={`${EMPRESA.banco} | ${cuenta.numero_cuenta_fondos}`}
            />
            <Info label="Nombre del destinatario" value={EMPRESA.nombre} />
            <Info
              label="NIT de la empresa"
              value={EMPRESA.nit}
              style={{ marginBottom: 0 }}
            />
          </View>

          {isLawyer ? (
            <>
              <View style={[styles.box, { marginTop: 12 }]}>
                <Info
                  label="Nombre de la persona relacionada"
                  value={
                    cuenta.meta?.cliente_nombre ||
                    `Cliente #${cuenta.cliente_id}`
                  }
                  style={{ marginBottom: 0 }}
                />
              </View>
              <Info
                label="Cantidad en la cuenta de fondos"
                style={{ marginTop: 14 }}
              >
                <Text style={styles.amount}>{formatBs(saldo)}</Text>
              </Info>
              {liberada ? (
                <Banner
                  type="success"
                  text="Fondos liberados. El dinero se envió a tu cuenta bancaria registrada en la sección de perfil"
                  style={{ marginTop: 8 }}
                />
              ) : (
                <Text style={styles.soft}>
                  El cliente aún no ha liberado los fondos
                </Text>
              )}
            </>
          ) : (
            <>
              <Text style={styles.sectionTitle}>
                Detalles de la persona relacionada
              </Text>
              <View style={styles.box}>
                <Info
                  label="Nombre completo con abreviatura"
                  value={`${cuenta.abogado_nombre}`}
                />
                <Info
                  label="Número de teléfono"
                  value={`+591 ${cuenta.telefono_abogado}`}
                  style={{ marginBottom: 0 }}
                />
              </View>

              <View style={styles.amountRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.label}>
                    Cantidad en la cuenta de fondos
                  </Text>
                  <Text style={styles.amount}>{formatBs(saldo)}</Text>
                  <Text style={styles.soft}>
                    {liberada
                      ? "Fondos liberados"
                      : "Los fondos aún no han sido liberados"}
                  </Text>
                </View>
                <Pressable
                  style={({ pressed }) => [
                    styles.refreshBtn,
                    pressed && { opacity: 0.6 },
                  ]}
                  onPress={() =>
                    navigation.navigate("SimularEnvio", { cuentaId })
                  }
                  hitSlop={8}
                >
                  <Ionicons
                    name="sync-outline"
                    size={18}
                    color={colors.strong}
                  />
                </Pressable>
              </View>

              <Text style={styles.deposit}>
                Deposita desde tu cuenta bancaria de confianza con los datos
                dados en la cuenta de fondos y refresca la cantidad mostrada
              </Text>
              <Text style={styles.warning}>
                Precaución: La acción de liberar fondos no se puede revertir,
                una vez pulses el botón mostrado a continuación, los fondos en
                esta cuenta se vaciarán y se enviarán a la cuenta de la persona
                relacionada. Puede volver a depositar en la misma cuenta de
                fondos nuevamente luego de haber liberado la cantidad actual
                retenida para una nueva liberación
              </Text>
              <Button
                title="Liberar fondos"
                onPress={confirmarLiberar}
                loading={releasing}
                disabled={liberada || saldo <= 0}
                style={{ alignSelf: "center", marginTop: 16 }}
              />
              <Banner
                type="error"
                text={error}
                style={{ marginTop: 10, textAlign: "center" }}
              />
            </>
          )}
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.strong,
    marginTop: 18,
    marginBottom: 8,
    marginLeft: 2,
  },
  label: { fontSize: 12.5, fontWeight: "700", color: colors.strong },
  amountRow: { flexDirection: "row", alignItems: "flex-start", marginTop: 16 },
  amount: { fontSize: 13, color: colors.success, marginTop: 4 },
  soft: { fontSize: 12.5, color: colors.muted, marginTop: 8 },
  refreshBtn: {
    width: 34,
    height: 34,
    borderRadius: 8,
    backgroundColor: colors.inputBg,
    alignItems: "center",
    justifyContent: "center",
  },
  deposit: {
    textAlign: "center",
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
    marginTop: 22,
    paddingHorizontal: 6,
  },
  warning: {
    textAlign: "center",
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.danger,
    marginTop: 16,
    paddingHorizontal: 2,
  },
});
