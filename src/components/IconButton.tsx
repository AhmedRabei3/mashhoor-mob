import { borderRadius, colors } from "@/theme";
import React from "react";
import { Pressable, StyleProp, StyleSheet, ViewStyle } from "react-native";

interface IconButtonProps {
  icon: React.ReactNode;
  onPress: () => void;
  style?: StyleProp<ViewStyle>;
  isCenterButton?: boolean;
}

export const IconButton = ({
  icon,
  onPress,
  style,
  isCenterButton = false,
}: IconButtonProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.base,
        isCenterButton ? styles.centerButton : styles.navButton,
        style,
      ]}
    >
      {icon}
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    alignItems: "center",
    justifyContent: "center",
    borderRadius: borderRadius.full,
  },
  navButton: {
    width: 44,
    height: 44,
  },
  centerButton: {
    width: 56,
    height: 56,
    borderWidth: 2,
    borderColor: colors.neutral.border,
    backgroundColor: colors.surface,
    marginTop: -28,
  },
});
