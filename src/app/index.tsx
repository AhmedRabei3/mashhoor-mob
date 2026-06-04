import { DynamicIcon } from "@/components/dynamicIcon/DynamicIcon";
import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { MAIN_CATEGORIES } from "@/lib/categories";
import { borderRadius, colors, spacing } from "@/theme";
import type { ItemType } from "@/types/items";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

/**
 * Entry point — redirects based on authentication status.
 * Shows a centered spinner while the auth state is being resolved.
 */
export default function Index() {
  const { status } = useAuth();
  const { isArabic, toggleLocale } = useAppPreferences();
  const router = useRouter();

  const handleSelectMain = (type: ItemType) => {
    router.replace({
      pathname: "/(tabs)/(home)",
      params: { type },
    } as never);
  };

  if (status === "loading") {
    return (
      <View
        style={{
          flex: 1,
          alignItems: "center",
          justifyContent: "center",
          backgroundColor: colors.background,
        }}
      >
        <ActivityIndicator size="large" color={colors.primary.main} />
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={[styles.headerRow, isArabic && styles.rtlRow]}>
          <View style={[styles.brandWrap, isArabic && styles.rtlRow]}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logoImage}
            />
            <View>
              <Text style={[styles.brandTitle, isArabic && styles.arabicFont]}>
                {isArabic ? "مشهور" : "Mashhoor"}
              </Text>
              <Text
                style={[styles.brandSubtitle, isArabic && styles.arabicFont]}
              >
                {isArabic ? "اختر الفئة الرئيسية" : "Choose main category"}
              </Text>
            </View>
          </View>
          <Pressable style={styles.localeBtn} onPress={toggleLocale}>
            <Ionicons
              name="globe-outline"
              size={16}
              color={colors.neutral.grayDark}
            />
            <Text style={[styles.localeText, isArabic && styles.arabicFont]}>
              {isArabic ? "English" : "العربية"}
            </Text>
          </Pressable>
        </View>

        <View style={styles.grid}>
          {MAIN_CATEGORIES.map((cat) => (
            <Pressable
              key={cat.key}
              onPress={() => handleSelectMain(cat.key)}
              style={({ pressed }) => [styles.card, pressed && styles.pressed]}
            >
              <View style={styles.cardIconWrap}>
                <DynamicIcon
                  iconName={cat.iconName}
                  size={23}
                  color={colors.primary.main}
                />
              </View>
              <Text style={[styles.cardTitle, isArabic && styles.arabicFont]}>
                {isArabic ? cat.label.ar : cat.label.en}
              </Text>
              <Text
                style={[styles.cardSubtitle, isArabic && styles.arabicFont]}
                numberOfLines={2}
              >
                {isArabic ? cat.description.ar : cat.description.en}
              </Text>
            </Pressable>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.huge,
    gap: spacing.lg,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  rtlRow: { flexDirection: "row-reverse" },
  brandWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logoImage: {
    width: 42,
    height: 42,
    resizeMode: "contain",
  },
  brandTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  brandSubtitle: {
    fontSize: 13,
    color: colors.neutral.grayDark,
  },
  localeBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.sm,
    paddingVertical: 6,
  },
  localeText: {
    fontSize: 12,
    color: colors.neutral.grayDark,
    fontWeight: "600",
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  card: {
    width: "48.8%",
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
    gap: 8,
  },
  cardIconWrap: {
    width: 38,
    height: 38,
    borderRadius: borderRadius.full,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.lighter,
  },
  cardTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  cardSubtitle: {
    fontSize: 12,
    lineHeight: 18,
    color: colors.neutral.grayDark,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },
  pressed: { opacity: 0.82 },
});
