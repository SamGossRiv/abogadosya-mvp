import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Animated,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { colors, radius } from '../theme';

/* ---------- Animación de entrada ---------- */
export function FadeIn({ children, delay = 0, distance = 12, style }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 320, delay, useNativeDriver: true }).start();
  }, [v, delay]);
  return (
    <Animated.View
      style={[
        style,
        {
          opacity: v,
          transform: [{ translateY: v.interpolate({ inputRange: [0, 1], outputRange: [distance, 0] }) }],
        },
      ]}
    >
      {children}
    </Animated.View>
  );
}

/* ---------- Logo ---------- */
export function Logo({ size = 22, style }) {
  return (
    <View style={[s.logoRow, style]}>
      <MaterialCommunityIcons name="gavel" size={size + 2} color={colors.primary} />
      <Text style={[s.logoText, { fontSize: size }]}>AbogadosYA</Text>
    </View>
  );
}

/* ---------- Contenedor de pantalla ---------- */
export function Screen({ children, logo = true, edges = ['top', 'bottom'], refreshControl, contentStyle }) {
  return (
    <SafeAreaView style={s.screen} edges={edges}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[s.screenContent, contentStyle]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {logo && <Logo style={{ marginBottom: 26 }} />}
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Card({ children, style }) {
  return <View style={[s.card, style]}>{children}</View>;
}

export function BackHeader({ title, onBack, style }) {
  return (
    <View style={[s.backHeader, style]}>
      <Pressable onPress={onBack} hitSlop={12} style={{ paddingRight: 14 }}>
        <Ionicons name="chevron-back" size={22} color={colors.strong} />
      </Pressable>
      <Text style={s.backTitle} numberOfLines={2}>
        {title}
      </Text>
    </View>
  );
}

/* ---------- Texto etiquetado ---------- */
export function Info({ label, value, children, valueStyle, style }) {
  return (
    <View style={[{ marginBottom: 12 }, style]}>
      <Text style={s.infoLabel}>{label}</Text>
      {children ?? <Text style={[s.infoValue, valueStyle]}>{value}</Text>}
    </View>
  );
}

/** Caja con borde (p. ej. "Nombre completo" del perfil). */
export function InfoBox({ label, value, style }) {
  return (
    <View style={[s.infoBox, style]}>
      <Text style={s.infoLabel}>{label}</Text>
      <Text style={[s.infoValue, { marginTop: 2 }]}>{value}</Text>
    </View>
  );
}

export function RowLink({ title, onPress, style }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [s.rowLink, style, pressed && { opacity: 0.55 }]}>
      <Text style={s.rowLinkText}>{title}</Text>
      <Ionicons name="chevron-forward" size={18} color={colors.strong} />
    </Pressable>
  );
}

export function Banner({ type, text, style }) {
  if (!text) return null;
  return (
    <FadeIn distance={4} style={style}>
      <Text style={[s.banner, { color: type === 'success' ? colors.success : colors.danger }]}>{text}</Text>
    </FadeIn>
  );
}

export function Spinner({ size = 'small', style }) {
  return <ActivityIndicator size={size} color={colors.primary} style={style} />;
}

/* ---------- Botón ---------- */
export function Button({ title, onPress, loading, disabled, variant = 'primary', size = 'sm', style }) {
  const isDisabled = disabled || loading;
  const secondary = variant === 'secondary';
  const bg = secondary ? colors.secondaryBtn : isDisabled ? colors.disabledBtn : colors.primary;
  const txt = secondary ? colors.muted : colors.white;
  const lg = size === 'lg';
  return (
    <Pressable
      onPress={onPress}
      disabled={isDisabled}
      style={({ pressed }) => [
        lg ? s.btnLg : s.btnSm,
        { backgroundColor: bg },
        pressed && { opacity: 0.8, transform: [{ scale: 0.98 }] },
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={colors.white} />
      ) : (
        <Text style={[lg ? s.btnLgText : s.btnSmText, { color: txt }]}>{title}</Text>
      )}
    </Pressable>
  );
}

/* ---------- Inputs ---------- */
export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  secure = false,
  eye = false,
  icon,
  editable = true,
  outlined = false,
  keyboardType,
  autoCapitalize = 'none',
  style,
  ...rest
}) {
  const [hidden, setHidden] = useState(secure);
  return (
    <View style={[{ marginBottom: 14 }, style]}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <View style={[s.inputBox, outlined && s.inputOutlined, !editable && s.inputDisabled]}>
        {icon ? <Ionicons name={icon} size={18} color={colors.placeholder} style={{ marginRight: 8 }} /> : null}
        <TextInput
          style={s.inputText}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          secureTextEntry={hidden}
          editable={editable}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          autoCorrect={false}
          {...rest}
        />
        {eye ? (
          <Pressable hitSlop={10} onPress={() => setHidden((h) => !h)}>
            <Ionicons
              name={hidden === secure ? 'eye-outline' : 'eye-off-outline'}
              size={20}
              color={colors.strong}
            />
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

export function Select({ label, value, options, onChange, placeholder, disabled }) {
  const [open, setOpen] = useState(false);
  return (
    <View style={{ marginBottom: 14 }}>
      {label ? <Text style={s.fieldLabel}>{label}</Text> : null}
      <Pressable disabled={disabled} onPress={() => setOpen(true)} style={[s.inputBox, disabled && s.inputDisabled]}>
        <Text style={[s.inputText, !value && { color: colors.placeholder }]} numberOfLines={1}>
          {value || placeholder}
        </Text>
        <Ionicons name="chevron-down" size={18} color={colors.strong} />
      </Pressable>
      <Modal visible={open} transparent animationType="fade" onRequestClose={() => setOpen(false)}>
        <Pressable style={s.overlay} onPress={() => setOpen(false)}>
          <View style={s.sheet}>
            {options.map((o) => (
              <Pressable
                key={o}
                style={s.sheetItem}
                onPress={() => {
                  onChange(o);
                  setOpen(false);
                }}
              >
                <Text style={[s.sheetText, o === value && { color: colors.primary, fontWeight: '700' }]}>{o}</Text>
                {o === value ? <Ionicons name="checkmark" size={18} color={colors.primary} /> : null}
              </Pressable>
            ))}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

/* ---------- Modal de confirmación ---------- */
export function ConfirmModal({ visible, title, cancelText, confirmText, onCancel, onConfirm }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={s.overlayCenter}>
        <View style={s.confirmBox}>
          <Text style={s.confirmTitle}>{title}</Text>
          <View style={s.confirmActions}>
            <Pressable onPress={onCancel} hitSlop={8}>
              <Text style={s.confirmBtn}>{cancelText}</Text>
            </Pressable>
            <Pressable onPress={onConfirm} hitSlop={8}>
              <Text style={s.confirmBtn}>{confirmText}</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: colors.bg },
  screenContent: { paddingHorizontal: 20, paddingTop: 18, paddingBottom: 28, flexGrow: 1 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoText: { color: colors.logo, fontWeight: '500', letterSpacing: 0.2 },
  card: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    padding: 14,
    backgroundColor: colors.white,
  },
  backHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 18 },
  backTitle: { flex: 1, fontSize: 17, color: colors.strong, fontWeight: '500' },
  infoLabel: { fontSize: 13, fontWeight: '700', color: colors.strong },
  infoValue: { fontSize: 13, color: colors.muted, marginTop: 4 },
  infoBox: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 12,
  },
  rowLink: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: 14,
    paddingVertical: 14,
    marginBottom: 12,
    backgroundColor: colors.white,
  },
  rowLinkText: { fontSize: 13, color: colors.strong, fontWeight: '600', flex: 1, paddingRight: 8 },
  banner: { fontSize: 12, lineHeight: 17 },
  btnSm: { paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center', minHeight: 34, minWidth: 64 },
  btnSmText: { fontSize: 12, fontWeight: '600' },
  btnLg: { height: 52, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center', alignSelf: 'stretch' },
  btnLgText: { fontSize: 17, fontWeight: '600' },
  fieldLabel: { fontSize: 13, fontWeight: '600', color: colors.strong, marginBottom: 6 },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.inputBg,
    borderRadius: radius.md,
    paddingHorizontal: 12,
    minHeight: 42,
  },
  inputOutlined: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  inputDisabled: { opacity: 0.85 },
  inputText: { flex: 1, fontSize: 13, color: colors.strong, paddingVertical: 10 },
  overlay: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: { backgroundColor: colors.white, borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingVertical: 8, paddingBottom: 28 },
  sheetItem: { paddingHorizontal: 22, paddingVertical: 15, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  sheetText: { fontSize: 15, color: colors.strong },
  overlayCenter: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', paddingHorizontal: 28 },
  confirmBox: { backgroundColor: colors.white, borderRadius: radius.lg, padding: 20, borderWidth: 1, borderColor: colors.border },
  confirmTitle: { fontSize: 16, color: colors.strong, fontWeight: '500', marginBottom: 22 },
  confirmActions: { flexDirection: 'row', justifyContent: 'space-between' },
  confirmBtn: { fontSize: 14, color: colors.strong, fontWeight: '600' },
});
