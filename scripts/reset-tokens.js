import "dotenv/config";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const prisma = new PrismaClient({ adapter });

async function main() {
  const result = await prisma.tokenUsage.deleteMany({});
  console.log(`Deleted ${result.count} token usage records`);
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
