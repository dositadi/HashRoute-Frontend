import { z } from "zod";

const httpUrl = z.url({ protocol: /^https?$/ }).transform((url) => url.replace(/\/+$/, ""));

// Validate build-time config once, at startup, so a bad .env fails loudly instead of at the first request.
const EnvSchema = z.object({
  VITE_API_URL: httpUrl.default("https://hashroute.onrender.com"),
  /** Where short links live (the backend's PUBLIC_BASE_URL). Defaults to the API URL, like the backend. */
  VITE_PUBLIC_BASE_URL: httpUrl.optional(),
});

const parsed = EnvSchema.parse(import.meta.env);

export const env = {
  VITE_API_URL: parsed.VITE_API_URL,
  VITE_PUBLIC_BASE_URL: parsed.VITE_PUBLIC_BASE_URL ?? parsed.VITE_API_URL,
};
