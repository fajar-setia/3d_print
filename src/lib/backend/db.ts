import { PrismaPg } from '@prisma/adapter-pg';
import { Prisma, PrismaClient } from './generated/prisma/client';

const globalDb = globalThis as typeof globalThis & { salesPrisma?: PrismaClient };

export class DatabaseError extends Error {
  constructor() {
    super('Kesalahan database');
  }
}

export function safeInteger(value: bigint) {
  const number = Number(value);
  if (!Number.isSafeInteger(number)) throw new DatabaseError();
  return number;
}

export function database() {
  if (!globalDb.salesPrisma) {
    const connectionString = process.env.DATABASE_URL;
    if (!connectionString) throw new DatabaseError();
    const adapter = new PrismaPg({ connectionString, connectionTimeoutMillis: 5000 }, {
      onPoolError: () => console.error('Database pool connection lost'),
    });
    globalDb.salesPrisma = new PrismaClient({ adapter });
  }
  return globalDb.salesPrisma;
}

export type TransactionClient = Prisma.TransactionClient;

export function transaction<T>(
  work: (client: TransactionClient) => Promise<T>,
  mode: 'write' | 'snapshot' = 'write',
) {
  return database().$transaction(async client => {
    if (mode === 'snapshot') await client.$executeRaw`SET TRANSACTION READ ONLY`;
    return work(client);
  }, {
    maxWait: 5000,
    timeout: 15000,
    isolationLevel: mode === 'snapshot'
      ? Prisma.TransactionIsolationLevel.RepeatableRead
      : Prisma.TransactionIsolationLevel.ReadCommitted,
  });
}
