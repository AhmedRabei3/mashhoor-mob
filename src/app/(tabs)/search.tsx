import { ListingCard } from "@/components/ListingCard";
import { SkeletonFeed } from "@/components/SkeletonFeed";
import { useAppPreferences } from "@/hooks/useAppRef";
import { useItems } from "@/hooks/useItems";
import { CATEGORY_TABS } from "@/lib/categories";
import { borderRadius, colors, spacing } from "@/theme";
import type { ItemType } from "@/types/items";
import { Ionicons } from "@expo/vector-icons";
import { useCallback, useRef, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ACTIONS = [
  { key: "", label: { ar: "الكل", en: "All" } },
  { key: "sell", label: { ar: "للبيع", en: "For Sale" } },
  { key: "rent", label: { ar: "للإيجار", en: "For Rent" } },
];

export default function SearchScreen() {
  const { isArabic } = useAppPreferences();
  const [query, setQuery] = useState("");
  const [activeType, setActiveType] = useState<ItemType | "ALL">("ALL");
  const [activeAction, setActiveAction] = useState("");
  const [focused, setFocused] = useState(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const { items, loading, loadingMore, fetchItems, loadMore } = useItems({
    q: "",
  });

  const triggerSearch = useCallback(
    (q: string, type: ItemType | "ALL", action: string) => {
      fetchItems({
        q,
        type: type === "ALL" ? null : type,
        action: action || undefined,
      });
    },
    [fetchItems],
  );

  const handleQueryChange = (text: string) => {
    setQuery(text);
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(
      () => triggerSearch(text, activeType, activeAction),
      420,
    );
  };

  const handleTypeChange = (key: ItemType | "ALL") => {
    setActiveType(key);
    triggerSearch(query, key, activeAction);
  };

  const handleActionChange = (key: string) => {
    setActiveAction(key);
    triggerSearch(query, activeType, key);
  };

  const resultCount = items.length;

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* ── Page Title ── */}
      <View style={[styles.pageHeader, isArabic && styles.rtlRow]}>
        <Text style={[styles.pageTitle, isArabic && styles.arabicFont]}>
          {isArabic ? "استكشف" : "Explore"}
        </Text>
      </View>

      {/* ── Search bar ── */}
      <View style={styles.searchWrap}>
        <View style={[styles.searchPill, focused && styles.searchPillFocused]}>
          <Ionicons name="search" size={18} color={colors.primary.main} />
          <TextInput
            style={[styles.searchInput, isArabic && styles.arabicFont]}
            placeholder={
              isArabic
                ? "ابحث عن عقار، سيارة، أثاث…"
                : "Search property, cars, furniture…"
            }
            placeholderTextColor={colors.neutral.gray}
            value={query}
            onChangeText={handleQueryChange}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            textAlign={isArabic ? "right" : "left"}
            returnKeyType="search"
            autoFocus
          />
          {query.length > 0 && (
            <Pressable onPress={() => handleQueryChange("")} hitSlop={8}>
              <Ionicons
                name="close-circle"
                size={18}
                color={colors.neutral.gray}
              />
            </Pressable>
          )}
        </View>
      </View>

      {/* ── Action Filter Chips ── */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={[styles.filterRow, isArabic && styles.rtlRow]}
      >
        {ACTIONS.map((a) => {
          const isAct = activeAction === a.key;
          return (
            <Pressable
              key={a.key}
              onPress={() => handleActionChange(a.key)}
              style={[styles.chip, isAct && styles.chipActive]}
            >
              <Text
                style={[
                  styles.chipText,
                  isAct && styles.chipTextActive,
                  isArabic && styles.arabicFont,
                ]}
              >
                {isArabic ? a.label.ar : a.label.en}
              </Text>
            </Pressable>
          );
        })}
        <View style={styles.chipDivider} />
        {CATEGORY_TABS.filter((t) => t.key !== "ALL").map((tab) => {
          const isTyp = activeType === tab.key;
          return (
            <Pressable
              key={tab.key}
              onPress={() => handleTypeChange(tab.key)}
              style={[styles.chip, isTyp && styles.chipActive]}
            >
              <Ionicons
                name={tab.icon}
                size={14}
                color={isTyp ? colors.surface : colors.neutral.text}
              />
              <Text
                style={[
                  styles.chipText,
                  isTyp && styles.chipTextActive,
                  isArabic && styles.arabicFont,
                ]}
              >
                {isArabic ? tab.label.ar : tab.label.en}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {/* ── Results count ── */}
      {!loading && resultCount > 0 && (
        <View style={[styles.resultsBar, isArabic && styles.rtlRow]}>
          <Text style={[styles.resultsText, isArabic && styles.arabicFont]}>
            {isArabic ? `${resultCount} نتيجة` : `${resultCount} results`}
          </Text>
        </View>
      )}

      {/* ── Results ── */}
      {loading ? (
        <ScrollView contentContainerStyle={styles.feedPad}>
          <SkeletonFeed count={4} />
        </ScrollView>
      ) : (
        <FlatList
          data={items}
          keyExtractor={(i) => i.id}
          renderItem={({ item }) => (
            <ListingCard item={item} isArabic={isArabic} />
          )}
          contentContainerStyle={styles.feedPad}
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
              <Text style={[styles.emptyTitle, isArabic && styles.arabicFont]}>
                {isArabic ? "لا توجد نتائج" : "No results"}
              </Text>
              <Text
                style={[styles.emptySubtitle, isArabic && styles.arabicFont]}
              >
                {isArabic
                  ? "جرّب كلمة بحث مختلفة"
                  : "Try a different search term"}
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },

  pageHeader: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.xs,
  },
  rtlRow: { flexDirection: "row-reverse" },
  pageTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },

  searchWrap: {
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
  },
  searchPill: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: colors.surface,
    borderRadius: 30,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    gap: spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.07,
    shadowRadius: 8,
    elevation: 3,
  },
  searchPillFocused: {
    borderColor: colors.primary.main,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: colors.neutral.text,
    paddingVertical: 0,
  },

  filterRow: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    gap: spacing.sm,
    flexDirection: "row",
  },
  chip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.neutral.light,
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.neutral.text,
    borderColor: colors.neutral.text,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "500",
    color: colors.neutral.grayDark,
  },
  chipTextActive: { color: colors.surface, fontWeight: "600" },
  chipDivider: {
    width: 1,
    backgroundColor: colors.neutral.light,
    marginVertical: 4,
    alignSelf: "stretch",
  },

  resultsBar: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xs,
  },
  resultsText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.neutral.grayDark,
  },

  feedPad: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.huge,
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
