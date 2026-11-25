import type { ErrorCode } from "./types";

/** Every failure the SDK reports. Branch on `code`, never on `message`. */
export class ApiError extends Error {
  override readonly name = "ApiError";

  constructor(
    readonly status: number,
    readonly code: ErrorCode,
    message: string,
    readonly details?: Record<string, string[]>,
  ) {
    super(message);
  }

  /** 4xx errors are the caller's fault; retrying them won't help. */
  get isClientError(): boolean {
    return this.status >= 400 && this.status < 500;
  }

  /** Worth retrying: no response, a timeout, or the service is down. */
  get isTransient(): boolean {
    return this.code === "network_error" || this.code === "timeout" || this.code === "service_unavailable";
  }
}

export function isApiError(value: unknown): value is ApiError {
  return value instanceof ApiError;
}
