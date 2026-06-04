export type MobileUser = {
  id: string;
  email: string;
  name: string;
  image: string | null;
  balance: number;
  isActive: boolean;
  isAdmin: boolean;
  isOwner: boolean;
  isIdentityVerified: boolean;
  activeUntil: string | null;
  pendingReferralEarnings: number;
  preferredInterestOrder: string[];
};

export type MobileSession = {
  access_token: string;
  refresh_token: null;
  token_type: "bearer";
  expires_in: number;
  user: MobileUser;
};

export type ApiError = {
  code: string;
  message: string;
};

export type AuthApiResponse = {
  session: MobileSession | null;
  error: ApiError | null;
};
