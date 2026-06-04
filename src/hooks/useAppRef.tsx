
import React, {
  useCallback,
  createContext,
  memo,
  ReactNode,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { Appearance } from "react-native";
import * as Localization from "expo-localization";

type AppLocale = "ar" | "en";
type AppTheme = "light" | "dark";

type AppPreferencesContextValue = {
  locale: AppLocale;
  isArabic: boolean;
  setLocale: (locale: AppLocale) => void;
  toggleLocale: () => void;
  theme: AppTheme;
  setTheme: (theme: AppTheme) => void;
  toggleTheme: () => void;
};

const AppPreferencesContext = createContext<AppPreferencesContextValue | null>(null);

const STORAGE_THEME_KEY = "barrow-theme";
const STORAGE_LOCALE_KEY = "barrow-locale";

interface AppPreferencesProviderProps {
  initialLocale?: AppLocale;
  children: ReactNode;
}

const resolveLocale = (value: string | null | undefined): AppLocale => {
  if (!value) return "en";
  return value.toLowerCase().startsWith("ar") ? "ar" : "en";
};

const resolveTheme = (savedTheme: string | null, systemDark: boolean): AppTheme => {
  if (savedTheme === "light" || savedTheme === "dark") {
    return savedTheme;
  }
  return systemDark ? "dark" : "light";
};

const AppPreferencesProvider = ({ initialLocale = "en", children }: AppPreferencesProviderProps) => {
  const [locale, setLocale] = useState<AppLocale>(initialLocale);
  const [theme, setThemeState] = useState<AppTheme>("light");

  // تحميل التفضيلات من AsyncStorage عند بدء التشغيل
  useEffect(() => {
    (async () => {
      try {
        const savedLocale = await AsyncStorage.getItem(STORAGE_LOCALE_KEY);
        if (savedLocale === "ar" || savedLocale === "en") {
          setLocale(savedLocale);

        } else {
          // استخدام expo-localization لاكتشاف لغة النظام بشكل صحيح
          const locales = Localization.getLocales?.();
          let deviceLocale = "en";
          if (Array.isArray(locales) && locales.length > 0) {
            deviceLocale = locales[0]?.languageCode?.toLowerCase() || "en";
          }
          setLocale(deviceLocale.startsWith("ar") ? "ar" : "en");
        }

        const savedTheme = await AsyncStorage.getItem(STORAGE_THEME_KEY);
        const systemDark = Appearance.getColorScheme() === "dark";
        setThemeState(resolveTheme(savedTheme, systemDark));
      } catch (e) {
        // تجاهل الأخطاء
      }
    })();
  }, []);

  // حفظ اللغة في AsyncStorage عند التغيير
  const setLocalePreference = useCallback(async (nextLocale: AppLocale) => {
    setLocale(nextLocale);
    try {
      await AsyncStorage.setItem(STORAGE_LOCALE_KEY, nextLocale);
    } catch {}
  }, []);

  // حفظ الثيم في AsyncStorage عند التغيير
  const setTheme = useCallback(async (nextTheme: AppTheme) => {
    setThemeState(nextTheme);
    try {
      await AsyncStorage.setItem(STORAGE_THEME_KEY, nextTheme);
    } catch {}
  }, []);

  // تبديل اللغة
  const toggleLocale = useCallback(() => {
    setLocale((prev) => {
      const nextLocale = prev === "ar" ? "en" : "ar";
      AsyncStorage.setItem(STORAGE_LOCALE_KEY, nextLocale).catch(() => {});
      return nextLocale;
    });
  }, []);

  // تبديل الثيم
  const toggleTheme = useCallback(() => {
    setThemeState((prev) => {
      const nextTheme = prev === "dark" ? "light" : "dark";
      AsyncStorage.setItem(STORAGE_THEME_KEY, nextTheme).catch(() => {});
      return nextTheme;
    });
  }, []);

  const value = useMemo<AppPreferencesContextValue>(
    () => ({
      locale,
      isArabic: locale === "ar",
      setLocale: setLocalePreference,
      toggleLocale,
      theme,
      setTheme,
      toggleTheme,
    }),
    [locale, theme, setTheme, toggleTheme, setLocalePreference, toggleLocale]
  );

  return (
    <AppPreferencesContext.Provider value={value}>
      {children}
    </AppPreferencesContext.Provider>
  );
};

export const useAppPreferences = () => {
  const context = useContext(AppPreferencesContext);
  if (!context) {
    throw new Error("useAppPreferences must be used within AppPreferencesProvider");
  }
  return context;
};

export default memo(AppPreferencesProvider);
