import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import rateLimit from '@fastify/rate-limit';
import Fastify from 'fastify';
import { env } from './config/env.js';
import { agentsRoutes } from './routes/agents.routes.js';
import { healthRoutes } from './routes/health.routes.js';
import { lineupsRoutes } from './routes/lineups.routes.js';
import { mapsRoutes } from './routes/maps.routes.js';

export async function buildApp() {
  const app = Fastify({
    logger: env.NODE_ENV === 'development',
  });

  await app.register(helmet, { contentSecurityPolicy: false });
  await app.register(cors, {
    origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
    methods: ['GET', 'HEAD', 'OPTIONS'],
  });
  await app.register(rateLimit, {
    max: env.RATE_LIMIT_MAX,
    timeWindow: env.RATE_LIMIT_TIME_WINDOW_MS,
  });

  await app.register(healthRoutes);
  await app.register(lineupsRoutes);
  await app.register(agentsRoutes);
  await app.register(mapsRoutes);

  return app;
}
