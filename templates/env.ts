// Standar BAB A.1, BAB C.3, & BAB D.3 MASTER_SOP.md
// Sentralisasi validasi server environment variables dengan Booting Crash Guard.
// DILARANG menggunakan prefix NEXT_PUBLIC_ untuk secret key apa pun.

function getRequiredEnv(key: string): string {
  const value = process.env[key];
  if (!value) {
    throw new Error(`[CRASH GUARD] Variabel ENV wajib "${key}" belum diisi di .env!`);
  }
  return value;
}

export const ENV = {
  NODE_ENV: process.env.NODE_ENV || "development",
  DATABASE_URL: getRequiredEnv("DATABASE_URL"),
  CLOUDINARY_URL: getRequiredEnv("CLOUDINARY_URL"),
  MAYAR_API_KEY: getRequiredEnv("MAYAR_API_KEY"),
  MAYAR_WEBHOOK_SECRET: getRequiredEnv("MAYAR_WEBHOOK_SECRET"),
  CRON_SECRET: getRequiredEnv("CRON_SECRET"),
} as const;
