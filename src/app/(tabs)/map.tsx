import { useAppPreferences } from "@/hooks/useAppRef";
import { useItems } from "@/hooks/useItems";
import { borderRadius, colors, spacing } from "@/theme";
import type { ListingItem } from "@/types/items";
import { Ionicons } from "@expo/vector-icons";
import * as Linking from "expo-linking";
import { useRouter } from "expo-router";
import { useEffect, useMemo, useRef, useState } from "react";
import {
    ActivityIndicator,
    FlatList,
    Pressable,
    StyleSheet,
    Text,
    View,
} from "react-native";
import MapView, { Marker, PROVIDER_GOOGLE, Region } from "react-native-maps";
import { SafeAreaView } from "react-native-safe-area-context";

type MapPin = {
  item: ListingItem;
  latitude: number;
  longitude: number;
};

const DEFAULT_REGION: Region = {
  latitude: 33.5138,
  longitude: 36.2765,
  latitudeDelta: 0.18,
  longitudeDelta: 0.18,
};

function getGoogleMapsUrl(item: ListingItem): string {
  const latitude = item.location?.latitude;
  const longitude = item.location?.longitude;
  const query = encodeURIComponent(item.title ?? item.name ?? "Listing");

  if (latitude != null && longitude != null) {
    return `https://www.google.com/maps/search/?api=1&query=${latitude},${longitude}`;
  }

  return `https://www.google.com/maps/search/?api=1&query=${query}`;
}

export default function MapScreen() {
  const { isArabic } = useAppPreferences();
  const router = useRouter();
  const { items, loading } = useItems({});
  const mapRef = useRef<MapView | null>(null);
  const [initialRegion, setInitialRegion] = useState<Region>(DEFAULT_REGION);

  const pins = useMemo(
    () =>
      items.flatMap((item): MapPin[] => {
        const latitude = item.location?.latitude;
        const longitude = item.location?.longitude;
        if (latitude == null || longitude == null) return [];
        return [{ item, latitude, longitude }];
      }),
    [items],
  );

  useEffect(() => {
    if (pins.length === 0) return;

    const center = pins.reduce(
      (acc, pin) => {
        acc.latitude += pin.latitude;
        acc.longitude += pin.longitude;
        return acc;
      },
      { latitude: 0, longitude: 0 },
    );

    setInitialRegion({
      latitude: center.latitude / pins.length,
      longitude: center.longitude / pins.length,
      latitudeDelta: Math.max(DEFAULT_REGION.latitudeDelta, 0.08),
      longitudeDelta: Math.max(DEFAULT_REGION.longitudeDelta, 0.08),
    });
  }, [pins]);

  const recenterMap = () => {
    mapRef.current?.animateToRegion(initialRegion, 400);
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      <View style={styles.screen}>
        <View style={[styles.header, isArabic && styles.rtlRow]}>
          <View>
            <Text style={[styles.title, isArabic && styles.arabicFont]}>
              {isArabic ? "الخريطة" : "Map"}
            </Text>
            <Text style={[styles.subtitle, isArabic && styles.arabicFont]}>
              {isArabic
                ? `${pins.length} إعلانًا على الخريطة`
                : `${pins.length} listings on the map`}
            </Text>
          </View>

          <Pressable
            onPress={() => router.back()}
            style={({ pressed }) => [
              styles.closeBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons name="close" size={18} color={colors.neutral.text} />
          </Pressable>
        </View>

        <View style={styles.mapShell}>
          {loading ? (
            <View style={styles.loadingWrap}>
              <ActivityIndicator size="large" color={colors.primary.main} />
              <Text style={[styles.loadingText, isArabic && styles.arabicFont]}>
                {isArabic ? "جارٍ تحميل الخريطة…" : "Loading map…"}
              </Text>
            </View>
          ) : (
            <MapView
              ref={mapRef}
              key={`${initialRegion.latitude}-${initialRegion.longitude}-${pins.length}`}
              style={styles.map}
              provider={PROVIDER_GOOGLE}
              initialRegion={initialRegion}
              showsUserLocation={false}
              showsCompass
              showsScale
              loadingEnabled
            >
              {pins.map((pin) => {
                const title = pin.item.title ?? pin.item.name ?? "Listing";
                const city =
                  pin.item.location?.city ?? pin.item.location?.address;

                return (
                  <Marker
                    key={pin.item.id}
                    coordinate={{
                      latitude: pin.latitude,
                      longitude: pin.longitude,
                    }}
                    title={title}
                    description={city ?? undefined}
                  >
                    <View style={styles.markerBubble}>
                      <Ionicons name="home" size={14} color={colors.surface} />
                    </View>
                  </Marker>
                );
              })}
            </MapView>
          )}

          <Pressable
            style={({ pressed }) => [
              styles.recenterBtn,
              pressed && styles.pressed,
            ]}
            onPress={recenterMap}
          >
            <Ionicons
              name="locate-outline"
              size={18}
              color={colors.neutral.text}
            />
          </Pressable>
        </View>

        <View style={styles.sheet}>
          <View
            style={[styles.sheetHandle, isArabic && styles.sheetHandleRtl]}
          />
          <View style={[styles.sheetHeader, isArabic && styles.rtlRow]}>
            <Text style={[styles.sheetTitle, isArabic && styles.arabicFont]}>
              {isArabic ? "القوائم القريبة" : "Nearby listings"}
            </Text>
            <Text style={[styles.sheetCount, isArabic && styles.arabicFont]}>
              {pins.length}
            </Text>
          </View>

          {pins.length === 0 ? (
            <View style={styles.emptyWrap}>
              <Ionicons
                name="map-outline"
                size={44}
                color={colors.neutral.gray}
              />
              <Text style={[styles.emptyTitle, isArabic && styles.arabicFont]}>
                {isArabic ? "لا توجد مواقع متاحة" : "No mapped locations yet"}
              </Text>
              <Text
                style={[styles.emptySubtitle, isArabic && styles.arabicFont]}
              >
                {isArabic
                  ? "أضف مواقع للعناصر حتى تظهر على الخريطة"
                  : "Add item coordinates to show them here"}
              </Text>
            </View>
          ) : (
            <FlatList
              data={pins}
              keyExtractor={(pin) => pin.item.id}
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.listContent}
              renderItem={({ item: pin }) => (
                <Pressable
                  style={({ pressed }) => [
                    styles.pinCard,
                    pressed && styles.pinCardPressed,
                  ]}
                  onPress={() => router.push(`/items/${pin.item.id}`)}
                >
                  <View style={styles.pinCardTop}>
                    <Text
                      style={[
                        styles.pinTitleText,
                        isArabic && styles.arabicFont,
                      ]}
                      numberOfLines={1}
                    >
                      {pin.item.title ?? pin.item.name ?? "Listing"}
                    </Text>
                    <Pressable
                      style={styles.googleBtn}
                      onPress={() =>
                        Linking.openURL(getGoogleMapsUrl(pin.item))
                      }
                    >
                      <Ionicons
                        name="logo-google"
                        size={14}
                        color={colors.surface}
                      />
                    </Pressable>
                  </View>
                  <Text
                    style={[styles.pinMeta, isArabic && styles.arabicFont]}
                    numberOfLines={1}
                  >
                    {pin.item.location?.city ??
                      pin.item.location?.address ??
                      ""}
                  </Text>
                  <Text
                    style={[styles.pinPrice, isArabic && styles.arabicFont]}
                  >
                    {pin.item.price != null
                      ? `${pin.item.price.toLocaleString()} ل.س`
                      : isArabic
                        ? "السعر عند التواصل"
                        : "Price on request"}
                  </Text>
                </Pressable>
              )}
            />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  screen: { flex: 1, backgroundColor: colors.background },
  rtlRow: { flexDirection: "row-reverse" },

  header: {
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.neutral.text,
  },
  subtitle: {
    marginTop: 4,
    fontSize: 12,
    color: colors.neutral.grayDark,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },
  closeBtn: {
    width: 38,
    height: 38,
    borderRadius: 19,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },

  mapShell: {
    marginHorizontal: spacing.lg,
    borderRadius: borderRadius.xl,
    overflow: "hidden",
    backgroundColor: colors.surface,
    height: 320,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.08,
    shadowRadius: 16,
    elevation: 5,
    position: "relative",
  },
  map: { flex: 1 },
  loadingWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.md,
  },
  loadingText: { color: colors.neutral.grayDark, fontSize: 14 },
  markerBubble: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.primary.main,
    borderWidth: 3,
    borderColor: colors.surface,
  },
  recenterBtn: {
    position: "absolute",
    right: spacing.md,
    bottom: spacing.md,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: "center",
    justifyContent: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.12,
    shadowRadius: 8,
    elevation: 4,
  },

  sheet: {
    flex: 1,
    marginTop: spacing.md,
    backgroundColor: colors.surface,
    borderTopLeftRadius: borderRadius.xl,
    borderTopRightRadius: borderRadius.xl,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderColor: colors.neutral.lighter,
  },
  sheetHandle: {
    width: 46,
    height: 5,
    borderRadius: 999,
    backgroundColor: colors.neutral.light,
    alignSelf: "center",
    marginBottom: spacing.sm,
  },
  sheetHandleRtl: { alignSelf: "flex-start", marginLeft: spacing.lg },
  sheetHeader: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sheetTitle: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.neutral.text,
  },
  sheetCount: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primary.main,
    backgroundColor: colors.primary.light,
    borderRadius: 999,
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.lg,
    gap: spacing.md,
  },
  pinCard: {
    width: 220,
    backgroundColor: colors.background,
    borderRadius: borderRadius.lg,
    padding: spacing.md,
    borderWidth: 1,
    borderColor: colors.neutral.lighter,
  },
  pinCardPressed: { opacity: 0.9, transform: [{ scale: 0.99 }] },
  pinCardTop: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: spacing.sm,
  },
  pinTitleText: {
    flex: 1,
    fontSize: 13,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  pinMeta: {
    marginTop: 4,
    fontSize: 11,
    color: colors.neutral.grayDark,
  },
  pinPrice: {
    marginTop: spacing.sm,
    fontSize: 14,
    fontWeight: "800",
    color: colors.primary.main,
  },
  googleBtn: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.neutral.text,
  },

  emptyWrap: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.lg,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  emptySubtitle: {
    fontSize: 12,
    textAlign: "center",
    color: colors.neutral.grayDark,
    lineHeight: 18,
  },
});
