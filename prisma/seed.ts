import { AgentRole, PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const AGENTS: { slug: string; name: string; role: AgentRole }[] = [
  { slug: 'sova', name: 'Sova', role: 'INITIATOR' },
  { slug: 'viper', name: 'Viper', role: 'CONTROLLER' },
  { slug: 'omen', name: 'Omen', role: 'CONTROLLER' },
  { slug: 'brimstone', name: 'Brimstone', role: 'CONTROLLER' },
  { slug: 'jett', name: 'Jett', role: 'DUELIST' },
  { slug: 'sage', name: 'Sage', role: 'SENTINEL' },
  { slug: 'cypher', name: 'Cypher', role: 'SENTINEL' },
  { slug: 'killjoy', name: 'Killjoy', role: 'SENTINEL' },
  { slug: 'kayo', name: 'KAY/O', role: 'INITIATOR' },
  { slug: 'raze', name: 'Raze', role: 'DUELIST' },
  { slug: 'breach', name: 'Breach', role: 'INITIATOR' },
  { slug: 'skye', name: 'Skye', role: 'INITIATOR' },
  { slug: 'harbor', name: 'Harbor', role: 'CONTROLLER' },
  { slug: 'fade', name: 'Fade', role: 'INITIATOR' },
  { slug: 'gekko', name: 'Gekko', role: 'INITIATOR' },
  { slug: 'deadlock', name: 'Deadlock', role: 'SENTINEL' },
  { slug: 'iso', name: 'Iso', role: 'DUELIST' },
  { slug: 'clove', name: 'Clove', role: 'CONTROLLER' },
  { slug: 'neon', name: 'Neon', role: 'DUELIST' },
  { slug: 'yoru', name: 'Yoru', role: 'DUELIST' },
  { slug: 'astra', name: 'Astra', role: 'CONTROLLER' },
  { slug: 'chamber', name: 'Chamber', role: 'SENTINEL' },
  { slug: 'phoenix', name: 'Phoenix', role: 'DUELIST' },
  { slug: 'reyna', name: 'Reyna', role: 'DUELIST' },
];

const MAPS: { slug: string; name: string }[] = [
  { slug: 'ascent', name: 'Ascent' },
  { slug: 'bind', name: 'Bind' },
  { slug: 'haven', name: 'Haven' },
  { slug: 'split', name: 'Split' },
  { slug: 'icebox', name: 'Icebox' },
  { slug: 'breeze', name: 'Breeze' },
  { slug: 'fracture', name: 'Fracture' },
  { slug: 'pearl', name: 'Pearl' },
  { slug: 'lotus', name: 'Lotus' },
  { slug: 'sunset', name: 'Sunset' },
  { slug: 'abyss', name: 'Abyss' },
];

const TAGS = [
  'lineup',
  'post-plant',
  'retake',
  'one-way',
  'crosshair',
  'strategy',
];

async function main() {
  for (const agent of AGENTS) {
    await prisma.agent.upsert({
      where: { slug: agent.slug },
      create: agent,
      update: { name: agent.name, role: agent.role },
    });
  }

  for (const map of MAPS) {
    await prisma.map.upsert({
      where: { slug: map.slug },
      create: map,
      update: { name: map.name },
    });
  }

  for (const slug of TAGS) {
    const name = slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
    await prisma.tag.upsert({
      where: { slug },
      create: { slug, name },
      update: { name },
    });
  }

  console.log(`Seeded ${AGENTS.length} agents, ${MAPS.length} maps, ${TAGS.length} tags`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
