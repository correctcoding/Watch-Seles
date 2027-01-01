// Validates environment variables with Zod. Fails fast with a clear message
// instead of crashing somewhere deep in the app.
import { z } from "zod";

const serverEnvSchema = z.object({
  MONGODB_URI: z
    .string()
    .min(10, "MONGODB_URI is missing. Dev: run `npm run dev:db` and copy the URI to .env.local. Production: use your MongoDB Atlas connection string."),
  AUTH_SECRET: z
    .string()
    .min(16, "AUTH_SECRET is missing. Generate one with: openssl rand -base64 32"),
  NEXT_PUBLIC_SITE_URL: z.string().optional(),
  // Optional integrations — features switch off when these are empty.
  CLOUDINARY_CLOUD_NAME: z.string().optional(),
  CLOUDINARY_API_KEY: z.string().optional(),
  CLOUDINARY_API_SECRET: z.string().optional(),
  TELEGRAM_BOT_TOKEN: z.string().optional(),
  TELEGRAM_CHAT_ID: z.string().optional(),
  // Gmail SMTP for password-reset emails (Google account → App Passwords).
  SMTP_USER: z.string().optional(),
  SMTP_PASS: z.string().optional(),
});

type ServerEnv = z.infer<typeof serverEnvSchema>;

let cached: ServerEnv | null = null;

export function getEnv(): ServerEnv {
  if (cached) return cached;
  const parsed = serverEnvSchema.safeParse(process.env);
  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((i) => `- ${i.path.join(".")}: ${i.message}`)
      .join("\n");
    throw new Error(`Environment configuration error:\n${issues}`);
  }
  cached = parsed.data;
  return cached;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production" && !process.env.NETLIFY_DEV;
}
