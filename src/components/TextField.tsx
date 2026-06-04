import { borderRadius, colors, spacing } from "@/theme";
import React from "react";
import {
  StyleProp,
  StyleSheet,
  TextInput,
  View,
  ViewStyle,
} from "react-native";

interface TextFieldProps {
  placeholder?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholderTextColor?: string;
  style?: StyleProp<ViewStyle>;
  editable?: boolean;
  rightIcon?: React.ReactNode;
}

export const TextField = ({
  placeholder,
  value,
  onChangeText,
  placeholderTextColor,
  style,
  editable = true,
  rightIcon,
}: TextFieldProps) => {
  return (
    <View style={[styles.container, style]}>
      <TextInput
        placeholder={placeholder}
        value={value}
        onChangeText={onChangeText}
        placeholderTextColor={placeholderTextColor || colors.neutral.grayDark}
        style={styles.input}
        editable={editable}
        textAlign="right"
      />
      {rightIcon && <View style={styles.icon}>{rightIcon}</View>}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.neutral.border,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  input: {
    flex: 1,
    color: colors.neutral.text,
    fontSize: 14,
  },
  icon: {
    marginLeft: spacing.sm,
  },
});
