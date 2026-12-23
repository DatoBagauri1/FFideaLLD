import '../global.css';

import { Overpass_400Regular } from '@expo-google-fonts/overpass/400Regular';
import { Overpass_600SemiBold } from '@expo-google-fonts/overpass/600SemiBold';
import { Overpass_700Bold } from '@expo-google-fonts/overpass/700Bold';
import { useFonts } from 'expo-font';
import { DefaultTheme, Stack, ThemeProvider, type NativeStackNavigationOptions } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { useSimulationEngine } from '@/lib/hooks';
import { colors } from '@/theme';

SplashScreen.preventAutoHideAsync().catch(() => {});

const NAV_THEME = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, background: colors.ground, card: colors.surface, border: colors.line, primary: colors.ink, text: colors.ink },
};

/** Native form sheet on phones. On web SheetFrame.web draws the panel over a transparent route. */
const SHEET = Platform.select<NativeStackNavigationOptions>({
  web: { presentation: 'transparentModal', animation: 'fade', contentStyle: { backgroundColor: 'transparent' } },
  default: { presentation: 'formSheet', sheetAllowedDetents: [0.6, 1], sheetGrabberVisible: true, contentStyle: { backgroundColor: colors.ground } },
});

export default function RootLayout() {
  const [loaded, error] = useFonts({ Overpass_400Regular, Overpass_600SemiBold, Overpass_700Bold });

  useSimulationEngine();

  useEffect(() => {
    if (loaded || error) SplashScreen.hideAsync().catch(() => {});
  }, [loaded, error]);

  if (!loaded && !error) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1, backgroundColor: colors.ground }}>
      <SafeAreaProvider>
        <ThemeProvider value={NAV_THEME}>
          <StatusBar style="dark" />
          <Stack screenOptions={{ headerShown: false, animation: 'fade', contentStyle: { backgroundColor: colors.ground } }}>
            <Stack.Screen name="demo" options={SHEET} />
            <Stack.Screen name="bay/[id]" options={SHEET} />
            <Stack.Screen name="history/[vehicleId]" options={SHEET} />
          </Stack>
        </ThemeProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
