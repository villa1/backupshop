import { PrismaClient, Prisma } from "@prisma/client";

/**
 * Transaction-safe Prisma client type.
 * Used by dal*Tx functions to accept either the global prisma or a $transaction client.
 */
export type TransactionClient = Prisma.TransactionClient;

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma = globalForPrisma.prisma ?? new PrismaClient();

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
