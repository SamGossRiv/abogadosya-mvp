import React, { useRef, useState } from 'react';
import { Animated, LayoutAnimation, Pressable, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Banner, Button, ConfirmModal, FadeIn, Field, InfoBox, RowLink, Screen } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { AuthAPI } from '../api/endpoints';
import { colors, radius } from '../theme';

export default function ProfileScreen({ navigation }) {
  const { user, logout, updateUser } = useAuth();
  const isLawyer = user.rol === 'abogado';

  const [open, setOpen] = useState(false);
  const [nuevo, setNuevo] = useState('');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState({ type: null, text: '' });
  const [confirmLogout, setConfirmLogout] = useState(false);
  const rot = useRef(new Animated.Value(0)).current;

  const toggle = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    Animated.timing(rot, { toValue: open ? 0 : 1, duration: 220, useNativeDriver: true }).start();
    setOpen((o) => !o);
    setMsg({ type: null, text: '' });
  };

  const saveUsername = async () => {
    const value = nuevo.trim();
    if (!value) return setMsg({ type: 'error', text: 'Escribe el nuevo nombre de usuario.' });
    if (value === user.username) return setMsg({ type: 'error', text: 'El nombre de usuario es el mismo que el actual.' });
    setSaving(true);
    setMsg({ type: null, text: '' });
    try {
      const res = await AuthAPI.changeUsername(value); // PATCH /auth/username
      updateUser({ username: res.username });
      setNuevo('');
      setMsg({ type: 'success', text: res.mensaje || 'Nombre de usuario actualizado.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setSaving(false);
    }
  };

  const rotate = rot.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '180deg'] });

  return (
    <Screen edges={['top']}>
      <FadeIn>
        {/* El nombre completo no es editable (viene de la creación de la cuenta en la sucursal) */}
        <InfoBox label="Nombre completo" value={user.nombre_completo} />

        <View style={styles.box}>
          <Pressable onPress={toggle} style={styles.accHeader}>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Nombre de usuario</Text>
              <Text style={styles.value}>{user.username}</Text>
            </View>
            <Animated.View style={{ transform: [{ rotate }] }}>
              <Ionicons name="chevron-down" size={20} color={colors.strong} />
            </Animated.View>
          </Pressable>

          {open && (
            <FadeIn distance={6}>
              <Field
                label="Nuevo nombre de usuario"
                icon="person-outline"
                placeholder="Introduce un nuevo nombre de usuario"
                value={nuevo}
                onChangeText={setNuevo}
                style={{ marginTop: 12, marginBottom: 10 }}
              />
              <View style={styles.saveRow}>
                <Banner type={msg.type} text={msg.text} style={{ flex: 1, paddingRight: 8 }} />
                <Button title="guardar cambios" onPress={saveUsername} loading={saving} />
              </View>
            </FadeIn>
          )}
        </View>

        <RowLink title="Cambiar contraseña" onPress={() => navigation.navigate('CambiarPassword')} />
        <RowLink title="Cerrar sesión" onPress={() => setConfirmLogout(true)} />

        {isLawyer && (
          <RowLink
            title="Agregar o editar datos bancarios"
            style={{ marginTop: 14 }}
            onPress={() => navigation.navigate('DatosBancarios')}
          />
        )}
      </FadeIn>

      <ConfirmModal
        visible={confirmLogout}
        title="¿Estás seguro que deseas cerrar sesión?"
        cancelText="Continuar en AbogadosYA"
        confirmText="Cerrar sesión"
        onCancel={() => setConfirmLogout(false)}
        onConfirm={() => {
          setConfirmLogout(false);
          logout();
        }}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  box: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  accHeader: { flexDirection: 'row', alignItems: 'center' },
  label: { fontSize: 13, fontWeight: '700', color: colors.strong },
  value: { fontSize: 13, color: colors.muted, marginTop: 2 },
  saveRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
});
