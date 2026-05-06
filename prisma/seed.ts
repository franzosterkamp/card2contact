import { env } from "@/env";
import { db } from "@/server/db";
import { UserRole } from "../generated/prisma/client";

async function main() {
	// Alle Daten löschen (Reihenfolge beachtet Foreign Keys)
	console.info("Lösche alle bestehenden Daten...");
	await db.$transaction([
		db.invitation.deleteMany(),
		db.member.deleteMany(),
		db.session.deleteMany(),
		db.account.deleteMany(),
		db.verification.deleteMany(),
		db.user.deleteMany(),
		db.organization.deleteMany(),
	]);
	console.info("Alle Daten gelöscht.");

	const seedUsers = env.SEED_USERS.split(",");

	if (seedUsers.length === 0) {
		console.info("SEED_USERS not set in .env, skipping user seeding");
		return;
	}

	console.info(`Seeding ${seedUsers.length} user(s)...`);

	const organization = await db.organization.create({
		data: {
			id: crypto.randomUUID(),
			name: "Default Organization",
			slug: "default-org",
		},
	});

	for (const email of seedUsers) {
		const name = (email.split("@")[0] ?? email)
			.split(".")
			.map((part) => part.charAt(0).toUpperCase() + part.slice(1))
			.join(" ");

		const user = await db.user.create({
			data: {
				email,
				name,
				emailVerified: false,
				role: UserRole.superadmin,
			},
		});

		await db.member.create({
			data: {
				id: crypto.randomUUID(),
				userId: user.id,
				organizationId: organization.id,
				role: "admin",
			},
		});

		console.info(`Created user: ${user.name}`);
	}

	console.info("Seeding completed");
}

main()
	.catch((error) => {
		console.error("Seed error:", error);
		process.exit(1);
	})
	.finally(async () => {
		await db.$disconnect();
	});
