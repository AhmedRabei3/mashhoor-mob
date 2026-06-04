import {
    AntDesign,
    Entypo,
    EvilIcons,
    Feather,
    FontAwesome,
    FontAwesome5,
    Fontisto,
    Foundation,
    Ionicons,
    MaterialCommunityIcons,
    MaterialIcons,
    Octicons,
    SimpleLineIcons,
} from "@expo/vector-icons";
import { useMemo } from "react";
import { StyleProp, TouchableOpacity, ViewStyle } from "react-native";

type VectorIconComponent = {
  glyphMap?: Record<string, unknown>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  new (...args: any[]): any;
};

const iconSets: Record<string, VectorIconComponent> = {
  Ai: AntDesign,
  En: Entypo,
  Ev: EvilIcons,
  Fa: FontAwesome,
  Fa5: FontAwesome5,
  Fe: Feather,
  Fd: Foundation,
  Fo: Fontisto,
  Io: Ionicons,
  Io5: Ionicons,
  Mc: MaterialCommunityIcons,
  Md: MaterialIcons,
  Oc: Octicons,
  Si: SimpleLineIcons,
};

const supportedPrefixes = [
  "Io5",
  "Fa6",
  "Fa",
  "Md",
  "Io",
  "Ai",
  "Fe",
  "En",
  "Fo",
  "Fd",
  "Ev",
  "Oc",
  "Si",
  "Bi",
  "Bs",
  "Gi",
  "Hi",
  "Hi2",
  "Tb",
] as const;

const reactIconAliases: Record<string, { set: string; name: string }> = {
  AiFillHeart: { set: "Ai", name: "heart" },
  BiCar: { set: "Io", name: "car-sport-outline" },
  BiGrid: { set: "Io", name: "grid-outline" },
  BiHome: { set: "Io", name: "home-outline" },
  BiKey: { set: "Io", name: "key-outline" },
  BsBagCheck: { set: "Io", name: "bag-check-outline" },
  BsBoxSeam: { set: "Io", name: "cube-outline" },
  BsFuelPump: { set: "Io", name: "car-outline" },
  BsHouseFill: { set: "Io", name: "home" },
  BsShop: { set: "Io", name: "storefront-outline" },
  GiCarKey: { set: "Io", name: "key-outline" },
  GiCarpetBombing: { set: "Io", name: "grid-outline" },
  GiChair: { set: "Io", name: "bed-outline" },
  GiClothes: { set: "Io", name: "shirt-outline" },
  GiCrown: { set: "Io", name: "trophy-outline" },
  GiDiamondRing: { set: "Io", name: "diamond-outline" },
  GiElectric: { set: "Io", name: "flash-outline" },
  GiFarmTractor: { set: "Mc", name: "tractor" },
  GiGardenChair: { set: "Io", name: "bed-outline" },
  GiMountains: { set: "Io", name: "terrain-outline" },
  GiSteeringWheel: { set: "Mc", name: "steering" },
  HiOutlineHome: { set: "Io", name: "home-outline" },
  TbCarSuvFilled: { set: "Io", name: "car-sport" },
  TbManualGearbox: { set: "Mc", name: "car-shift-pattern" },
};

function toKebabCase(value: string): string {
  return value
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .replace(/([A-Z])([A-Z][a-z])/g, "$1-$2")
    .toLowerCase();
}

function getPrefix(iconName?: string): string | undefined {
  if (!iconName) return undefined;
  return supportedPrefixes.find((prefix) => iconName.startsWith(prefix));
}

function hasGlyph(
  IconSet: VectorIconComponent | undefined,
  name: string | undefined,
): boolean {
  if (!IconSet?.glyphMap || !name) return false;
  return Object.prototype.hasOwnProperty.call(IconSet.glyphMap, name);
}

function pickExistingIconKey(
  IconSet: VectorIconComponent | undefined,
  candidates: string[],
): string | undefined {
  if (!IconSet) return undefined;
  return candidates.find((candidate) => hasGlyph(IconSet, candidate));
}

function resolveIconCandidate(iconName?: string): {
  IconSet?: VectorIconComponent;
  iconKey?: string;
} {
  if (!iconName) return {};

  const aliased = reactIconAliases[iconName];
  if (aliased) {
    return { IconSet: iconSets[aliased.set], iconKey: aliased.name };
  }

  const prefix = getPrefix(iconName);
  if (!prefix) return {};

  const rawIconKey = iconName.substring(prefix.length);
  if (!rawIconKey) return {};

  if (prefix === "Io" || prefix === "Io5") {
    const IconSet = iconSets.Io;
    const kebab = toKebabCase(rawIconKey);
    const iconKey = pickExistingIconKey(IconSet, [kebab, rawIconKey]);
    return { IconSet, iconKey: iconKey ?? kebab };
  }

  if (prefix === "Fa" || prefix === "Fa6") {
    const IconSet = iconSets.Fa5;
    const stripped = rawIconKey.replace(/^(Reg|Solid)/, "");
    const kebab = toKebabCase(stripped);
    const iconKey = pickExistingIconKey(IconSet, [
      kebab,
      toKebabCase(rawIconKey),
    ]);
    return { IconSet, iconKey: iconKey ?? kebab };
  }

  if (prefix === "Md") {
    const IconSet = iconSets.Md;
    const normalized = toKebabCase(rawIconKey);
    const noOutline = toKebabCase(rawIconKey.replace(/^Outline/, ""));
    const iconKey = pickExistingIconKey(IconSet, [normalized, noOutline]);

    if (iconKey) {
      return { IconSet, iconKey };
    }

    if (rawIconKey.startsWith("Outline")) {
      return { IconSet, iconKey: noOutline };
    }
    return { IconSet, iconKey: normalized };
  }

  const defaultSetByPrefix: Record<string, string> = {
    Ai: "Ai",
    En: "En",
    Ev: "Ev",
    Fe: "Fe",
    Fd: "Fd",
    Fo: "Fo",
    Oc: "Oc",
    Si: "Si",
  };

  const setKey = defaultSetByPrefix[prefix];
  if (setKey) {
    return { IconSet: iconSets[setKey], iconKey: rawIconKey };
  }

  return {};
}

interface DynamicIconProps {
  iconName?: string;
  size?: number;
  color?: string;
  style?: StyleProp<ViewStyle>;
  onPress?: () => void;
}

export const DynamicIcon = ({
  iconName,
  size = 24,
  color = "#222",
  style,
  onPress,
}: DynamicIconProps) => {
  const resolved = useMemo(() => resolveIconCandidate(iconName), [iconName]);
  const hasValidIconName = hasGlyph(resolved.IconSet, resolved.iconKey);

  const iconElement = useMemo(() => {
    if (!resolved.IconSet || !resolved.iconKey || !hasValidIconName) {
      return (
        <Ionicons
          name="help-circle-outline"
          size={size}
          color={color}
          style={style}
        />
      );
    }
    return (
      <resolved.IconSet
        name={resolved.iconKey}
        size={size}
        color={color}
        style={style}
      />
    );
  }, [
    resolved.IconSet,
    resolved.iconKey,
    hasValidIconName,
    size,
    color,
    style,
  ]);

  if (onPress) {
    return (
      <TouchableOpacity onPress={onPress} style={style}>
        {iconElement}
      </TouchableOpacity>
    );
  }
  return iconElement;
};
