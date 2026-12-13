import React, { useCallback, useMemo, useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect } from "@react-navigation/native";
import { Banner, Card, FadeIn, Screen, Spinner } from "../components/ui";
import { BancariosAPI } from "../api/endpoints";
import { normalize } from "../utils";
import { colors, radius } from "../theme";

export default function ClientHomeScreen({ navigation }) {
  const [query, setQuery] = useState("");
  const [abogados, setAbogados] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // GET /abogados/datos-bancarios con token de cliente = abogados "encontrables"
  const load = useCallback(async () => {
    setError("");
    try {
      const list = await BancariosAPI.list();
      setAbogados(Array.isArray(list) ? list : []);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, []);
  useFocusEffect(
    useCallback(() => {
      load();
    }, [load]),
  );

  const results = useMemo(() => {
    const q = normalize(query);
    if (!q) return [];
    return abogados.filter((a) =>
      normalize(`${a.titular} ${a.abogado_username}`).includes(q),
    );
  }, [abogados, query]);

  return (
    <Screen edges={["top"]}>
      <FadeIn>
        <Card style={{ minHeight: 420 }}>
          <View style={styles.search}>
            <Ionicons name="search" size={16} color={colors.muted} />
            <TextInput
              style={styles.searchInput}
              value={query}
              onChangeText={setQuery}
              placeholder="buscar"
              placeholderTextColor={colors.placeholder}
              autoCorrect={false}
              returnKeyType="search"
            />
          </View>

          {error ? (
            <Banner type="error" text={error} style={{ marginTop: 14 }} />
          ) : loading ? (
            <Spinner style={{ marginTop: 40 }} />
          ) : !query.trim() ? (
            <View style={styles.center}>
              <Text style={styles.hint}>Busca abogados por sus nombres</Text>
            </View>
          ) : results.length === 0 ? (
            <View style={styles.center}>
              <Text style={styles.hint}>
                No se encontraron abogados con ese nombre
              </Text>
            </View>
          ) : (
            <View style={{ marginTop: 16 }}>
              {results.map((a, i) => (
                <FadeIn key={a.id} delay={i * 60} distance={8}>
                  <Pressable
                    onPress={() =>
                      navigation.navigate("AbogadoDetalle", { abogado: a })
                    }
                    style={({ pressed }) => [
                      styles.item,
                      pressed && { opacity: 0.55 },
                    ]}
                  >
                    <View style={{ flex: 1 }}>
                      <Text style={styles.itemName}>{a.titular}</Text>
                      <Text style={styles.itemSub}>
                        Cuenta: {a.numero_cuenta}
                      </Text>
                    </View>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.strong}
                    />
                  </Pressable>
                </FadeIn>
              ))}
            </View>
          )}
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  search: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 38,
  },
  searchInput: {
    flex: 1,
    fontSize: 13,
    color: colors.strong,
    paddingVertical: 8,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    minHeight: 300,
  },
  hint: { fontSize: 13, color: colors.muted },
  item: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 10,
  },
  itemName: { fontSize: 12.5, fontWeight: "700", color: colors.strong },
  itemSub: { fontSize: 11.5, color: colors.muted, marginTop: 3 },
});
