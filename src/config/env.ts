import { z } from 'zod';
import 'dotenv/config';

const envSchema = z.object({
  PORT: z.coerce.number().default(3001),
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  DATABASE_URL: z.string().min(1),
  YOUTUBE_API_KEY: z.string().min(1),
  CORS_ORIGIN: z.string().default('http://localhost:3000'),
  ENABLE_CRON: z
    .string()
    .transform((v) => v === 'true')
    .default('false'),
  CRON_SCHEDULE: z.string().default('0 */6 * * *'),
  COLLECTOR_MAX_RESULTS_PER_QUERY: z.coerce.number().default(15),
  RATE_LIMIT_MAX: z.coerce.number().default(100),
  RATE_LIMIT_TIME_WINDOW_MS: z.coerce.number().default(60_000),
});

function parseEnv() {
  const result = envSchema.safeParse(process.env);
  if (!result.success) {
    console.error('Invalid environment variables:', result.error.flatten().fieldErrors);
    process.exit(1);
  }
  return result.data;
}

export const env = parseEnv();
