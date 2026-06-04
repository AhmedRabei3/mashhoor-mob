import type { MobileSession } from "@/types/auth";
import AsyncStorage from "@react-native-async-storage/async-storage";

const SESSION_KEY = "mashhoor:session";

export const Storage = {
  async getSession(): Promise<MobileSession | null> {
    try {
      const raw = await AsyncStorage.getItem(SESSION_KEY);
      return raw ? (JSON.parse(raw) as MobileSession) : null;
    } catch {
      return null;
    }
  },

  async setSession(session: MobileSession): Promise<void> {
    try {
      await AsyncStorage.setItem(SESSION_KEY, JSON.stringify(session));
    } catch {}
  },

  async clearSession(): Promise<void> {
    try {
      await AsyncStorage.removeItem(SESSION_KEY);
    } catch {}
  },
};
