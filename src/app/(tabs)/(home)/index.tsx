import { ListingCard } from "@/components/ListingCard";
import { SkeletonFeed } from "@/components/SkeletonFeed";
import { DynamicIcon } from "@/components/dynamicIcon/DynamicIcon";
import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { useCategories } from "@/hooks/useCategories";
import { useItems } from "@/hooks/useItems";
import { MAIN_CATEGORIES } from "@/lib/categories";
import { colors, spacing } from "@/theme";
import type { ItemType } from "@/types/items";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { useCallback, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Image,
    Pressable,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function HomeScreen() {
  const { user } = useAuth();
  const { isArabic } = useAppPreferences();
  const params = useLocalSearchParams<{ type?: string }>();
  const initialMainType =
    params.type &&
    [
      "PROPERTY",
      "NEW_CAR",
      "USED_CAR",
      "HOME_FURNITURE",
      "MEDICAL_DEVICE",
      "OTHER",
    ].includes(params.type)
      ? (params.type as ItemType)
      : "ALL";
  const [activeMainType, setActiveMainType] = useState<ItemType | "ALL">(
    initialMainType,
  );
  const [activeSubCategory, setActiveSubCategory] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const searchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { items, loading, loadingMore, hasMore, fetchItems, loadMore } =
    useItems({});
  const { categories: subCategories } = useCategories(activeMainType, isArabic);

  const handleSubCategoryChange = useCallback(
    (catName: string) => {
      setActiveSubCategory(catName);
      fetchItems({
        type: activeMainType === "ALL" ? null : activeMainType,
        catName,
        q: searchQuery,
      });
    },
    [activeMainType, fetchItems, searchQuery],
  );

  const handleSearchChange = useCallback(
    (text: string) => {
      setSearchQuery(text);
      if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
      searchTimerRef.current = setTimeout(() => {
        fetchItems({
          q: text,
          type: activeMainType === "ALL" ? null : activeMainType,
          catName: activeSubCategory,
        });
      }, 420);
    },
    [fetchItems, activeMainType, activeSubCategory],
  );

  const firstName = user?.name?.split(" ")[0] ?? "";
  const selectedMainLabel = MAIN_CATEGORIES.find(
    (c) => c.key === activeMainType,
  );

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.screen}>
        {/* ── Top Bar ── */}
        <View style={[styles.topBar, isArabic && styles.rtlRow]}>
          <View style={[styles.logoWrap, isArabic && styles.rtlRow]}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logoImage}
            />
            <Text style={[styles.logoLabel, isArabic && styles.arabicFont]}>
              {isArabic ? "مشهور" : "Mashhoor"}
            </Text>
          </View>
          <View style={[styles.topActions, isArabic && styles.rtlRow]}>
            <Pressable style={styles.iconBtn} hitSlop={8}>
              <Ionicons
                name="notifications-outline"
                size={22}
                color={colors.neutral.text}
              />
            </Pressable>
            <View style={styles.avatarSmall}>
              {firstName ? (
                <Text style={styles.avatarSmallText}>
                  {firstName.charAt(0).toUpperCase()}
                </Text>
              ) : (
                <Ionicons
                  name="person"
                  size={16}
                  color={colors.neutral.grayDark}
                />
              )}
            </View>
          </View>
        </View>

        {/* ── Pill Search Bar (Airbnb style) ── */}
        <View style={styles.searchWrap}>
          <View
            style={[
              styles.searchPill,
              searchFocused && styles.searchPillFocused,
            ]}
          >
            <Ionicons name="search" size={18} color={colors.primary.main} />
            <TextInput
              style={[styles.searchInput, isArabic && styles.arabicFont]}
              placeholder={isArabic ? "ابحث عن أي شيء…" : "Search anything…"}
              placeholderTextColor={colors.neutral.gray}
              value={searchQuery}
              onChangeText={handleSearchChange}
              onFocus={() => setSearchFocused(true)}
              onBlur={() => setSearchFocused(false)}
              textAlign={isArabic ? "right" : "left"}
              returnKeyType="search"
              clearButtonMode="while-editing"
            />
            {searchQuery.length > 0 && (
              <Pressable onPress={() => handleSearchChange("")} hitSlop={8}>
                <Ionicons
                  name="close-circle"
                  size={18}
                  color={colors.neutral.gray}
                />
              </Pressable>
            )}
          </View>
        </View>

        {/* ── Subcategory Tabs (CategorySlider style) ── */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={[
            styles.categoryList,
            isArabic && styles.rtlCategoryList,
          ]}
          style={styles.categoryScroll}
        >
          {[
            {
              id: "all",
              name: isArabic ? "الكل" : "All",
              icon: "IoAppsOutline",
              value: "All",
            },
            ...subCategories.map((cat) => ({
              id: cat.id,
              name: cat.name,
              icon: cat.icon ?? "IoGridOutline",
              value: cat.name,
            })),
          ].map((tab) => {
            const isActive = activeSubCategory === tab.value;
            return (
              <Pressable
                key={tab.id}
                onPress={() => handleSubCategoryChange(tab.value)}
                style={styles.categoryItem}
              >
                <DynamicIcon
                  iconName={tab.icon}
                  size={20}
                  color={
                    isActive ? colors.neutral.text : colors.neutral.grayDark
                  }
                />
                <Text
                  style={[
                    styles.categoryLabel,
                    isActive && styles.categoryLabelActive,
                    isArabic && styles.arabicFont,
                  ]}
                >
                  {tab.name}
                </Text>
                {isActive && <View style={styles.categoryUnderline} />}
              </Pressable>
            );
          })}
        </ScrollView>

        {/* ── Feed ── */}
        {loading ? (
          <ScrollView contentContainerStyle={styles.feedPadding}>
            <SkeletonFeed count={4} />
          </ScrollView>
        ) : (
          <FlatList
            data={items}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <ListingCard item={item} isArabic={isArabic} />
            )}
            contentContainerStyle={styles.feedPadding}
            showsVerticalScrollIndicator={false}
            onEndReached={loadMore}
            onEndReachedThreshold={0.4}
            ListEmptyComponent={
              <View style={styles.emptyWrap}>
                <Ionicons
                  name="search-outline"
                  size={52}
                  color={colors.neutral.light}
                />
                <Text
                  style={[styles.emptyTitle, isArabic && styles.arabicFont]}
                >
                  {isArabic ? "لا توجد إعلانات" : "No listings found"}
                </Text>
                <Text
                  style={[styles.emptySubtitle, isArabic && styles.arabicFont]}
                >
                  {isArabic
                    ? "جرّب تغيير الفئة أو كلمة البحث"
                    : "Try a different category or search term"}
                </Text>
              </View>
            }
            ListFooterComponent={
              loadingMore ? (
                <ActivityIndicator
                  style={{ marginVertical: spacing.lg }}
                  color={colors.primary.main}
                />
              ) : null
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1, position: "relative" },

  // Top bar
  topBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  rtlRow: { flexDirection: "row-reverse" },
  logoWrap: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  logoImage: {
    width: 34,
    height: 34,
    resizeMode: "contain",
  },
  logoLabel: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.primary.main,
  },
  topActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
  },
  avatarSmall: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: colors.neutral.text,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 2,
    borderColor: colors.neutral.lighter,
  },
  avatarSmallText: {
    fontSize: 15,
    color: colors.surface,
    fontWeight: "700",
  },

  // Search pill
  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.xs,
  },
  mainTypeBar: {
    paddingHorizontal: spacing.lg,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingTop: spacing.xs,
    paddingBottom: spacing.xs,
  },
  searchPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    gap: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  searchPillFocused: {
    borderColor: colors.primary.main,
    shadowOpacity: 0.14,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.neutral.text,
    paddingVertical: 0,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },
  rtlText: { textAlign: "right" },

  // Category tabs — Airbnb underline style
  categoryScroll: { flexGrow: 0 },
  categoryList: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    gap: spacing.xxl,
    flexDirection: "row",
  },
  rtlCategoryList: { flexDirection: "row-reverse" },
  categoryItem: {
    alignItems: "center",
    gap: spacing.xs,
    paddingBottom: spacing.sm,
    position: "relative",
    minWidth: 56,
  },
  categoryLabel: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.neutral.gray,
  },
  categoryLabelActive: {
    color: colors.neutral.text,
    fontWeight: "700",
  },
  categoryUnderline: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    height: 2,
    backgroundColor: colors.neutral.text,
    borderRadius: 1,
  },

  // Feed
  feedPadding: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.huge * 2,
  },
  emptyWrap: {
    alignItems: "center",
    paddingTop: spacing.huge * 2,
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.neutral.grayDark,
    textAlign: "center",
  },
});
