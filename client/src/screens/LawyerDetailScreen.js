import React from "react";
import { StyleSheet } from "react-native";
import {
  BackHeader,
  Card,
  FadeIn,
  Info,
  RowLink,
  Screen,
} from "../components/ui";

export default function LawyerDetailScreen({ route, navigation }) {
  const { abogado } = route.params;
  return (
    <Screen edges={["top"]}>
      <FadeIn>
        <Card style={{ minHeight: 420 }}>
          <BackHeader
            title="Volver a la búsqueda"
            onBack={() => navigation.goBack()}
          />
          <Info
            label="Nombre"
            value={abogado.titular}
            style={{ marginTop: 6, marginBottom: 20 }}
          />
          <Info
            label="Cuenta del usuario"
            value={`${abogado.banco} | ${abogado.numero_cuenta}`}
            style={{ marginBottom: 28 }}
          />
          <RowLink
            title="Proceder con la activación de la cuenta de fondos"
            style={styles.row}
            onPress={() => navigation.navigate("Activacion", { abogado })}
          />
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({ row: { paddingVertical: 12 } });
