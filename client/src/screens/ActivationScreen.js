import React, { useCallback, useEffect, useRef, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import {
  Banner,
  BackHeader,
  Button,
  Card,
  FadeIn,
  Field,
  Info,
  Screen,
  Spinner,
} from "../components/ui";
import { useAuth } from "../context/AuthContext";
import {
  buscarCuentaExistente,
  cargarCuentas,
  crearCuentaFondos,
  obtenerCuentaFondos,
} from "../services/fondosService";
import { EMPRESA } from "../config";
import { formatBs } from "../utils";
import { colors } from "../theme";

export default function ActivationScreen({ route, navigation }) {
  const { abogado } = route.params;
  const { user } = useAuth();

  const [cuenta, setCuenta] = useState(null);
  const [activating, setActivating] = useState(false);
  const [txn, setTxn] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");
  const timer = useRef(null);
  useEffect(() => () => clearTimeout(timer.current), []);

  // Si el cliente ya activó una cuenta con este abogado, se reutiliza.
  useEffect(() => {
    cargarCuentas().then((cuentas) =>
      cuentas.find((c) => c.abogado_id == abogado.abogado_id && setCuenta(c)),
    );
    // buscarCuentaExistente(user, abogado.abogado_id).then(
    //   (c) => c && setCuenta(c),
    // );
  }, [user, abogado.abogado_id]);

  // Al volver de la pantalla de simulación se refleja el saldo depositado.
  useFocusEffect(
    useCallback(() => {
      if (cuenta?.id)
        obtenerCuentaFondos(cuenta.id).then((c) => c && setCuenta(c));
    }, [cuenta?.id]),
  );

  const activar = async () => {
    setError("");
    setActivating(true);
    try {
      setCuenta(await crearCuentaFondos(abogado)); // POST /cuentas-fondos
    } catch (e) {
      setError(e.message);
    } finally {
      setActivating(false);
    }
  };

  const comprobar = () => {
    if (!cuenta) return setError("Primero activa la cuenta de fondos.");
    if (!/^\d+$/.test(txn.trim()))
      return setError(
        "Ingresa un número de transacción válido (solo dígitos).",
      );
    setError("");
    setChecking(true);
    timer.current = setTimeout(() => {
      setChecking(false);
      navigation.navigate("SimularEnvio", { cuentaId: cuenta.id });
    }, 1200);
  };

  const abonado = cuenta && Number(cuenta.cantidad_retenida) > 0;

  return (
    <Screen>
      <FadeIn>
        <Card>
          <BackHeader
            title="Activación de la cuenta"
            onBack={() => navigation.goBack()}
          />

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              1. Habilitación de la cuenta de fondos
            </Text>
            <Text style={styles.body}>
              Al habilitar tu cuenta de fondos, podrás realizar un depósito
              inicial por el monto que desees. Una vez confirmada la
              transferencia, el saldo depositado será visible tanto para ti como
              para la contraparte con quien compartes los fondos.
            </Text>
            <Text style={styles.warning}>
              <Text style={{ fontWeight: "700" }}>Importante:</Text> Los fondos
              permanecerán retenidos en la cuenta y no podrán ser liberados a la
              contraparte hasta que autorices la operación desde la sección de
              transacciones.
            </Text>
          </View>

          <Text style={[styles.body, { marginTop: 14, marginBottom: 8 }]}>
            Al activar la cuenta de fondos, se mostrará el número de cuenta
          </Text>
          <Button
            title="activar cuenta de fondos"
            onPress={activar}
            loading={activating}
            disabled={!!cuenta}
            style={{ alignSelf: "center", marginBottom: 8 }}
          />
          {cuenta ? (
            <Banner
              type="success"
              text="Cuenta activada satisfactoriamente"
              style={{ marginBottom: 8 }}
            />
          ) : null}

          <View style={styles.section}>
            <Info label="Número de la cuenta destinada a los fondos">
              {activating ? (
                <Spinner style={{ alignSelf: "flex-start", marginTop: 8 }} />
              ) : (
                <Text style={styles.value}>
                  {cuenta
                    ? `${EMPRESA.banco} | ${cuenta.numero_cuenta_fondos}`
                    : "Cuenta no existente"}
                </Text>
              )}
            </Info>
            <Info label="Nombre del destinatario" value={EMPRESA.nombre} />
            <Info
              label="NIT de la empresa"
              value={EMPRESA.nit}
              style={{ marginBottom: 0 }}
            />
          </View>

          <View style={[styles.section, { marginTop: 14 }]}>
            <Text style={styles.sectionTitle}>
              2. Instrucciones para realizar el depósito
            </Text>
            <Text style={styles.body}>
              Ingresa a la aplicación de tu entidad bancaria y realiza una
              transferencia a la cuenta destinada a la administración de los
              fondos.
            </Text>
            <Text style={[styles.body, { marginTop: 12 }]}>
              Una vez realizada la transferencia, introduce aquí el número de
              transacción correspondiente para registrar tu depósito. Cuando la
              operación sea verificada exitosamente, el monto depositado se
              reflejará en el saldo de tu cuenta de fondos y será visible para
              ambas partes.
            </Text>
          </View>

          <Text style={[styles.label, { marginTop: 18 }]}>
            Número de la transacción
          </Text>
          <View style={styles.txnRow}>
            <Field
              placeholder="Número de transacción"
              value={txn}
              onChangeText={setTxn}
              keyboardType="number-pad"
              style={{ flex: 1, marginBottom: 0 }}
            />
            {checking ? (
              <Spinner style={{ width: 70 }} />
            ) : (
              <Button
                title="Comprobar"
                onPress={comprobar}
                variant="secondary"
                style={{ minWidth: 70 }}
              />
            )}
          </View>

          <Text style={[styles.label, { marginTop: 14 }]}>
            Cantidad abonada
          </Text>
          {abonado ? (
            <Text style={styles.amount}>
              {formatBs(cuenta.cantidad_retenida)}
            </Text>
          ) : null}

          <Banner type="error" text={error} style={{ marginTop: 10 }} />
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  section: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    padding: 12,
  },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.strong,
    marginBottom: 8,
  },
  body: { fontSize: 11.5, lineHeight: 16, color: colors.muted },
  warning: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.danger,
    marginTop: 6,
  },
  value: { fontSize: 13, color: colors.muted, marginTop: 4 },
  label: {
    fontSize: 12.5,
    fontWeight: "700",
    color: colors.strong,
    marginBottom: 6,
  },
  txnRow: { flexDirection: "row", alignItems: "center", gap: 10 },
  amount: { fontSize: 13, color: colors.success, fontWeight: "500" },
});
