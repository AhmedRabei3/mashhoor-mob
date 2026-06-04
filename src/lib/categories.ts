import type { ItemType } from "@/types/items";
import type { Ionicons } from "@expo/vector-icons";

export type MainCategory = {
  key: ItemType;
  label: { ar: string; en: string };
  description: { ar: string; en: string };
  iconName: string;
};

export const MAIN_CATEGORIES: MainCategory[] = [
  {
    key: "PROPERTY",
    label: { ar: "عقارات", en: "Property" },
    description: { ar: "بيع وإيجار العقارات", en: "Buy & rent properties" },
    iconName: "IoHomeOutline",
  },
  {
    key: "NEW_CAR",
    label: { ar: "سيارات جديدة", en: "New Cars" },
    description: {
      ar: "أحدث السيارات من الوكالات",
      en: "Latest cars from dealers",
    },
    iconName: "IoCarSportOutline",
  },
  {
    key: "USED_CAR",
    label: { ar: "سيارات مستعملة", en: "Used Cars" },
    description: {
      ar: "سيارات مستعملة بحالة ممتازة",
      en: "Used cars in great condition",
    },
    iconName: "IoCarOutline",
  },
  {
    key: "HOME_FURNITURE",
    label: { ar: "أثاث منزلي", en: "Home Furniture" },
    description: {
      ar: "أثاث ومستلزمات المنزل",
      en: "Furniture and home essentials",
    },
    iconName: "IoBedOutline",
  },
  {
    key: "MEDICAL_DEVICE",
    label: { ar: "أجهزة طبية", en: "Medical Devices" },
    description: {
      ar: "معدات وأجهزة للرعاية الصحية",
      en: "Healthcare equipment and devices",
    },
    iconName: "IoMedkitOutline",
  },
  {
    key: "OTHER",
    label: { ar: "أخرى", en: "Other" },
    description: { ar: "فئات متنوعة", en: "Various categories" },
    iconName: "IoGridOutline",
  },
];

export type CategoryTab = {
  key: ItemType | "ALL";
  label: { ar: string; en: string };
  icon: keyof typeof Ionicons.glyphMap;
};

export const CATEGORY_TABS: CategoryTab[] = [
  { key: "ALL", label: { ar: "الكل", en: "All" }, icon: "apps-outline" },
  {
    key: "PROPERTY",
    label: { ar: "عقارات", en: "Property" },
    icon: "home-outline",
  },
  {
    key: "NEW_CAR",
    label: { ar: "سيارات جديدة", en: "New Cars" },
    icon: "car-sport-outline",
  },
  {
    key: "USED_CAR",
    label: { ar: "سيارات مستعملة", en: "Used Cars" },
    icon: "car-outline",
  },
  {
    key: "HOME_FURNITURE",
    label: { ar: "أثاث", en: "Furniture" },
    icon: "bed-outline",
  },
  {
    key: "MEDICAL_DEVICE",
    label: { ar: "أجهزة طبية", en: "Medical" },
    icon: "medkit-outline",
  },
  { key: "OTHER", label: { ar: "أخرى", en: "Other" }, icon: "grid-outline" },
];
