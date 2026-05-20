import { buildApp } from './app.js';
import { env } from './config/env.js';
import { startCronScheduler } from './cron/scheduler.js';
import { prisma } from './prisma/client.js';

async function main() {
  const app = await buildApp();

  startCronScheduler();

  const shutdown = async () => {
    await app.close();
    await prisma.$disconnect();
    process.exit(0);
  };

  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);

  await app.listen({ port: env.PORT, host: '0.0.0.0' });
  console.log(`API listening on http://localhost:${env.PORT}`);
}

main().catch(async (err) => {
  console.error(err);
  await prisma.$disconnect();
  process.exit(1);
});
