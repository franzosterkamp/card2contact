import { PrismaNeon } from "@prisma/adapter-neon";
import { env } from "@/env";
import { PrismaClient } from "../../generated/prisma/client";

const connectionString = new URL(env.DATABASE_URL);
if (!connectionString.searchParams.has("sslmode")) {
	connectionString.searchParams.set(
		"sslmode",
		env.NODE_ENV === "production" ? "verify-full" : "require",
	);
}
connectionString.hostname = connectionString.hostname.replace("-pooler", "");

const adapter = new PrismaNeon({
	connectionString: connectionString.toString(),
});

const createPrismaClient = () =>
	new PrismaClient({
		adapter,
		log: env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
	});

const globalForPrisma = globalThis as unknown as {
	prisma: ReturnType<typeof createPrismaClient> | undefined;
};

export const db = globalForPrisma.prisma ?? createPrismaClient();

if (env.NODE_ENV !== "production") globalForPrisma.prisma = db;
