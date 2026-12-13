import React, { useCallback, useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import {
  Banner,
  BackHeader,
  Button,
  Card,
  FadeIn,
  Field,
  Screen,
  Select,
  Spinner,
} from "../components/ui";
import { BancariosAPI } from "../api/endpoints";
import { useAuth } from "../context/AuthContext";
import { BANCOS, CI_ASOCIADO_DEMO, TIPOS_CUENTA } from "../config";
import { colors } from "../theme";

const EMPTY = {
  numero_cuenta: "",
  banco: "",
  tipo_cuenta: "",
  titular: "",
  telefono: "",
};
const toForm = (d) => ({
  numero_cuenta: String(d.numero_cuenta ?? ""),
  banco: d.banco ?? "",
  tipo_cuenta: d.tipo_cuenta ?? "",
  titular: d.titular ?? "",
  telefono: String(d.telefono ?? ""),
});

function validate(f) {
  if (
    !f.numero_cuenta.trim() ||
    !f.banco ||
    !f.tipo_cuenta ||
    !f.titular.trim() ||
    !f.telefono.trim()
  )
    return "Completa todos los campos antes de guardar.";
  if (!/^\d+$/.test(f.numero_cuenta.trim()))
    return "El número de cuenta solo debe contener dígitos.";
  if (!/^\d{7,8}$/.test(f.telefono.trim()))
    return "El teléfono debe tener 7 u 8 dígitos, sin código de país.";
  return null;
}
//pantalla del abogado (agregar o editar datos bancarios)
export default function BankDataScreen({ navigation }) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [registro, setRegistro] = useState(null);
  const [mode, setMode] = useState("empty"); // empty | form | saved | edit
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: null, text: "" });

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const list = await BancariosAPI.list(); // GET /abogados/datos-bancarios
      const mine = (Array.isArray(list) ? list : []).find(
        (d) => d.abogado_id === user.id,
      );
      if (mine) {
        setRegistro(mine);
        setForm(toForm(mine));
        setMode("saved");
      } else {
        setMode("empty");
      }
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    } finally {
      setLoading(false);
    }
  }, [user.id]);
  useEffect(() => {
    load();
  }, [load]);

  const save = async () => {
    const err = validate(form); // verificación de campos antes de guardar
    if (err) return setMsg({ type: "error", text: err });
    const payload = {
      banco: form.banco,
      numero_cuenta: form.numero_cuenta.trim(),
      tipo_cuenta: form.tipo_cuenta,
      titular: form.titular.trim(),
      telefono: Number(form.telefono),
    };
    setSaving(true);
    setMsg({ type: null, text: "" });
    try {
      const res = registro
        ? await BancariosAPI.update(payload)
        : await BancariosAPI.create(payload); // PATCH | POST
      setRegistro(res.datos_bancarios);
      setForm(toForm(res.datos_bancarios));
      setMode("saved");
      setMsg({ type: "success", text: "Datos guardados exitosamente" });
    } catch (e) {
      setMsg({ type: "error", text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const cancel = () => {
    setForm(toForm(registro));
    setMode("saved");
    setMsg({ type: null, text: "" });
  };

  const editable = mode === "form" || mode === "edit";

  return (
    <Screen>
      <FadeIn>
        <Card style={{ minHeight: 420 }}>
          <BackHeader
            title="Tus datos bancarios"
            onBack={() => navigation.goBack()}
          />

          {loading ? (
            <Spinner style={{ marginTop: 40 }} />
          ) : mode === "empty" ? (
            <FadeIn style={styles.empty}>
              <Text style={styles.emptyText}>
                No existen registros de datos bancarios. Agrégalos para que sean
                vinculados como destino en el momento en que los clientes creen
                una cuenta de fondos asociada y realicen transferencias
                bancarias.{"\n"}Sin datos bancarios, los clientes no te podrán
                encontrar su buscador
              </Text>
              <Button
                title="Agregar datos bancarios"
                onPress={() => {
                  setMode("form");
                  setMsg({ type: null, text: "" });
                }}
                style={{ marginTop: 14 }}
              />
              <Banner
                type={msg.type}
                text={msg.text}
                style={{ marginTop: 12 }}
              />
            </FadeIn>
          ) : (
            <FadeIn distance={8}>
              <Field
                label="Número de cuenta"
                placeholder="Número de cuenta"
                value={form.numero_cuenta}
                onChangeText={set("numero_cuenta")}
                editable={editable}
                keyboardType="number-pad"
              />
              <Select
                label="Banco destino"
                placeholder="Selecciona un banco"
                value={form.banco}
                options={BANCOS}
                onChange={set("banco")}
                disabled={!editable}
              />
              <Select
                label="Tipo de cuenta"
                placeholder="Selecciona un tipo de cuenta"
                value={form.tipo_cuenta}
                options={TIPOS_CUENTA}
                onChange={set("tipo_cuenta")}
                disabled={!editable}
              />
              <Field
                label="Nombre completo del destinatario"
                placeholder="Nombre completo del destinatario"
                value={form.titular}
                onChangeText={set("titular")}
                editable={editable}
                autoCapitalize="words"
              />
              <Field
                label="Número de teléfono sin código de país"
                placeholder="Número de teléfono"
                value={form.telefono}
                onChangeText={set("telefono")}
                editable={editable}
                keyboardType="number-pad"
              />
              <Field
                label="CI asociado"
                value={CI_ASOCIADO_DEMO}
                editable={false}
                outlined
              />

              <View style={styles.actions}>
                {mode === "saved" ? (
                  <>
                    <Banner
                      type={msg.type}
                      text={msg.text}
                      style={{ flex: 1 }}
                    />
                    <Button
                      title="Editar"
                      onPress={() => {
                        setMode("edit");
                        setMsg({ type: null, text: "" });
                      }}
                    />
                  </>
                ) : (
                  <>
                    <View style={{ flex: 1 }}>
                      <Banner type={msg.type} text={msg.text} />
                    </View>
                    {mode === "edit" && (
                      <Button
                        title="cancelar"
                        variant="secondary"
                        onPress={cancel}
                      />
                    )}
                    <Button
                      title="Guardar datos"
                      onPress={save}
                      loading={saving}
                    />
                  </>
                )}
              </View>
            </FadeIn>
          )}
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", marginTop: 60, paddingHorizontal: 4 },
  emptyText: {
    fontSize: 11.5,
    lineHeight: 16,
    color: colors.muted,
    textAlign: "center",
  },
  actions: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "flex-end",
    gap: 10,
    marginTop: 6,
  },
});
