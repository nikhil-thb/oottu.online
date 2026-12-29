import { PrismaClient } from '@prisma/client';
import { runSeed } from '../src/database/seed-data';

async function main() {
  const prisma = new PrismaClient();
  try {
    await runSeed(prisma);
  } finally {
    await prisma.$disconnect();
  }
}

main().catch((err) => {
  console.error('Prisma seed failed:', err);
  process.exit(1);
});
