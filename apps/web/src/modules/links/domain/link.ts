export type LinkStatus = "active" | "expired";

/** A short link, as the app thinks about it (camelCase, real Dates), not the wire format. */
export type Link = {
  id: string;
  shortCode: string;
  /** Full short URL, built by the server from PUBLIC_BASE_URL. Never assembled in the client. */
  shortUrl: string;
  originalUrl: string;
  status: LinkStatus;
  createdAt: Date;
  expiresAt: Date | null;
};
