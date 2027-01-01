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

type ChoiceProps<T> = {
  label: string;
  hint?: string;
  options: { value: T; label: string }[];
  value: T | undefined;
  error?: string;
  onChange: (value: T) => void;
};

export function Choice<T extends string | number | boolean>(
  { label, hint, options, value, error, onChange }: ChoiceProps<T>,
) {
  return (
    <View style={styles.field} accessibilityRole="radiogroup" accessibilityLabel={label}>
      <Text style={styles.label}>{label}</Text>
      {hint && <Text style={styles.hint}>{hint}</Text>}
      <View style={styles.options}>
        {options.map((option) => {
          const selected = option.value === value;
          return (
            <Pressable
              key={String(option.value)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              aria-checked={selected}
              onPress={() => onChange(option.value)}
              style={[styles.option, selected && styles.optionSelected]}
            >
              <Text style={[styles.optionText, selected && styles.optionTextSelected]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
      {error && <Text style={styles.error}>{error}</Text>}
    </View>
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
  hint: { fontSize: 14, color: colors.muted },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: {
    minWidth: 48, minHeight: 44, paddingHorizontal: 14, borderWidth: 1, borderColor: colors.border,
    borderRadius: 10, alignItems: 'center', justifyContent: 'center',
  },
  optionSelected: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionText: { fontSize: 16, color: colors.text },
  optionTextSelected: { color: colors.background, fontWeight: '600' },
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
