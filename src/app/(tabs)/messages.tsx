import { useAppPreferences } from "@/hooks/useAppRef";
import { useAuth } from "@/hooks/useAuth";
import { api } from "@/lib/api";
import { borderRadius, colors, spacing } from "@/theme";
import { useRouter } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Conversation = {
  id: string;
  listingTitle: string;
  itemType: string;
  lastMessage: string;
  lastMessageAt: string | null;
  participantNames: Record<string, string>;
  participantIds: string[];
  unreadCount?: number;
};

type ConversationsResponse = {
  conversations: Conversation[];
};

function timeAgo(dateStr: string | null, isArabic: boolean): string {
  if (!dateStr) return "";
  const diff = Date.now() - new Date(dateStr).getTime();
  const mins = Math.floor(diff / 60_000);
  if (mins < 1) return isArabic ? "الآن" : "now";
  if (mins < 60) return isArabic ? `${mins}د` : `${mins}m`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return isArabic ? `${hrs}س` : `${hrs}h`;
  const days = Math.floor(hrs / 24);
  return isArabic ? `${days}ي` : `${days}d`;
}

export default function MessagesScreen() {
  const { user, status } = useAuth();
  const { isArabic } = useAppPreferences();
  const router = useRouter();
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [loading, setLoading] = useState(true);

  // Guest wall — unauthenticated users see a login prompt
  if (status === "unauthenticated") {
    return (
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <View style={styles.guestContainer}>
          <View style={styles.guestIconWrap}>
            <Ionicons
              name="chatbubbles-outline"
              size={52}
              color={colors.neutral.gray}
            />
          </View>
          <Text style={[styles.guestTitle, isArabic && styles.arabicFont]}>
            {isArabic ? "رسائلك هنا" : "Your messages"}
          </Text>
          <Text style={[styles.guestSubtitle, isArabic && styles.arabicFont]}>
            {isArabic
              ? "سجّل الدخول للوصول إلى محادثاتك"
              : "Sign in to access your conversations"}
          </Text>
          <Pressable
            style={({ pressed }) => [
              styles.primaryBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(auth)/login")}
          >
            <Text
              style={[styles.primaryBtnText, isArabic && styles.arabicFont]}
            >
              {isArabic ? "تسجيل الدخول" : "Sign In"}
            </Text>
          </Pressable>
          <Pressable
            style={({ pressed }) => [
              styles.outlineBtn,
              pressed && styles.pressed,
            ]}
            onPress={() => router.push("/(auth)/register")}
          >
            <Text
              style={[styles.outlineBtnText, isArabic && styles.arabicFont]}
            >
              {isArabic ? "إنشاء حساب جديد" : "Create Account"}
            </Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<ConversationsResponse>("/chat/conversations");
      setConversations(res.conversations ?? []);
    } catch {
      setConversations([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const getOtherName = (conv: Conversation) => {
    if (!user) return "";
    const otherId = conv.participantIds.find((id) => id !== user.id) ?? "";
    return conv.participantNames[otherId] ?? (isArabic ? "مستخدم" : "User");
  };

  return (
    <SafeAreaView style={styles.safe} edges={["top"]}>
      {/* ── Header ── */}
      <View style={[styles.header, isArabic && styles.rtlRow]}>
        <Text style={[styles.pageTitle, isArabic && styles.arabicFont]}>
          {isArabic ? "الرسائل" : "Inbox"}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator
          style={{ marginTop: spacing.huge }}
          color={colors.primary.main}
        />
      ) : (
        <FlatList
          data={conversations}
          keyExtractor={(c) => c.id}
          renderItem={({ item: conv }) => {
            const otherName = getOtherName(conv);
            const initial = otherName.charAt(0).toUpperCase() || "?";
            const isUnread = (conv.unreadCount ?? 0) > 0;
            return (
              <Pressable
                style={({ pressed }) => [
                  styles.row,
                  pressed && styles.rowPressed,
                  isArabic && styles.rtlRow,
                ]}
                onPress={() => router.push(`/messages/${conv.id}`)}
              >
                {/* Avatar */}
                <View style={styles.avatar}>
                  <Text style={styles.avatarText}>{initial}</Text>
                </View>

                {/* Body */}
                <View style={styles.rowBody}>
                  <View style={[styles.rowTop, isArabic && styles.rtlRow]}>
                    <Text
                      style={[
                        styles.senderName,
                        isUnread && styles.senderNameUnread,
                        isArabic && styles.arabicFont,
                      ]}
                      numberOfLines={1}
                    >
                      {otherName}
                    </Text>
                    <Text style={styles.timeText}>
                      {timeAgo(conv.lastMessageAt, isArabic)}
                    </Text>
                  </View>
                  <Text
                    style={[
                      styles.lastMessage,
                      isUnread && styles.lastMessageUnread,
                      isArabic && styles.arabicFont,
                      isArabic && styles.rtlText,
                    ]}
                    numberOfLines={1}
                  >
                    {conv.lastMessage ||
                      (isArabic ? "لا توجد رسائل" : "No messages")}
                  </Text>
                  <View style={[styles.listingRow, isArabic && styles.rtlRow]}>
                    <Ionicons
                      name="cube-outline"
                      size={11}
                      color={colors.neutral.gray}
                    />
                    <Text
                      style={[
                        styles.listingTitle,
                        isArabic && styles.arabicFont,
                      ]}
                      numberOfLines={1}
                    >
                      {conv.listingTitle}
                    </Text>
                  </View>
                </View>

                {/* Unread badge */}
                {isUnread && (
                  <View style={styles.unreadBadge}>
                    <Text style={styles.unreadText}>{conv.unreadCount}</Text>
                  </View>
                )}
              </Pressable>
            );
          }}
          contentContainerStyle={styles.listPad}
          showsVerticalScrollIndicator={false}
          ItemSeparatorComponent={() => <View style={styles.separator} />}
          ListEmptyComponent={
            <View style={styles.emptyWrap}>
              <Ionicons
                name="chatbubbles-outline"
                size={52}
                color={colors.neutral.light}
              />
              <Text style={[styles.emptyTitle, isArabic && styles.arabicFont]}>
                {isArabic ? "لا توجد محادثات بعد" : "No conversations yet"}
              </Text>
              <Text
                style={[styles.emptySubtitle, isArabic && styles.arabicFont]}
              >
                {isArabic
                  ? "ابدأ بالتواصل مع البائعين"
                  : "Start chatting with sellers"}
              </Text>
            </View>
          }
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  rtlRow: { flexDirection: "row-reverse" },
  pageTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  arabicFont: { fontFamily: "NotoKufiArabic" },
  rtlText: { textAlign: "right" },

  // Conversation row
  row: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    backgroundColor: colors.surface,
    gap: spacing.md,
  },
  rowPressed: { backgroundColor: colors.neutral.lightest },
  separator: {
    height: 1,
    backgroundColor: colors.neutral.lightest,
    marginLeft: spacing.lg + 48 + spacing.md, // indent past avatar
  },

  avatar: {
    width: 52,
    height: 52,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.lighter,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  avatarText: {
    fontSize: 21,
    fontWeight: "700",
    color: colors.neutral.grayDark,
  },

  rowBody: { flex: 1, gap: 3 },
  rowTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  senderName: {
    fontSize: 15,
    fontWeight: "500",
    color: colors.neutral.text,
    flex: 1,
  },
  senderNameUnread: { fontWeight: "700" },
  timeText: {
    fontSize: 12,
    color: colors.neutral.gray,
  },
  lastMessage: {
    fontSize: 13,
    color: colors.neutral.grayDark,
    lineHeight: 18,
  },
  lastMessageUnread: {
    fontWeight: "600",
    color: colors.neutral.text,
  },
  listingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 3,
    marginTop: 1,
  },
  listingTitle: {
    fontSize: 11,
    color: colors.neutral.gray,
    flex: 1,
  },

  unreadBadge: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.full,
    minWidth: 20,
    height: 20,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 5,
  },
  unreadText: { color: colors.surface, fontSize: 11, fontWeight: "700" },

  listPad: { paddingBottom: spacing.huge },

  emptyWrap: {
    alignItems: "center",
    paddingTop: spacing.huge * 2,
    gap: spacing.md,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.neutral.text,
  },
  emptySubtitle: {
    fontSize: 14,
    color: colors.neutral.grayDark,
    textAlign: "center",
  },

  // Guest wall
  guestContainer: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: spacing.xl,
    gap: spacing.md,
  },
  guestIconWrap: {
    width: 100,
    height: 100,
    borderRadius: borderRadius.full,
    backgroundColor: colors.neutral.lighter,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  guestTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: colors.neutral.text,
    textAlign: "center",
  },
  guestSubtitle: {
    fontSize: 14,
    color: colors.neutral.grayDark,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  primaryBtn: {
    backgroundColor: colors.primary.main,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
    width: "100%",
  },
  primaryBtnText: { color: colors.surface, fontWeight: "700", fontSize: 16 },
  outlineBtn: {
    borderWidth: 1.5,
    borderColor: colors.neutral.light,
    borderRadius: borderRadius.lg,
    paddingVertical: spacing.md,
    alignItems: "center",
    width: "100%",
  },
  outlineBtnText: {
    color: colors.neutral.text,
    fontWeight: "600",
    fontSize: 15,
  },
  pressed: { opacity: 0.78 },
});
