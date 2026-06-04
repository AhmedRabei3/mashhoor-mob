import { colors, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export type TabRoute = {
  key: string;
  label: { ar: string; en: string };
  icon: keyof typeof Ionicons.glyphMap;
  activeIcon: keyof typeof Ionicons.glyphMap;
};

export const TAB_ROUTES: TabRoute[] = [
  {
    key: "(home)",
    label: { ar: "الرئيسية", en: "Home" },
    icon: "home-outline",
    activeIcon: "home",
  },
  {
    key: "map",
    label: { ar: "الخريطة", en: "Map" },
    icon: "map-outline",
    activeIcon: "map",
  },
  {
    key: "search",
    label: { ar: "الفئات", en: "Categories" },
    icon: "grid-outline",
    activeIcon: "grid",
  },
  {
    key: "messages",
    label: { ar: "الرسائل", en: "Inbox" },
    icon: "chatbubble-outline",
    activeIcon: "chatbubble",
  },
  {
    key: "profile",
    label: { ar: "حسابي", en: "Profile" },
    icon: "person-outline",
    activeIcon: "person",
  },
];

type Props = {
  activeRoute: string;
  isArabic: boolean;
  onTabPress: (key: string) => void;
  unreadMessages?: number;
};

export function AppTabBar({
  activeRoute,
  isArabic,
  onTabPress,
  unreadMessages = 0,
}: Props) {
  const insets = useSafeAreaInsets();

  return (
    <View
      style={[
        styles.container,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
    >
      {TAB_ROUTES.map((tab) => {
        const isActive = activeRoute === tab.key;
        const label = isArabic ? tab.label.ar : tab.label.en;
        const hasNotif = tab.key === "messages" && unreadMessages > 0;

        return (
          <Pressable
            key={tab.key}
            onPress={() => onTabPress(tab.key)}
            style={styles.tab}
            hitSlop={6}
          >
            <View style={styles.iconWrap}>
              <Ionicons
                name={isActive ? tab.activeIcon : tab.icon}
                size={24}
                color={isActive ? colors.primary.main : colors.neutral.gray}
              />
              {hasNotif && (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>
                    {unreadMessages > 99 ? "99+" : unreadMessages}
                  </Text>
                </View>
              )}
            </View>
            <Text
              style={[
                styles.label,
                isActive && styles.labelActive,
                isArabic && styles.arabicLabel,
              ]}
            >
              {label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.neutral.lighter,
    paddingTop: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: -3 },
    shadowOpacity: 0.07,
    shadowRadius: 10,
    elevation: 14,
  },
  tab: {
    flex: 1,
    alignItems: "center",
    paddingVertical: spacing.xs,
    gap: 3,
  },
  iconWrap: {
    position: "relative",
    width: 28,
    height: 28,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -3,
    right: -8,
    backgroundColor: colors.primary.main,
    borderRadius: 9999,
    minWidth: 16,
    height: 16,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 3,
    borderWidth: 1.5,
    borderColor: colors.surface,
  },
  badgeText: {
    color: colors.surface,
    fontSize: 9,
    fontWeight: "700",
  },
  label: {
    fontSize: 10,
    color: colors.neutral.gray,
    fontWeight: "500",
  },
  labelActive: {
    color: colors.primary.main,
    fontWeight: "700",
  },
  arabicLabel: {
    fontFamily: "NotoKufiArabic",
  },
});
