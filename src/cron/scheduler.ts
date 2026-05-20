import cron from 'node-cron';
import { env } from '../config/env.js';
import { lineupIngestionService } from '../services/ingestion.service.js';

export function startCronScheduler(): void {
  if (!env.ENABLE_CRON) {
    console.log('[cron] Disabled (ENABLE_CRON=false)');
    return;
  }

  if (!cron.validate(env.CRON_SCHEDULE)) {
    console.error(`[cron] Invalid schedule: ${env.CRON_SCHEDULE}`);
    return;
  }

  console.log(`[cron] Scheduled: ${env.CRON_SCHEDULE}`);

  cron.schedule(env.CRON_SCHEDULE, async () => {
    console.log('[cron] Starting lineup collection...');
    try {
      const summary = await lineupIngestionService.runCollector();
      console.log('[cron] Complete:', summary);
    } catch (err) {
      console.error('[cron] Failed:', err);
    }
  });
}
