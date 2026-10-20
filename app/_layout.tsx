import {
  DarkTheme,
  DefaultTheme,
  ThemeProvider,
} from "expo-router/react-navigation";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import "react-native-reanimated";

import { AppThemeProvider, useAppTheme } from "@/contexts/AppTheme";

function AppNavigation() {
  const { modoEscuro } = useAppTheme();

  return (
    <ThemeProvider value={modoEscuro ? DarkTheme : DefaultTheme}>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="TelaLogin" />
        <Stack.Screen name="TelaCadastro" />
        <Stack.Screen name="(tabs)" />
      </Stack>
      <StatusBar style={modoEscuro ? "light" : "dark"} />
    </ThemeProvider>
  );
}

export default function RootLayout() {
  return <AppThemeProvider><AppNavigation /></AppThemeProvider>;
}
