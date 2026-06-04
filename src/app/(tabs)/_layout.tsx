import { AppTabBar } from "@/components/AppTabBar";
import { useAppPreferences } from "@/hooks/useAppRef";
import { Tabs, usePathname, useRouter } from "expo-router";

export default function TabsLayout() {
  const { isArabic } = useAppPreferences();
  const router = useRouter();
  const pathname = usePathname();

  // Derive active tab key from the current pathname.
  const activeRoute = (() => {
    if (pathname.startsWith("/messages")) return "messages";
    if (pathname.startsWith("/map")) return "map";
    if (pathname.startsWith("/search")) return "search";
    if (pathname.startsWith("/profile")) return "profile";
    return "(home)";
  })();

  return (
    <Tabs
      screenOptions={{ headerShown: false }}
      tabBar={(props) => (
        <AppTabBar
          activeRoute={activeRoute}
          isArabic={isArabic}
          onTabPress={(key) => {
            if (key === "(home)") router.push("/(tabs)/(home)");
            else if (key === "map") router.push("/(tabs)/map");
            else if (key === "search") router.push("/");
            else if (key === "messages") router.push("/(tabs)/messages");
            else if (key === "profile") router.push("/(tabs)/profile");
          }}
        />
      )}
    >
      <Tabs.Screen name="(home)" options={{ title: "Home" }} />
      <Tabs.Screen name="map" options={{ title: "Map" }} />
      <Tabs.Screen name="search" options={{ title: "Search" }} />
      <Tabs.Screen name="messages" options={{ title: "Messages" }} />
      <Tabs.Screen name="profile" options={{ title: "Profile" }} />
    </Tabs>
  );
}
