import { z } from "zod";

/**
 * Server-side environment validation (SPEC §8/§10).
 * Lazy: only runs when getServerEnv() is called, so `next build` and the
 * placeholder homepage work before any secrets exist.
 */
const serverEnvSchema = z.object({
  PSI_API_KEY: z.string().min(1),
  SUPABASE_URL: z.url(),
  SUPABASE_SECRET_KEY: z.string().min(1),
  SCAN_TOKEN: z.string().min(1),
  APP_URL: z.url(),
});

export type ServerEnv = z.infer<typeof serverEnvSchema>;

type EnvSource = Record<string, string | undefined>;

export function getServerEnv(source: EnvSource = process.env): ServerEnv {
  const missing = Object.keys(serverEnvSchema.shape).filter(
    (key) => !source[key]?.trim(),
  );
  if (missing.length > 0) {
    throw new Error(
      `Missing required environment variables: ${missing.join(", ")}. ` +
        "Copy .env.example to .env.local and fill them in (never commit .env.local).",
    );
  }

  const parsed = serverEnvSchema.safeParse(source);
  if (!parsed.success) {
    const invalid = parsed.error.issues
      .map((issue) => issue.path.join(".") || "unknown")
      .join(", ");
    throw new Error(`Invalid environment variables: ${invalid}.`);
  }
  return parsed.data;
}
