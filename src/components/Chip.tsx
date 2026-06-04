import { borderRadius, colors, spacing } from "@/theme";
import { Pressable, StyleSheet, Text } from "react-native";

interface ChipProps {
  label: string;
  onPress?: () => void;
  variant?: "outlined" | "filled";
  selected?: boolean;
}

export const Chip = ({
  label,
  onPress,
  variant = "outlined",
  selected = false,
}: ChipProps) => {
  return (
    <Pressable
      onPress={onPress}
      style={[
        styles.base,
        variant === "filled" ? styles.filled : styles.outlined,
        selected && styles.selected,
      ]}
    >
      <Text style={[styles.text, selected && styles.selectedText]}>
        {label}
      </Text>
    </Pressable>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: borderRadius.full,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    alignItems: "center",
    justifyContent: "center",
  },
  outlined: {
    borderWidth: 1,
    borderColor: colors.neutral.border,
    backgroundColor: colors.neutral.lighter,
  },
  filled: {
    backgroundColor: colors.primary.main,
  },
  selected: {
    backgroundColor: colors.primary.main,
    borderColor: colors.primary.main,
  },
  text: {
    fontSize: 12,
    fontWeight: "500",
    color: colors.primary.dark,
  },
  selectedText: {
    color: colors.surface,
  },
});
