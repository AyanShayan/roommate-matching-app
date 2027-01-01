import { ReactNode } from 'react';
import {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet,
  Text, TextInput, TextInputProps, View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export const colors = {
  primary: '#2F5FD0', text: '#1B2333', muted: '#5B6477',
  border: '#C5CCDA', error: '#B3261E', background: '#FFFFFF',
};

export function Screen({ title, children }: { title: string; children: ReactNode }) {
  return (
    <SafeAreaView style={styles.fill}>
      <KeyboardAvoidingView style={styles.fill} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.screen} keyboardShouldPersistTaps="handled">
          <Text style={styles.title} accessibilityRole="header">{title}</Text>
          {children}
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

export function Field({ label, error, ...input }: TextInputProps & { label: string; error?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput accessibilityLabel={label} style={[styles.input, error && styles.inputError]} {...input} />
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
  );
}

type ButtonProps = { title: string; onPress: () => void; busy?: boolean; secondary?: boolean };

export function Button({ title, onPress, busy = false, secondary = false }: ButtonProps) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      accessibilityState={{ disabled: busy, busy }}
      disabled={busy}
      onPress={onPress}
      style={[styles.button, secondary && styles.secondary, busy && styles.busy]}
    >
      {busy
        ? <ActivityIndicator color={secondary ? colors.primary : colors.background} />
        : <Text style={[styles.buttonText, secondary && styles.secondaryText]}>{title}</Text>}
    </Pressable>
  );
}

export function Message({ children, error = false }: { children: ReactNode; error?: boolean }) {
  return (
    <Text accessibilityRole={error ? 'alert' : undefined} style={error ? styles.error : styles.body}>
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
  screen: { padding: 24, gap: 16, width: '100%', maxWidth: 560, alignSelf: 'center' },
  title: { fontSize: 28, fontWeight: '700', color: colors.text },
  field: { gap: 6 },
  label: { fontSize: 16, fontWeight: '600', color: colors.text },
  input: {
    borderWidth: 1, borderColor: colors.border, borderRadius: 10,
    padding: 12, fontSize: 16, color: colors.text,
  },
  inputError: { borderColor: colors.error },
  body: { fontSize: 16, color: colors.muted },
  error: { fontSize: 15, color: colors.error },
  button: {
    minHeight: 48, borderRadius: 10, backgroundColor: colors.primary,
    alignItems: 'center', justifyContent: 'center', paddingHorizontal: 16,
  },
  buttonText: { color: colors.background, fontSize: 16, fontWeight: '600' },
  secondary: { backgroundColor: 'transparent' },
  secondaryText: { color: colors.primary },
  busy: { opacity: 0.6 },
});
