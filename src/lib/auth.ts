import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { admin, magicLink, organization } from "better-auth/plugins";
import { env } from "@/env";
import { sendEmail } from "@/lib/email";
import { generateMagicLinkEmail } from "@/lib/email-templates/magic-link";
import { db } from "@/server/db";
import { ac, adminPermissions, userPermissions } from "./permissions";

const DEFAULT_ORGA_SLUG = "default-org";

export const auth = betterAuth({
	baseURL: env.BETTER_AUTH_URL,
	trustedOrigins: [
		env.BETTER_AUTH_URL,
		process.env.VERCEL_URL && `https://${process.env.VERCEL_URL}`,
		process.env.VERCEL_BRANCH_URL && `https://${process.env.VERCEL_BRANCH_URL}`,
		process.env.VERCEL_PROJECT_PRODUCTION_URL &&
			`https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`,
	].filter(Boolean) as string[],
	database: prismaAdapter(db, {
		provider: "postgresql",
	}),
	user: {
		additionalFields: {
			role: {
				type: "string",
				defaultValue: "user",
				input: false,
			},
		},
	},
	databaseHooks: {
		session: {
			create: {
				before: async (session) => {
					if (session.activeOrganizationId) {
						return { data: session };
					}

					const userOrga = await db.organization.findMany({
						where: {
							members: { some: { userId: session.userId } },
						},
					});

					const defaultOrga = await db.organization.findUnique({
						where: {
							slug: DEFAULT_ORGA_SLUG,
						},
					});

					const hasMore = userOrga.length > 1;

					return {
						data: {
							...session,
							activeOrganizationId: hasMore
								? defaultOrga?.id
								: (userOrga[0]?.id ?? null),
						},
					};
				},
			},
		},
	},
	plugins: [
		admin({
			ac,
			admin: adminPermissions,
		}),
		organization({
			ac,
			roles: {
				admin: adminPermissions,
				user: userPermissions,
			},
		}),
		magicLink({
			sendMagicLink: async ({ email, token, url }) => {
				const origin =
					env.BETTER_AUTH_URL?.replace(/\/$/, "") || new URL(url).origin;
				const customUrl = `${origin}/auth/magic-verify?token=${token}`;

				const emailHtml = generateMagicLinkEmail({ url: customUrl });
				await sendEmail({
					to: email,
					subject: "Ihr Anmeldelink",
					html: emailHtml,
					text: `
Hallo,

Sie haben einen Anmeldelink angefordert.

Klicken Sie auf den folgenden Link, um sich anzumelden:
${customUrl}

Dieser Link ist nur einmal verwendbar und läuft in Kürze ab.

Falls Sie diesen Link nicht angefordert haben, ignorieren Sie diese E-Mail.

Mit freundlichen Grüßen
					`.trim(),
				});
			},
		}),
	],
});

export type Session = typeof auth.$Infer.Session;
