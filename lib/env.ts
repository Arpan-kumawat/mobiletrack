import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),
  MONGODB_URI: z.string().min(1, "MONGODB_URI is required"),
  NEXTAUTH_SECRET: z
    .string()
    .min(32, "NEXTAUTH_SECRET must be at least 32 characters"),
  NEXTAUTH_URL: z.string().url("NEXTAUTH_URL must be a valid URL"),
  CLOUDINARY_CLOUD_NAME: z.string().min(1),
  CLOUDINARY_API_KEY: z.string().min(1),
  CLOUDINARY_API_SECRET: z.string().min(1),
  ADMIN_EMAIL: z.string().email(),
  ADMIN_PASSWORD: z
    .string()
    .min(8, "ADMIN_PASSWORD must be at least 8 characters"),
});

export type ServerEnv = z.infer<typeof envSchema>;

let cached: ServerEnv | null = null;

function isBuildTime(): boolean {
  return process.env.NEXT_PHASE === "phase-production-build";
}

/** Placeholders used only during `next build` — real values required at runtime. */
function buildTimeFallback(): ServerEnv {
  return {
    NODE_ENV: "production",
    MONGODB_URI:
      process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/mobiletrack",
    NEXTAUTH_SECRET:
      process.env.NEXTAUTH_SECRET ??
      "build-time-placeholder-secret-32-characters",
    NEXTAUTH_URL: process.env.NEXTAUTH_URL ?? "http://localhost:3000",
    CLOUDINARY_CLOUD_NAME: process.env.CLOUDINARY_CLOUD_NAME ?? "placeholder",
    CLOUDINARY_API_KEY: process.env.CLOUDINARY_API_KEY ?? "placeholder",
    CLOUDINARY_API_SECRET: process.env.CLOUDINARY_API_SECRET ?? "placeholder",
    ADMIN_EMAIL: process.env.ADMIN_EMAIL ?? "admin@build.local",
    ADMIN_PASSWORD: process.env.ADMIN_PASSWORD ?? "buildpassword",
  };
}

/** Validates required server env vars once per runtime (lazy). */
export function getEnv(): ServerEnv {
  if (cached) return cached;

  if (isBuildTime()) {
    cached = buildTimeFallback();
    return cached;
  }

  const parsed = envSchema.safeParse(process.env);
  if (!parsed.success) {
    const fields = Object.entries(parsed.error.flatten().fieldErrors)
      .map(([k, v]) => `${k}: ${v?.join(", ")}`)
      .join("; ");
    throw new Error(`Invalid environment configuration — ${fields}`);
  }

  cached = parsed.data;
  return cached;
}

export function isProduction(): boolean {
  return process.env.NODE_ENV === "production";
}
