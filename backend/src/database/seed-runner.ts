import { PrismaClient } from '@prisma/client';
import { runSeed } from './seed-data';

async function main() {
  const prisma = new PrismaClient();
  try {
    await runSeed(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Seed runner failed:', err);
  process.exit(1);
});
