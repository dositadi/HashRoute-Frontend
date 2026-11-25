/** A pair of tokens that proves who you are. Where it lives is an infrastructure decision. */
export type SessionTokens = {
  accessToken: string;
  refreshToken: string;
  expiresAt: Date;
};
