import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { BlogProvider } from './src/context/BlogContext';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { AppNavigator } from './src/navigation/AppNavigator';
import {
  ensureAndroidChannel,
  registerBackgroundPostCheck,
  requestNotificationPermission,
} from './src/services/notifications';
import { loadNotificationSettings } from './src/utils/storage';

function RootApp() {
  const { isDark } = useTheme();

  useEffect(() => {
    (async () => {
      await ensureAndroidChannel();
      const settings = await loadNotificationSettings();
      if (settings.enabled) {
        const granted = await requestNotificationPermission();
        if (granted) {
          await registerBackgroundPostCheck();
        }
      }
    })();
  }, []);

  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <AppNavigator />
    </>
  );
}

export default function App() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <BlogProvider>
          <RootApp />
        </BlogProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
