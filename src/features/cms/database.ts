import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";

export async function withDatabase<T>(
  connectionString: string,
  operation: (db: PrismaClient) => Promise<T>,
): Promise<T> {
  const db = new PrismaClient({
    adapter: new PrismaPg({
      connectionString,
      max: 1,
      connectionTimeoutMillis: 3000,
    }),
  });
  try {
    return await operation(db);
  } finally {
    await db.$disconnect();
  }
}
