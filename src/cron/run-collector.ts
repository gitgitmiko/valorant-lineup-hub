import 'dotenv/config';
import { lineupIngestionService } from '../services/ingestion.service.js';
import { prisma } from '../prisma/client.js';

async function main() {
  console.log('Starting manual lineup collector...');
  const summary = await lineupIngestionService.runCollector();
  console.log('Collector summary:', JSON.stringify(summary, null, 2));
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
