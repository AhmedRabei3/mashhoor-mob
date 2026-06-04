import { useAppPreferences } from "@/hooks/useAppRef";
import { api } from "@/lib/api";
import { borderRadius, colors, spacing, typography } from "@/theme";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const LABELS = {
  ar: {
    title: "استعادة كلمة المرور",
    subtitle: "أدخل بريدك الإلكتروني لإرسال رابط إعادة التعيين",
    email: "البريد الإلكتروني",
    submit: "إرسال الرابط",
    back: "رجوع",
    successTitle: "تم الإرسال",
    successMessage: "تحقق من بريدك الإلكتروني للحصول على رابط إعادة التعيين.",
  },
  en: {
    title: "Reset Password",
    subtitle: "Enter your email to receive a reset link",
    email: "Email address",
    submit: "Send Reset Link",
    back: "Back",
    successTitle: "Email Sent",
    successMessage: "Check your email for the password reset link.",
  },
};

export default function ForgotPasswordScreen() {
  const { isArabic } = useAppPreferences();
  const router = useRouter();
  const t = isArabic ? LABELS.ar : LABELS.en;

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    const trimmed = email.trim().toLowerCase();
    if (!trimmed) {
      Alert.alert(
        "",
        isArabic ? "يرجى إدخال البريد الإلكتروني" : "Please enter your email",
      );
      return;
    }
    setLoading(true);
    try {
      await api.post(
        "/auth/forgot-password",
        { email: trimmed },
        { skipAuth: true },
      );
    } catch {
      // Ignore network errors — show the same success message for security.
    }
    setLoading(false);
    Alert.alert(t.successTitle, t.successMessage, [
      { text: "OK", onPress: () => router.back() },
    ]);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.kav}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable onPress={() => router.back()} style={styles.backBtn}>
            <Text style={styles.backText}>← {t.back}</Text>
          </Pressable>

          <View style={styles.header}>
            <Text style={[styles.title, isArabic && styles.rtlText]}>
              {t.title}
            </Text>
            <Text style={[styles.subtitle, isArabic && styles.rtlText]}>
              {t.subtitle}
            </Text>
          </View>

          <View style={styles.form}>
            <TextInput
              style={[styles.input, isArabic && styles.rtlInput]}
              placeholder={t.email}
              placeholderTextColor={colors.neutral.gray}
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              textAlign={isArabic ? "right" : "left"}
              editable={!loading}
            />

            <Pressable
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
                loading && styles.disabled,
              ]}
              onPress={handleSubmit}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.submitText}>{t.submit}</Text>
              )}
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },
  kav: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.xl,
    paddingBottom: spacing.xxxl,
  },
  backBtn: { marginBottom: spacing.xl },
  backText: { color: colors.primary.main, fontSize: 15, fontWeight: "500" },
  header: { marginBottom: spacing.xxxl },
  title: {
    ...typography.h2,
    color: colors.neutral.text,
    marginBottom: spacing.sm,
  },
  subtitle: { ...typography.body, color: colors.neutral.textSecondary },
  rtlText: { textAlign: "right" },
  form: { gap: spacing.md },
  input: {
    borderWidth: 1.5,
    borderColor: colors.neutral.light,
    borderRadius: borderRadius.md,
    backgroundColor: colors.surface,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontSize: 15,
    color: colors.neutral.text,
  },
  rtlInput: { textAlign: "right" },
  submitBtn: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.md,
    paddingVertical: spacing.md + 2,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 5,
  },
  pressed: { opacity: 0.85, transform: [{ scale: 0.98 }] },
  disabled: { opacity: 0.6 },
  submitText: { color: colors.surface, fontWeight: "700", fontSize: 16 },
});
