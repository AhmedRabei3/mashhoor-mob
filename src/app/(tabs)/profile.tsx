import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { borderRadius, colors, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type MenuRow = {
  icon: keyof typeof Ionicons.glyphMap;
  label: { ar: string; en: string };
  action: () => void;
  destructive?: boolean;
};

type MenuSection = {
  title: { ar: string; en: string };
  rows: MenuRow[];
};

export default function ProfileScreen() {
  const { user, signOut, status } = useAuth();
  const { isArabic, toggleLocale } = useAppPreferences();
  const router = useRouter();

  // ── Guest wall ──────────────────────────────────────────────────────────
  if (status === "unauthenticated") {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.guestContainer}>
          <View style={styles.guestAvatarPlaceholder}>
            <Ionicons
              name="person-outline"
              size={48}
              color={colors.neutral.gray}
            />
          </View>
          <Text style={[styles.guestTitle, isArabic && styles.arabicFont]}>
            {isArabic ? "أنت لست مسجلاً" : "You're not signed in"}
          </Text>
          <Text style={[styles.guestSubtitle, isArabic && styles.arabicFont]}>
            {isArabic
              ? "سجّل الدخول لإدارة ملفك الشخصي وإعلاناتك"
              : "Sign in to manage your profile and listings"}
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text
              style={[styles.primaryBtnText, isArabic && styles.arabicFont]}
            >
              {isArabic ? "تسجيل الدخول" : "Sign In"}
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.outlineBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text
              style={[styles.outlineBtnText, isArabic && styles.arabicFont]}
            >
              {isArabic ? "إنشاء حساب جديد" : "Create Account"}
            </Text>
          </Pressable>
          <Pressable onPress={toggleLocale} style={styles.langToggle}>
            <Ionicons
              name="globe-outline"
              size={16}
              color={colors.neutral.grayDark}
            />
            <Text
              style={[styles.langToggleText, isArabic && styles.arabicFont]}
            >
              {isArabic ? "English" : "العربية"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // ── Auth state ───────────────────────────────────────────────────────────
  const confirmSignOut = () => {
    Alert.alert(
      isArabic ? "تسجيل الخروج" : "Sign Out",
      isArabic ? "هل تريد تسجيل الخروج؟" : "Are you sure you want to sign out?",
      [
        { text: isArabic ? "إلغاء" : "Cancel", style: "cancel" },
        {
          text: isArabic ? "خروج" : "Sign Out",
          style: "destructive",
          onPress: signOut,
        },
      ],
    );
  };

  const SECTIONS: MenuSection[] = [
    {
      title: { ar: "الحساب", en: "Account" },
      rows: [
        {
          icon: "person-outline",
          label: { ar: "تعديل الملف الشخصي", en: "Edit Profile" },
          action: () => router.push("/profile/edit"),
        },
        {
          icon: "list-outline",
          label: { ar: "إعلاناتي", en: "My Listings" },
          action: () => router.push("/profile/listings"),
        },
        {
          icon: "heart-outline",
          label: { ar: "المفضلة", en: "Favourites" },
          action: () => router.push("/profile/favourites"),
        },
        {
          icon: "wallet-outline",
          label: { ar: "المحفظة", en: "Wallet" },
          action: () => router.push("/profile/wallet"),
        },
      ],
    },
    {
      title: { ar: "الإعدادات", en: "Settings" },
      rows: [
        {
          icon: "globe-outline",
          label: { ar: "English", en: "العربية" },
          action: toggleLocale,
        },
      ],
    },
  ];

  const avatarUri = user?.image ?? null;
  const displayName = user?.name ?? (isArabic ? "مستخدم" : "User");
  const balance = user?.balance?.toLocaleString() ?? "0";

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scroll}
      >
        {/* ── Header ── */}
        <View style={styles.pageHeader}>
          <Text style={[styles.pageTitle, isArabic && styles.arabicFont]}>
            {isArabic ? "حسابي" : "Profile"}
          </Text>
        </View>

        {/* ── Avatar Card ── */}
        <View style={styles.avatarCard}>
          <View style={[styles.avatarRow, isArabic && styles.rtlRow]}>
            {avatarUri ? (
              <Image
                source={{ uri: avatarUri }}
                style={styles.avatar}
                contentFit="cover"
              />
            ) : (
              <View style={styles.avatarFallback}>
                <Text style={styles.avatarInitial}>
                  {displayName.charAt(0).toUpperCase()}
                </Text>
              </View>
            )}
            <View style={[styles.avatarInfo, isArabic && styles.avatarInfoRtl]}>
              <Text
                style={[styles.displayName, isArabic && styles.arabicFont]}
                numberOfLines={1}
              >
                {displayName}
              </Text>
              <Text
                style={[styles.emailText, isArabic && styles.arabicFont]}
                numberOfLines={1}
              >
                {user?.email ?? ""}
              </Text>
              {user?.isActive && (
                <View style={styles.activePill}>
                  <Ionicons
                    name="checkmark-circle"
                    size={13}
                    color={colors.success}
                  />
                  <Text
                    style={[
                      styles.activePillText,
                      isArabic && styles.arabicFont,
                    ]}
                  >
                    {isArabic ? "مشترك" : "Active"}
                  </Text>
                </View>
              )}
            </View>
            <Pressable
              onPress={() => router.push("/profile/edit")}
              style={styles.editIconBtn}
              hitSlop={8}
            >
              <Ionicons
                name="chevron-forward"
                size={20}
                color={colors.neutral.gray}
              />
            </Pressable>
          </View>
        </View>

        {/* ── Stats ── */}
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{balance}</Text>
            <Text style={[styles.statLabel, isArabic && styles.arabicFont]}>
              {isArabic ? "الرصيد (ل.س)" : "Balance (SYP)"}
            </Text>
          </View>
          {user?.isIdentityVerified && (
            <View style={styles.statBox}>
              <Ionicons
                name="shield-checkmark"
                size={24}
                color={colors.success}
              />
              <Text style={[styles.statLabel, isArabic && styles.arabicFont]}>
                {isArabic ? "موثق" : "Verified"}
              </Text>
            </View>
          )}
          {user?.isOwner && (
            <View style={styles.statBox}>
              <Ionicons
                name="storefront-outline"
                size={24}
                color={colors.primary.main}
              />
              <Text style={[styles.statLabel, isArabic && styles.arabicFont]}>
                {isArabic ? "مالك" : "Owner"}
              </Text>
            </View>
          )}
        </View>

        {/* ── Sections ── */}
        {SECTIONS.map((section) => (
          <View key={section.title.en} style={styles.section}>
            <Text style={[styles.sectionTitle, isArabic && styles.arabicFont]}>
              {isArabic ? section.title.ar : section.title.en}
            </Text>
            <View style={styles.sectionCard}>
              {section.rows.map((row, i) => (
                <Pressable
                  key={i}
                  onPress={row.action}
                  style={({ pressed }) => [
                    styles.menuRow,
                    pressed && styles.menuRowPressed,
                    i < section.rows.length - 1 && styles.menuRowBorder,
                    isArabic && styles.rtlRow,
                  ]}
                >
                  <View style={styles.menuIconWrap}>
                    <Ionicons
                      name={row.icon}
                      size={20}
                      color={colors.neutral.text}
                    />
                  </View>
                  <Text
                    style={[
                      styles.menuLabel,
                      row.destructive && styles.menuLabelDestructive,
                      isArabic && styles.arabicFont,
                    ]}
                  >
                    {isArabic ? row.label.ar : row.label.en}
                  </Text>
                  <Ionicons
                    name={isArabic ? "chevron-back" : "chevron-forward"}
                    size={18}
                    color={colors.neutral.gray}
                  />
                </Pressable>
              ))}
            </View>
          </View>
        ))}

        {/* ── Sign Out ── */}
        <Pressable
          onPress={confirmSignOut}
          style={({ pressed }) => [
            styles.signOutBtn,
            pressed && styles.pressed,
          ]}
        >
          <Ionicons name="log-out-outline" size={20} color={colors.error} />
          <Text style={[styles.signOutText, isArabic && styles.arabicFont]}>
            {isArabic ? "تسجيل الخروج" : "Sign Out"}
          </Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  scroll: { paddingBottom: spacing.huge },

  pageHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  pageTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },

  // Avatar card
  avatarCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    marginBottom: spacing.md,
    borderRadius: borderRadius.xl,
    padding: spacing.lg,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.06,
    shadowRadius: 6,
    elevation: 2,
  },
  avatarRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
  },
  rtlRow: { flexDirection: "row-reverse" },
  avatar: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
  },
  avatarFallback: {
    width: 64,
    height: 64,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.text,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarInitial: { fontSize: 26, color: colors.surface, fontWeight: "700" },
  avatarInfo: { flex: 1, gap: 3 },
  avatarInfoRtl: { alignItems: "flex-end" },
  displayName: {
    fontSize: 17,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  emailText: {
    fontSize: 13,
    color: colors.neutral.grayDark,
  },
  activePill: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    marginTop: 2,
  },
  activePillText: {
    fontSize: 12,
    color: colors.success,
    fontWeight: "600",
  },
  editIconBtn: { padding: spacing.xs },

  // Stats
  statsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    marginBottom: spacing.md,
  },
  statBox: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    alignItems: "center",
    gap: spacing.xs,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  statValue: { fontSize: 18, fontWeight: "700", color: colors.neutral.text },
  statLabel: {
    fontSize: 11,
    color: colors.neutral.grayDark,
    textAlign: "center",
  },

  // Sections
  section: { marginBottom: spacing.sm },
  sectionTitle: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.neutral.grayDark,
    textTransform: "uppercase",
    letterSpacing: 0.5,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    paddingTop: spacing.sm,
  },
  sectionCard: {
    backgroundColor: colors.surface,
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.xl,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 1,
  },
  menuRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.md,
    backgroundColor: colors.surface,
  },
  menuRowBorder: {
    borderBottomWidth: 1,
    borderBottomColor: colors.neutral.lightest,
  },
  menuRowPressed: { backgroundColor: colors.neutral.lightest },
  menuIconWrap: {
    width: 32,
    height: 32,
    borderRadius: borderRadius.sm,
    backgroundColor: colors.neutral.lightest,
    alignItems: "center",
    justifyContent: "center",
  },
  menuLabel: {
    flex: 1,
    fontSize: 15,
    color: colors.neutral.text,
    fontWeight: "500",
  },
  menuLabelDestructive: { color: colors.error },

  // Sign out
  signOutBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.sm,
    marginHorizontal: spacing.lg,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: borderRadius.xl,
    borderWidth: 1.5,
    borderColor: colors.neutral.light,
    backgroundColor: colors.surface,
  },
  signOutText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.error,
  },
  pressed: { opacity: 0.78 },

  // Guest wall
  guestContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  guestAvatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.lighter,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.neutral.text,
    textAlign: "center",
  },
  guestSubtitle: {
    fontSize: 14,
    color: colors.neutral.grayDark,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  primaryBtn: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
    width: "100%",
  },
  primaryBtnText: { color: colors.surface, fontWeight: "700", fontSize: 16 },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: colors.neutral.light,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
    width: "100%",
  },
  outlineBtnText: {
    color: colors.neutral.text,
    fontWeight: "600",
    fontSize: 15,
  },
  langToggle: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.sm,
    paddingVertical: spacing.sm,
  },
  langToggleText: { color: colors.neutral.grayDark, fontSize: 14 },
  rtlText: { textAlign: "right" },
});
