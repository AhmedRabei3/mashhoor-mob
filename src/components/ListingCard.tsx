import { borderRadius, colors, spacing } from "@/theme";
import type { ListingItem } from "@/types/items";
import { Ionicons } from "@expo/vector-icons";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

const TYPE_LABELS: Record<string, { ar: string; en: string }> = {
  PROPERTY: { ar: "عقار", en: "Property" },
  NEW_CAR: { ar: "سيارة جديدة", en: "New Car" },
  USED_CAR: { ar: "سيارة مستعملة", en: "Used Car" },
  HOME_FURNITURE: { ar: "أثاث منزلي", en: "Furniture" },
  MEDICAL_DEVICE: { ar: "جهاز طبي", en: "Medical" },
  OTHER: { ar: "أخرى", en: "Other" },
};

const ACTION_LABELS: Record<string, { ar: string; en: string }> = {
  sell: { ar: "للبيع", en: "For Sale" },
  rent: { ar: "للإيجار", en: "For Rent" },
};

interface ListingCardProps {
  item: ListingItem;
  isArabic?: boolean;
}

export const ListingCard = ({ item, isArabic = true }: ListingCardProps) => {
  const router = useRouter();
  const [favourite, setFavourite] = useState(false);
  const imageUrl = item.images?.[0]?.url;
  const imageCount = item.images?.length ?? 0;
  const displayTitle = item.title ?? item.name ?? "—";
  const typeLabel = item.type
    ? ((isArabic ? TYPE_LABELS[item.type]?.ar : TYPE_LABELS[item.type]?.en) ??
      item.type)
    : "";
  const actionLabel = item.sellOrRent
    ? isArabic
      ? ACTION_LABELS[item.sellOrRent]?.ar
      : ACTION_LABELS[item.sellOrRent]?.en
    : null;
  const city = item.location?.city;

  const priceText =
    item.price != null
      ? `${item.price.toLocaleString()} ل.س`
      : isArabic
        ? "السعر عند التواصل"
        : "Price on request";

  return (
    <Pressable
      onPress={() => router.push(`/items/${item.id}`)}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      {/* ── Image ── */}
      <View style={styles.imageWrap}>
        {imageUrl ? (
          <Image
            source={{ uri: imageUrl }}
            style={styles.image}
            contentFit="cover"
            transition={300}
          />
        ) : (
          <View style={styles.imageFallback}>
            <Ionicons
              name="image-outline"
              size={40}
              color={colors.neutral.gray}
            />
          </View>
        )}

        {/* Favourite heart — top right */}
        <Pressable
          onPress={(e) => {
            e.stopPropagation();
            setFavourite((v) => !v);
          }}
          style={styles.heartBtn}
          hitSlop={8}
        >
          <Ionicons
            name={favourite ? "heart" : "heart-outline"}
            size={22}
            color={favourite ? colors.primary.main : colors.surface}
          />
        </Pressable>

        {/* Image counter — bottom right */}
        {imageCount > 1 && (
          <View style={styles.imageCounter}>
            <Text style={styles.imageCounterText}>1 / {imageCount}</Text>
          </View>
        )}

        {/* Action badge (للبيع / للإيجار) */}
        {actionLabel && (
          <View style={styles.actionBadge}>
            <Text style={styles.actionBadgeText}>{actionLabel}</Text>
          </View>
        )}
      </View>

      {/* ── Body ── */}
      <View style={[styles.body, isArabic && styles.rtlBody]}>
        {/* Title row: title + type label */}
        <View style={[styles.titleRow, isArabic && styles.rtlRow]}>
          <Text
            style={[
              styles.title,
              isArabic && styles.rtlText,
              isArabic && styles.arabicFont,
            ]}
            numberOfLines={1}
          >
            {displayTitle}
          </Text>
          {typeLabel ? (
            <Text style={[styles.typeLabel, isArabic && styles.arabicFont]}>
              {typeLabel}
            </Text>
          ) : null}
        </View>

        {/* Location */}
        {city && (
          <View style={[styles.locationRow, isArabic && styles.rtlRow]}>
            <Ionicons
              name="location-outline"
              size={13}
              color={colors.neutral.grayDark}
            />
            <Text style={[styles.locationText, isArabic && styles.arabicFont]}>
              {city}
            </Text>
          </View>
        )}

        {/* Price */}
        <Text
          style={[
            styles.price,
            isArabic && styles.rtlText,
            isArabic && styles.arabicFont,
          ]}
        >
          {priceText}
        </Text>
      </View>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  // Card shell — no border, just shadow (Airbnb style)
  card: {
    backgroundColor: colors.surface,
    borderRadius: borderRadius.xl,
    marginBottom: spacing.xl,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 10,
    elevation: 3,
  },
  pressed: { opacity: 0.93, transform: [{ scale: 0.99 }] },

  // Image
  imageWrap: {
    height: 230,
    backgroundColor: colors.neutral.lighter,
    position: "relative",
  },
  image: { width: "100%", height: "100%" },
  imageFallback: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.lighter,
  },

  // ❤️ Heart button
  heartBtn: {
    position: "absolute",
    top: spacing.sm,
    right: spacing.sm,
    width: 36,
    height: 36,
    borderRadius: borderRadius.full,
    backgroundColor: "rgba(0,0,0,0.25)",
    alignItems: "center",
    justifyContent: "center",
  },

  // Image counter "1 / 3"
  imageCounter: {
    position: "absolute",
    bottom: spacing.sm,
    right: spacing.sm,
    backgroundColor: "rgba(0,0,0,0.55)",
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  imageCounterText: { color: colors.surface, fontSize: 11, fontWeight: "600" },

  // للبيع / للإيجار badge
  actionBadge: {
    position: "absolute",
    top: spacing.sm,
    left: spacing.sm,
    backgroundColor: colors.surface,
    borderRadius: borderRadius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 3,
  },
  actionBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.neutral.text,
  },

  // Body
  body: {
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
    gap: spacing.xs,
  },
  rtlBody: { alignItems: "flex-end" },

  titleRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.sm,
  },
  rtlRow: { flexDirection: "row-reverse" },
  title: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.neutral.text,
    flex: 1,
  },
  rtlText: { textAlign: "right" },
  arabicFont: { fontFamily: "NotoKufiArabic" },
  typeLabel: {
    fontSize: 11,
    color: colors.neutral.grayDark,
    backgroundColor: colors.neutral.lightest,
    borderRadius: borderRadius.xs,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },

  // Location
  locationRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
  },
  locationText: {
    fontSize: 13,
    color: colors.neutral.grayDark,
  },

  // Price
  price: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.neutral.text,
    marginTop: 2,
  },
});
