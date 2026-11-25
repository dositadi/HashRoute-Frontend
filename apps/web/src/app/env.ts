import { z } from "zod";

// Validate build-time config once, at startup, so a bad .env fails loudly instead of at the first request.
const EnvSchema = z.object({
  VITE_API_URL: z
    .url({ protocol: /^https?$/ })
    .default("http://localhost:8080")
    .transform((url) => url.replace(/\/+$/, "")),
});

export const env = EnvSchema.parse(import.meta.env);
