// Public surface of @hashroute/api. Apps import from here only, never from deep paths.
export { type ApiClient, type ClientOptions, createClient } from "./client";
export { ApiError, isApiError } from "./errors";
export type { TokenStore } from "./token-store";
export type {
  CreateLinkPayload,
  ErrorBody,
  ErrorCode,
  Health,
  Link,
  LinkStatus,
  LoginPayload,
  Profile,
  Registered,
  RegisterPayload,
  Token,
} from "./types";
