import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import {
  useFonts as useNotoSerif,
  NotoSerif_400Regular,
  NotoSerif_600SemiBold,
  NotoSerif_700Bold,
} from '@expo-google-fonts/noto-serif';
import {
  useFonts as useBeVietnamPro,
  BeVietnamPro_400Regular,
  BeVietnamPro_500Medium,
  BeVietnamPro_600SemiBold,
  BeVietnamPro_700Bold,
} from '@expo-google-fonts/be-vietnam-pro';
import { initAndSeedDatabase } from './src/db';
import { AppNavigator } from './src/navigation/AppNavigator';
import { COLORS } from './src/theme/tokens';

export default function App() {
  const [serifLoaded] = useNotoSerif({
    NotoSerif_400Regular,
    NotoSerif_600SemiBold,
    NotoSerif_700Bold,
  });

  const [sansLoaded] = useBeVietnamPro({
    BeVietnamPro_400Regular,
    BeVietnamPro_500Medium,
    BeVietnamPro_600SemiBold,
    BeVietnamPro_700Bold,
  });

  const [dbSummary, setDbSummary] = useState<{
    exhibitCount: number;
    tourCount: number;
  } | null>(null);

  useEffect(() => {
    initAndSeedDatabase()
      .then((summary) => {
        console.log(
          `[SQLite] Seeded offline DB: ${summary.exhibitCount} exhibits, ${summary.tourCount} tours`
        );
        setDbSummary(summary);
      })
      .catch((err) => {
        console.warn('[SQLite] Init warning:', err);
      });
  }, []);

  const isReady = serifLoaded && sansLoaded;

  return (
    <SafeAreaProvider>
      <StatusBar style="light" />
      {!isReady ? (
        <View style={styles.splash}>
          <ActivityIndicator size="large" color={COLORS.goldPrimary} />
        </View>
      ) : (
        <AppNavigator dbSummary={dbSummary} />
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: COLORS.bgPrimary,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
