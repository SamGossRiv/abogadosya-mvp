import React, { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Banner, BackHeader, Button, Card, FadeIn, Field, Screen } from '../components/ui';
import { depositarFondos } from '../services/fondosService';
import { formatBs, parseMonto } from '../utils';

/** Pantalla auxiliar: simula la transferencia bancaria -> PATCH accion "depositar". */
export default function SimulateTransferScreen({ route, navigation }) {
  const { cuentaId } = route.params;
  const [monto, setMonto] = useState('');
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState({ type: null, text: '' });

  const enviar = async () => {
    const n = parseMonto(monto);
    if (!(n > 0)) return setMsg({ type: 'error', text: 'Ingresa un monto mayor a 0.' });
    setLoading(true);
    setMsg({ type: null, text: '' });
    try {
      const c = await depositarFondos(cuentaId, n);
      setMonto('');
      setMsg({ type: 'success', text: `Envío simulado correcto. Saldo actual de la cuenta: ${formatBs(c.cantidad_retenida)} Usa el icono de volver para ver el saldo actualizado.` });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Screen>
      <FadeIn>
        <Card>
          <BackHeader title="Pantalla temporal que simula envío de dinero" onBack={() => navigation.goBack()} />
          <View style={styles.box}>
            <Field
              label="Monto de dinero simulado"
              placeholder="Ingresa un monto para simular la operación"
              value={monto}
              onChangeText={setMonto}
              keyboardType="decimal-pad"
              style={{ marginBottom: 6 }}
            />
            <Banner type={msg.type} text={msg.text} style={{ marginTop: 6 }} />
          </View>
          <Button title="Enviar" onPress={enviar} loading={loading} style={{ alignSelf: 'center', marginTop: 28 }} />
        </Card>
      </FadeIn>
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: { borderWidth: 1, borderColor: '#E3E3E3', borderRadius: 10, padding: 12, minHeight: 110 },
});
