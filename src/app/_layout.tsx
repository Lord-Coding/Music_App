import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { AnimatedSplashOverlay } from '@/components/animated-icon';
import { ThemeProvider } from '@/contexts/theme-context';
import { LibraryDataProvider } from '@/contexts/library-data-context';
import { useTheme } from '@/hooks/use-theme';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { Stack } from 'expo-router';

SplashScreen.preventAutoHideAsync();

export default function App() {
  return (
    <ThemeProvider>
      <LibraryDataProvider>
        <AnimatedSplashOverlay />
        <StatusBar />
        <RootNavigation />
      </LibraryDataProvider>
    </ThemeProvider>
  );
}

const RootNavigation = () => {
  const theme = useTheme()

  return (
    <SafeAreaProvider>
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: {
            backgroundColor: theme.background
          }
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        <Stack.Screen
          name="now-playing"
          options={{ presentation: 'modal', animation: 'slide_from_bottom' }}
        />
        <Stack.Screen
          name="queue"
          options={{
            presentation: 'formSheet',
            animation: 'slide_from_bottom',
            sheetAllowedDetents: [0.85],
            sheetInitialDetentIndex: 0,
            sheetGrabberVisible: true,
            sheetCornerRadius: 24,
            contentStyle: { backgroundColor: 'transparent' },
          }}
        />
      </Stack>
    </SafeAreaProvider>
  )
}