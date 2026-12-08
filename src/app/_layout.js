import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { couleurs } from "../theme";

export default function Layout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: couleurs.fond },
          headerTransparent: true,
          headerTintColor: couleurs.texte,
          headerBackButtonDisplayMode: "minimal",
        }}
      >
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
      </Stack>
    </>
  );
}
