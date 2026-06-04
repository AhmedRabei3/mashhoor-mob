import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { borderRadius, colors, spacing } from "@/theme";
import { Ionicons } from "@expo/vector-icons";
import * as AuthSession from "expo-auth-session";
import * as Google from "expo-auth-session/providers/google";
import { Link, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { useEffect, useMemo, useState } from "react";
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
    title: "تسجيل الدخول",
    subtitle: "أهلاً بك في مشهور",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    submit: "دخول",
    noAccount: "ليس لديك حساب؟",
    register: "إنشاء حساب",
    forgotPassword: "نسيت كلمة المرور؟",
    loading: "جارٍ تسجيل الدخول…",
    google: "المتابعة باستخدام Google",
    googleLoading: "جارٍ التحقق عبر Google…",
    googleMissingConfig:
      "إعدادات Google غير مكتملة. اضبط EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID و EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID.",
    googleFailed: "تعذر تسجيل الدخول عبر Google",
    browseAsGuest: "تصفح كزائر",
  },
  en: {
    title: "Sign In",
    subtitle: "Welcome back to Mashhoor",
    email: "Email address",
    password: "Password",
    submit: "Sign In",
    noAccount: "Don't have an account?",
    register: "Create account",
    forgotPassword: "Forgot password?",
    loading: "Signing in…",
    google: "Continue with Google",
    googleLoading: "Signing in with Google…",
    googleMissingConfig:
      "Google config is missing. Set EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID and EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID.",
    googleFailed: "Google sign-in failed",
    browseAsGuest: "Browse as Guest",
  },
};

WebBrowser.maybeCompleteAuthSession();

export default function LoginScreen() {
  const { signInWithEmail, signInWithGoogleIdToken } = useAuth();
  const { isArabic } = useAppPreferences();
  const router = useRouter();
  const t = isArabic ? LABELS.ar : LABELS.en;

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);

  const googleConfig = useMemo(
    () => ({
      // OAuth installed-app client works as a practical fallback for Expo Go/dev flows.
      expoClientId: process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID,
      iosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID,
      androidClientId:
        process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID ||
        process.env.EXPO_PUBLIC_GOOGLE_OAUTH_CLIENT_ID,
      webClientId: process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID,
    }),
    [],
  );

  const hasGoogleClientId = Boolean(
    googleConfig.expoClientId ||
    googleConfig.iosClientId ||
    googleConfig.androidClientId ||
    googleConfig.webClientId,
  );

  const redirectUri = AuthSession.makeRedirectUri({ scheme: "mashhoor" });

  const [googleRequest, googleResponse, promptGoogleSignIn] =
    Google.useIdTokenAuthRequest({
      ...googleConfig,
      redirectUri,
    });

  useEffect(() => {
    const tryGoogleLogin = async () => {
      if (googleResponse?.type !== "success") return;

      const idToken = googleResponse.params?.id_token;
      if (!idToken) {
        Alert.alert("", t.googleFailed);
        return;
      }

      setGoogleLoading(true);
      const { error } = await signInWithGoogleIdToken(idToken);
      setGoogleLoading(false);

      if (error) {
        Alert.alert("", error.message || t.googleFailed);
      }
    };

    void tryGoogleLogin();
  }, [googleResponse, signInWithGoogleIdToken, t.googleFailed]);

  const handleLogin = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail || !password) {
      Alert.alert(
        "",
        isArabic ? "يرجى ملء جميع الحقول" : "Please fill all fields",
      );
      return;
    }
    setLoading(true);
    const { error } = await signInWithEmail(trimmedEmail, password);
    setLoading(false);
    if (error) {
      Alert.alert(
        "",
        isArabic ? "البريد الإلكتروني أو كلمة المرور غير صحيحة" : error.message,
      );
    }
    // On success, AuthContext sets status → 'authenticated' → root index redirects to tabs.
  };

  const handleGoogleSignIn = async () => {
    if (!hasGoogleClientId) {
      Alert.alert("", t.googleMissingConfig);
      return;
    }
    if (!googleRequest) {
      Alert.alert("", t.googleFailed);
      return;
    }

    const result = await promptGoogleSignIn();
    if (result.type === "error") {
      Alert.alert("", t.googleFailed);
    }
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
              onPress={handleLogin}
              disabled={loading || googleLoading}
            >
              {loading ? (
                <ActivityIndicator color={colors.surface} />
              ) : (
                <Text style={styles.submitText}>{t.submit}</Text>
              )}
            </Pressable>

            <Pressable
              style={({ pressed }) => [
                styles.googleBtn,
                pressed && styles.pressed,
                (googleLoading || loading) && styles.disabled,
              ]}
              onPress={handleGoogleSignIn}
              disabled={googleLoading || loading}
            >
              {googleLoading ? (
                <ActivityIndicator color={colors.neutral.text} />
              ) : (
                <>
                  <Ionicons
                    name="logo-google"
                    size={18}
                    color={colors.neutral.text}
                  />
                  <Text style={styles.googleText}>{t.google}</Text>
                </>
              )}
            </Pressable>

            {googleLoading ? (
              <Text style={[styles.googleHint, isArabic && styles.arabicFont]}>
                {t.googleLoading}
              </Text>
            ) : null}

            <Pressable
              onPress={() => router.push("/(auth)/forgot-password")}
              style={styles.forgotRow}
            >
              <Text style={styles.forgotText}>{t.forgotPassword}</Text>
            </Pressable>
          </View>

          {/* Guest browse */}
          <Pressable
            onPress={() => router.replace("/(tabs)/(home)" as never)}
            style={({ pressed }) => [
              styles.guestBtn,
              pressed && styles.pressed,
            ]}
          >
            <Ionicons
              name="globe-outline"
              size={15}
              color={colors.neutral.grayDark}
            />
            <Text style={[styles.guestText, isArabic && styles.arabicFont]}>
              {(t as typeof LABELS.ar & typeof LABELS.en).browseAsGuest}
            </Text>
          </Pressable>

          {/* Footer */}
          <View style={[styles.footer, isArabic && styles.rtlRow]}>
            <Text style={styles.footerText}>{t.noAccount} </Text>
            <Link href="/(auth)/register" asChild>
              <Pressable>
                <Text style={styles.linkText}>{t.register}</Text>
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
  header: {
    alignItems: "center",
    marginBottom: spacing.xxxl,
  },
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
  googleBtn: {
    borderWidth: 1.5,
    borderColor: colors.neutral.lighter,
    borderRadius: borderRadius.lg,
    backgroundColor: colors.surface,
    paddingVertical: spacing.md + 4,
    alignItems: "center",
    justifyContent: "center",
    flexDirection: "row",
    gap: spacing.xs,
  },
  googleText: {
    color: colors.neutral.text,
    fontWeight: "700",
    fontSize: 15,
  },
  googleHint: {
    textAlign: "center",
    color: colors.neutral.grayDark,
    fontSize: 12,
    marginTop: spacing.xs,
  },
  forgotRow: { alignItems: "center", marginTop: spacing.sm },
  forgotText: { color: colors.primary.main, fontSize: 13, fontWeight: "500" },
  footer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: spacing.lg,
  },
  rtlRow: { flexDirection: "row-reverse" },
  footerText: { color: colors.neutral.grayDark, fontSize: 14 },
  linkText: { color: colors.primary.main, fontWeight: "700", fontSize: 14 },
  guestBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: spacing.xs,
    marginTop: spacing.xl,
    paddingVertical: spacing.sm,
  },
  guestText: {
    color: colors.neutral.grayDark,
    fontSize: 14,
    fontWeight: "500",
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },
});
