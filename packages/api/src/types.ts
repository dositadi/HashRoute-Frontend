// Wire types: exactly what the HashRoute API sends and receives.
// Source of truth: HashRoute README → "API reference". Dates are RFC 3339 strings.

export type Token = {
  access_token: string;
  refresh_token: string;
  expires_at: string;
};

export type Profile = {
  id: string;
  name: string;
  email: string;
  created_at: string;
};

export type LinkStatus = "active" | "expired";

export type Link = {
  id: string;
  short_code: string;
  short_url: string;
  original_url: string;
  status: LinkStatus;
  created_at: string;
  expires_at: string | null;
};

export type RegisterPayload = { name: string; email: string; password: string };
export type Registered = { id: string; created_at: string };
export type LoginPayload = { email: string; password: string };
export type CreateLinkPayload = { url: string };
export type Health = { status: "ok" };

export type ErrorBody = {
  code: ErrorCode;
  message: string;
  details?: Record<string, string[]>;
};

export type ErrorCode =
  | "validation_failed"
  | "invalid_body"
  | "unsupported_media_type"
  | "invalid_credentials"
  | "email_taken"
  | "missing_token"
  | "invalid_token"
  | "token_expired"
  | "invalid_url"
  | "invalid_id"
  | "invalid_status"
  | "not_found"
  | "method_not_allowed"
  | "timeout"
  | "service_unavailable"
  | "internal_error"
  | "network_error"; // client-only: the request never got a response
