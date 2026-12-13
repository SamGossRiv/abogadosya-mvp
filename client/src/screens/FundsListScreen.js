import React, { useCallback, useState } from "react";
import {
  Pressable,
  RefreshControl,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { FadeIn, Screen, Spinner } from "../components/ui";
import { useAuth } from "../context/AuthContext";
import { cargarCuentas } from "../services/fondosService";
import { EMPRESA } from "../config";
import { colors, radius } from "../theme";

export default function FundsListScreen({ navigation }) {
  const { user } = useAuth();
  const isLawyer = user.rol === "abogado";
  const [cuentas, setCuentas] = useState(null);
  const [refreshing, setRefreshing] = useState(false);

  const load = useCallback(
    async () => setCuentas(await cargarCuentas(user)),
    [user],
  );
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const nombre = (c) =>
    isLawyer
      ? c.meta?.cliente_nombre || `${c.cliente_nombre}`
      : c.meta?.abogado_nombre || `${c.abogado_nombre}`;

  return (
    <Screen
      edges={["top"]}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={colors.primary}
        />
      }
    >
      <FadeIn>
        <Text style={styles.title}>Cuentas de fondos activadas</Text>
        {cuentas === null ? (
          <Spinner style={{ marginTop: 30 }} />
        ) : cuentas.length === 0 ? (
          <Text style={styles.empty}>
            Aún no hay cuentas de fondos activadas.
          </Text>
        ) : (
          cuentas.map((c, i) => (
            <FadeIn key={c.id} delay={i * 60} distance={8}>
              <Pressable
                onPress={() =>
                  navigation.navigate("DetalleFondos", { cuentaId: c.id })
                }
                style={({ pressed }) => [
                  styles.item,
                  pressed && { opacity: 0.55 },
                ]}
              >
                <View style={{ flex: 1 }}>
                  <Text style={styles.itemName}>{nombre(c)}</Text>
                  <Text style={styles.itemSub}>
                    Cuenta: {EMPRESA.banco} | {c.numero_cuenta_fondos}
                  </Text>
                </View>
                <Ionicons
                  name="chevron-forward"
                  size={18}
                  color={colors.strong}
                />
              </Pressable>
            </FadeIn>
          ))
        )}
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.strong,
    marginBottom: 16,
  },
  empty: { fontSize: 13, color: colors.muted, marginTop: 20 },
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 10,
  },
  itemName: { fontSize: 12.5, fontWeight: "700", color: colors.strong },
  itemSub: { fontSize: 11.5, color: colors.muted, marginTop: 3 },
});
