import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { signOut } from '@/lib/data/auth';

// Phase 0, step 1 deliverable: a signed-in user reaches an (intentionally empty)
// home screen. The workout loop, program picker, and history land in later steps.
export default function HomeScreen() {
  const { session } = useAuth();
  const [signingOut, setSigningOut] = useState(false);

  async function handleSignOut() {
    setSigningOut(true);
    try {
      await signOut();
    } finally {
      setSigningOut(false);
    }
  }

  return (
    <ThemedView style={styles.container}>
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.content}>
          <View style={styles.header}>
            <ThemedText type="title">Today</ThemedText>
            <ThemedText type="default" themeColor="textSecondary">
              Signed in as {session?.user.email ?? 'your account'}.
            </ThemedText>
          </View>

          <ThemedView type="backgroundElement" style={styles.placeholder}>
            <ThemedText type="subtitle">No workout yet</ThemedText>
            <ThemedText type="default" themeColor="textSecondary">
              Pick a program to see today’s prescribed sets. Coming in the next build step.
            </ThemedText>
          </ThemedView>
        </View>

        <View style={styles.footer}>
          <Button
            title="Sign out"
            variant="ghost"
            onPress={handleSignOut}
            loading={signingOut}
          />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  content: {
    flex: 1,
    justifyContent: 'center',
    paddingHorizontal: Spacing.four,
    gap: Spacing.four,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
  header: {
    gap: Spacing.two,
  },
  placeholder: {
    borderRadius: 16,
    padding: Spacing.four,
    gap: Spacing.two,
  },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    maxWidth: 600,
    width: '100%',
    alignSelf: 'center',
  },
});
