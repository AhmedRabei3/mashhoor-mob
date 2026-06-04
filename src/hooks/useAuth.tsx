import { api } from "@/lib/api";
import { Storage } from "@/lib/storage";
import type {
  ApiError,
  AuthApiResponse,
  MobileSession,
  MobileUser,
} from "@/types/auth";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
} from "react";

// ─── State ────────────────────────────────────────────────────────────────────

type AuthState =
  | { status: "loading" }
  | { status: "unauthenticated" }
  | { status: "authenticated"; session: MobileSession };

type AuthAction =
  | { type: "SET_LOADING" }
  | { type: "SET_SESSION"; session: MobileSession }
  | { type: "CLEAR_SESSION" };

function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case "SET_LOADING":
      return { status: "loading" };
    case "SET_SESSION":
      return { status: "authenticated", session: action.session };
    case "CLEAR_SESSION":
      return { status: "unauthenticated" };
    default:
      return state;
  }
}

// ─── Context ──────────────────────────────────────────────────────────────────

type AuthContextValue = {
  status: AuthState["status"];
  user: MobileUser | null;
  session: MobileSession | null;
  signInWithEmail: (
    email: string,
    password: string,
  ) => Promise<{ error: ApiError | null }>;
  signUpWithEmail: (
    name: string,
    email: string,
    password: string,
  ) => Promise<{ error: ApiError | null }>;
  signInWithGoogleIdToken: (
    idToken: string,
  ) => Promise<{ error: ApiError | null }>;
  signOut: () => Promise<void>;
  refreshSession: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

function toApiError(error: unknown): ApiError {
  if (error instanceof Error && error.message) {
    return { code: "REQUEST_FAILED", message: error.message };
  }
  return {
    code: "REQUEST_FAILED",
    message: "Unable to complete authentication request.",
  };
}

// ─── Provider ─────────────────────────────────────────────────────────────────

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(authReducer, { status: "loading" });

  // Bootstrap: load persisted session, then validate it with the server.
  useEffect(() => {
    (async () => {
      const saved = await Storage.getSession();
      if (saved?.access_token) {
        try {
          const res = await api.get<AuthApiResponse>("/auth/mobile/session");
          if (res.session) {
            await Storage.setSession(res.session);
            dispatch({ type: "SET_SESSION", session: res.session });
            return;
          }
        } catch {
          // Network error — still trust the local session if it exists.
          dispatch({ type: "SET_SESSION", session: saved });
          return;
        }
      }
      await Storage.clearSession();
      dispatch({ type: "CLEAR_SESSION" });
    })();
  }, []);

  const signInWithEmail = useCallback(
    async (email: string, password: string) => {
      try {
        const res = await api.post<AuthApiResponse>(
          "/auth/mobile/sign-in/email",
          { email, password },
          { skipAuth: true },
        );
        if (res.session) {
          await Storage.setSession(res.session);
          dispatch({ type: "SET_SESSION", session: res.session });
        }
        return { error: res.error };
      } catch (error) {
        return { error: toApiError(error) };
      }
    },
    [],
  );

  const signUpWithEmail = useCallback(
    async (name: string, email: string, password: string) => {
      try {
        const res = await api.post<AuthApiResponse>(
          "/auth/mobile/sign-up/email",
          { name, email, password },
          { skipAuth: true },
        );
        if (res.session) {
          await Storage.setSession(res.session);
          dispatch({ type: "SET_SESSION", session: res.session });
        }
        return { error: res.error };
      } catch (error) {
        return { error: toApiError(error) };
      }
    },
    [],
  );

  const signInWithGoogleIdToken = useCallback(async (idToken: string) => {
    try {
      const res = await api.post<AuthApiResponse>(
        "/auth/mobile/sign-in/google",
        { idToken },
        { skipAuth: true },
      );
      if (res.session) {
        await Storage.setSession(res.session);
        dispatch({ type: "SET_SESSION", session: res.session });
      }
      return { error: res.error };
    } catch (error) {
      return { error: toApiError(error) };
    }
  }, []);

  const signOut = useCallback(async () => {
    const saved = await Storage.getSession();
    if (saved?.access_token) {
      await api.post("/auth/mobile/sign-out", {}).catch(() => {});
    }
    await Storage.clearSession();
    dispatch({ type: "CLEAR_SESSION" });
  }, []);

  const refreshSession = useCallback(async () => {
    try {
      const res = await api.get<AuthApiResponse>("/auth/mobile/session");
      if (res.session) {
        await Storage.setSession(res.session);
        dispatch({ type: "SET_SESSION", session: res.session });
      } else {
        await Storage.clearSession();
        dispatch({ type: "CLEAR_SESSION" });
      }
    } catch {
      await Storage.clearSession();
      dispatch({ type: "CLEAR_SESSION" });
    }
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status: state.status,
      user: state.status === "authenticated" ? state.session.user : null,
      session: state.status === "authenticated" ? state.session : null,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogleIdToken,
      signOut,
      refreshSession,
    }),
    [
      state,
      signInWithEmail,
      signUpWithEmail,
      signInWithGoogleIdToken,
      signOut,
      refreshSession,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
