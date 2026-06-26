import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button } from '@/components/button';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Spacing } from '@/constants/theme';
import { useAuth } from '@/lib/auth-context';
import { signOut } from '@/lib/data/auth';
import { getTodaysWorkout, type TodayItem } from '@/lib/data/programs';

// Phase 0, step 2: a signed-in user sees today's prescribed workout (the next day in
// their program's rotation, each lift's sets × reps × starting weight). Logging the
// workout set-by-set is step 3.
export default function TodayScreen() {
  const { session } = useAuth();
  const [signingOut, setSigningOut] = useState(false);
  const { data, isPending, isError, error, refetch, isRefetching } = useQuery({
    queryKey: ['todays-workout'],
    queryFn: getTodaysWorkout,
    // Don't fire during the signed-out cold-start frame before the redirect runs.
    enabled: !!session,
  });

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
        <ScrollView contentContainerStyle={styles.scroll}>
          <View style={styles.body}>
            {isPending ? (
              <View style={styles.centered}>
                <ActivityIndicator />
              </View>
            ) : isError ? (
              <ThemedView type="backgroundElement" style={styles.card}>
                <ThemedText type="subtitle">Couldn’t load your workout</ThemedText>
                <ThemedText type="default" themeColor="textSecondary">
                  {error instanceof Error ? error.message : 'Something went wrong.'}
                </ThemedText>
                <Button title="Try again" variant="ghost" onPress={() => refetch()} loading={isRefetching} />
              </ThemedView>
            ) : data ? (
              <>
                <View style={styles.header}>
                  <ThemedText type="title">{data.dayLabel}</ThemedText>
                  <ThemedText type="default" themeColor="textSecondary">
                    {data.programName} · Day {data.dayNumber} of {data.dayCount}
                  </ThemedText>
                </View>

                <View style={styles.list}>
                  {data.items.map((item) => (
                    <ExerciseRow key={item.exerciseId} item={item} />
                  ))}
                </View>

                <ThemedText type="small" themeColor="textSecondary" style={styles.note}>
                  Starting weights shown. Logging each set comes next.
                </ThemedText>
              </>
            ) : null}
          </View>
        </ScrollView>

        <View style={styles.footer}>
          <Button title="Sign out" variant="ghost" onPress={handleSignOut} loading={signingOut} />
        </View>
      </SafeAreaView>
    </ThemedView>
  );
}

function ExerciseRow({ item }: { item: TodayItem }) {
  return (
    <ThemedView type="backgroundElement" style={styles.row}>
      <ThemedText type="default" style={styles.exerciseName}>
        {item.exerciseName}
      </ThemedText>
      <ThemedText type="smallBold" themeColor="textSecondary">
        {item.sets} × {item.targetReps} @ {item.weight} {item.unit}
      </ThemedText>
    </ThemedView>
  );
}

const CONTENT_WIDTH = 600;

const styles = StyleSheet.create({
  container: { flex: 1 },
  safeArea: { flex: 1 },
  scroll: { flexGrow: 1, justifyContent: 'center' },
  body: {
    paddingHorizontal: Spacing.four,
    paddingVertical: Spacing.four,
    gap: Spacing.four,
    maxWidth: CONTENT_WIDTH,
    width: '100%',
    alignSelf: 'center',
  },
  centered: { paddingVertical: Spacing.six, alignItems: 'center' },
  header: { gap: Spacing.two },
  list: { gap: Spacing.two },
  row: {
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.three,
    gap: Spacing.half,
  },
  exerciseName: { fontWeight: '600' },
  card: { borderRadius: 16, padding: Spacing.four, gap: Spacing.three },
  note: { textAlign: 'center' },
  footer: {
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.three,
    maxWidth: CONTENT_WIDTH,
    width: '100%',
    alignSelf: 'center',
  },
});
