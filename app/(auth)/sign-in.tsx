import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { sendEmailOtp, verifyEmailOtp } from '@/lib/data/auth';
import { isValidEmail, isValidOtp } from '@/lib/validation';

type Step = 'email' | 'code';

function describeError(error: unknown): string {
  if (error instanceof Error) return error.message;
  return 'Something went wrong. Please try again.';
}

export default function SignInScreen() {
  const theme = useTheme();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const inputStyle = [
    styles.input,
    { color: theme.text, backgroundColor: theme.backgroundElement },
  ];

  async function handleSendCode() {
    if (!isValidEmail(email)) {
      setError('Enter a valid email address.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await sendEmailOtp(email);
      setStep('code');
    } catch (e) {
      setError(describeError(e));
    } finally {
      setLoading(false);
    }
  }

  async function handleVerify() {
    if (!isValidOtp(code)) {
      setError('Enter the 6-digit code from your email.');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await verifyEmailOtp(email, code);
      // On success the auth listener updates the session and the root navigator
      // redirects into the app — no manual navigation needed here.
    } catch (e) {
      setError(describeError(e));
    } finally {
      setLoading(false);
    }
  }

  function handleStartOver() {
    setStep('email');
    setCode('');
    setError(null);
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.flex}
        >
          <View style={styles.content}>
            <View style={styles.header}>
              <ThemedText type="title">ClearSet</ThemedText>
              <ThemedText type="default" themeColor="textSecondary">
                {step === 'email'
                  ? 'Sign in with your email — we’ll send a one-time code.'
                  : `Enter the 6-digit code sent to ${email}.`}
              </ThemedText>
            </View>

            {step === 'email' ? (
              <TextInput
                style={inputStyle}
                placeholder="you@example.com"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoComplete="email"
                keyboardType="email-address"
                inputMode="email"
                value={email}
                editable={!loading}
                onChangeText={setEmail}
                onSubmitEditing={handleSendCode}
                returnKeyType="send"
              />
            ) : (
              <TextInput
                style={inputStyle}
                placeholder="123456"
                placeholderTextColor={theme.textSecondary}
                keyboardType="number-pad"
                inputMode="numeric"
                maxLength={6}
                value={code}
                editable={!loading}
                onChangeText={setCode}
                onSubmitEditing={handleVerify}
                returnKeyType="done"
              />
            )}

            {error ? (
              <ThemedText type="small" style={styles.error}>
                {error}
              </ThemedText>
            ) : null}

            {step === 'email' ? (
              <Button title="Send code" onPress={handleSendCode} loading={loading} />
            ) : (
              <View style={styles.codeActions}>
                <Button title="Verify & sign in" onPress={handleVerify} loading={loading} />
                <Button
                  title="Use a different email"
                  variant="ghost"
                  onPress={handleStartOver}
                  disabled={loading}
                />
              </View>
            )}
          </View>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  flex: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    maxWidth: 480,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: Spacing.two,
  },
  input: {
    height: 52,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    fontSize: 16,
  },
  error: {
    color: '#e5484d',
  },
  codeActions: {
    gap: Spacing.two,
  },
});
