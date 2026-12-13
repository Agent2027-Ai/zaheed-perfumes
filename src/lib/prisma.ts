import { PrismaClient } from "@prisma/client";
import { createMemoryPrisma } from "./memory-db";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

const usePostgres = process.env.USE_POSTGRES_DB === "true";

export const prisma: PrismaClient =
  globalForPrisma.prisma ??
  (usePostgres
    ? new PrismaClient({
        log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
      })
    : (createMemoryPrisma() as unknown as PrismaClient));

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
