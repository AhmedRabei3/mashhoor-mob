import { useAuth } from "@/hooks/useAuth";
import { colors } from "@/theme";
import { Redirect, Stack } from "expo-router";

/**
 * Auth layout — if the user is already authenticated, push them to the tabs.
 */
export default function AuthLayout() {
  const { status } = useAuth();

  if (status === "authenticated") {
    return <Redirect href="/(tabs)" />;
  }

  return (
    <Stack
      screenOptions={{
        headerShown: false,
        contentStyle: { backgroundColor: colors.background },
        animation: "slide_from_bottom",
      }}
    />
  );
}
