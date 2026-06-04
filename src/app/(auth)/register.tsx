import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { borderRadius, colors, spacing } from "@/theme";
import { Link } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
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
    title: "إنشاء حساب",
    subtitle: "انضم إلى مجتمع مشهور",
    name: "الاسم الكامل",
    email: "البريد الإلكتروني",
    password: "كلمة المرور (8 أحرف على الأقل)",
    submit: "إنشاء حساب",
    hasAccount: "لديك حساب بالفعل؟",
    login: "تسجيل الدخول",
    loading: "جارٍ الإنشاء…",
    passwordHint: "يجب أن تحتوي على 8 أحرف على الأقل",
  },
  en: {
    title: "Create Account",
    subtitle: "Join the Mashhoor community",
    name: "Full name",
    email: "Email address",
    password: "Password (min 8 characters)",
    submit: "Create Account",
    hasAccount: "Already have an account?",
    login: "Sign In",
    loading: "Creating account…",
    passwordHint: "Must be at least 8 characters",
  },
};

export default function RegisterScreen() {
  const { signUpWithEmail } = useAuth();
  const { isArabic } = useAppPreferences();
  const t = isArabic ? LABELS.ar : LABELS.en;

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleRegister = async () => {
    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedName || !trimmedEmail || !password) {
      Alert.alert(
        "",
        isArabic ? "يرجى ملء جميع الحقول" : "Please fill all fields",
      );
      return;
    }
    if (password.length < 8) {
      Alert.alert("", t.passwordHint);
      return;
    }
    setLoading(true);
    const { error } = await signUpWithEmail(
      trimmedName,
      trimmedEmail,
      password,
    );
    setLoading(false);
    if (error) {
      const msg =
        error.code === "USER_EXISTS"
          ? isArabic
            ? "هذا البريد الإلكتروني مسجل بالفعل"
            : "This email is already registered"
          : error.message;
      Alert.alert("", msg);
    }
    // On success → AuthContext sets status → root redirects to tabs.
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
          {/* Header */}
          <View style={styles.header}>
            <Image
              source={require("@/assets/images/logo.png")}
              style={styles.logoImage}
            />
            <Text style={[styles.title, isArabic && styles.rtlText]}>
              {t.title}
            </Text>
            <Text style={[styles.subtitle, isArabic && styles.rtlText]}>
              {t.subtitle}
            </Text>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <TextInput
              style={[styles.input, isArabic && styles.rtlInput]}
              placeholder={t.name}
              placeholderTextColor={colors.neutral.gray}
              value={name}
              onChangeText={setName}
              autoCapitalize="words"
              textAlign={isArabic ? "right" : "left"}
              editable={!loading}
            />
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
            <TextInput
              style={[styles.input, isArabic && styles.rtlInput]}
              placeholder={t.password}
              placeholderTextColor={colors.neutral.gray}
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              textAlign={isArabic ? "right" : "left"}
              editable={!loading}
            />

            <Pressable
              style={({ pressed }) => [
                styles.submitBtn,
                pressed && styles.pressed,
                loading && styles.disabled,
              ]}
              onPress={handleRegister}
              disabled={loading}
            >
              {loading ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.submitText}>{t.submit}</Text>
              )}
            </Pressable>
          </View>

          {/* Footer */}
          <View style={[styles.footer, isArabic && styles.rtlRow]}>
            <Text style={styles.footerText}>{t.hasAccount} </Text>
            <Link href="/(auth)/login" asChild>
              <Pressable>
                <Text style={styles.linkText}>{t.login}</Text>
              </Pressable>
            </Link>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.surface },
  kav: { flex: 1 },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingTop: spacing.huge,
    paddingBottom: spacing.xxxl,
  },
  header: { alignItems: "center", marginBottom: spacing.xxxl },
  logoImage: {
    width: 92,
    height: 92,
    resizeMode: "contain",
    marginBottom: spacing.lg,
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.28,
    shadowRadius: 14,
    elevation: 8,
  },
  title: {
    fontSize: 26,
    fontWeight: "700",
    lineHeight: 32,
    color: colors.neutral.text,
    marginBottom: spacing.xs,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.neutral.grayDark,
  },
  rtlText: { textAlign: "right" },
  form: { gap: spacing.md, marginBottom: spacing.lg },
  input: {
    borderWidth: 1.5,
    borderColor: colors.neutral.lighter,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.neutral.lightest,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md + 2,
    fontSize: 15,
    color: colors.neutral.text,
  },
  rtlInput: { textAlign: "right" },
  submitBtn: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md + 4,
    alignItems: "center",
    justifyContent: "center",
    marginTop: spacing.sm,
    shadowColor: colors.primary.main,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 10,
    elevation: 5,
  },
  pressed: { opacity: 0.82, transform: [{ scale: 0.985 }] },
  disabled: { opacity: 0.55 },
  submitText: { color: colors.surface, fontWeight: "700", fontSize: 16 },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.lg,
  },
  rtlRow: { flexDirection: "row-reverse" },
  footerText: { color: colors.neutral.grayDark, fontSize: 14 },
  linkText: { color: colors.primary.main, fontWeight: "700", fontSize: 14 },
});
