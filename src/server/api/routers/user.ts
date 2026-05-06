import { TRPCError } from "@trpc/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { adminProcedure, createTRPCRouter } from "@/server/api/trpc";

const createUserInputSchema = z.object({
	name: z.string().min(1).max(255).trim(),
	email: z.string().email().toLowerCase().trim(),
	role: z.enum(["admin", "user"]).default("user"),
	organizationId: z.string().optional(),
});

const sortableColumns = z.enum(["name", "email", "createdAt"]);

const sortDirection = z.enum(["asc", "desc"]);

const listInputSchema = z.object({
	page: z.number().int().min(1).default(1),
	pageSize: z.number().int().min(1).max(100).default(25),
	sortBy: sortableColumns.default("createdAt"),
	sortDirection: sortDirection.default("desc"),
	search: z.string().optional(),
});

export const userRouter = createTRPCRouter({
	create: adminProcedure
		.input(createUserInputSchema)
		.mutation(async ({ ctx, input }) => {
			// Superadmins können eine andere Organisation wählen
			const targetOrgId =
				input.organizationId && ctx.session.user.role === "superadmin"
					? input.organizationId
					: ctx.organizationId;

			// Prüfe ob die Ziel-Organisation existiert
			if (input.organizationId && ctx.session.user.role === "superadmin") {
				const org = await ctx.db.organization.findUnique({
					where: { id: targetOrgId },
				});
				if (!org) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "Die ausgewählte Organisation wurde nicht gefunden.",
					});
				}
			}

			const existingUser = await ctx.db.user.findUnique({
				where: { email: input.email },
			});

			if (existingUser) {
				throw new TRPCError({
					code: "CONFLICT",
					message: "Ein User mit dieser E-Mail existiert bereits.",
				});
			}

			const [user] = await ctx.db.$transaction(async (tx) => {
				const created = await tx.user.create({
					data: {
						name: input.name,
						email: input.email,
						emailVerified: false,
					},
				});

				await tx.member.create({
					data: {
						id: crypto.randomUUID(),
						userId: created.id,
						organizationId: targetOrgId,
						role: input.role,
					},
				});

				return [created] as const;
			});

			return user;
		}),

	list: adminProcedure.input(listInputSchema).query(async ({ ctx, input }) => {
		const { page, pageSize, sortBy, sortDirection, search } = input;
		const skip = (page - 1) * pageSize;

		const isSuperAdmin = ctx.session.user.role === "superadmin";

		const where = {
			members: isSuperAdmin
				? undefined
				: { some: { organizationId: ctx.organizationId } },
			...(search && {
				name: { contains: search, mode: "insensitive" as const },
			}),
		};

		const [items, totalCount] = await Promise.all([
			ctx.db.user.findMany({
				where,
				select: {
					id: true,
					name: true,
					email: true,
					emailVerified: true,
					createdAt: true,
					members: {
						where: { organizationId: ctx.organizationId },
						select: {
							role: true,
							organization: {
								select: {
									id: true,
									name: true,
								},
							},
						},
						take: 1,
					},
				},
				orderBy: { [sortBy]: sortDirection },
				skip,
				take: pageSize,
			}),
			ctx.db.user.count({ where }),
		]);

		return {
			items: items.map(({ members, ...item }) => ({
				...item,
				role: members[0]?.role ?? null,
				organization: members[0]?.organization ?? null,
			})),
			pagination: {
				page,
				pageSize,
				totalCount,
				totalPages: Math.ceil(totalCount / pageSize),
			},
		};
	}),

	delete: adminProcedure
		.input(z.object({ userId: z.string() }))
		.mutation(async ({ ctx, input }) => {
			const member = await ctx.db.member.findFirst({
				where: {
					userId: input.userId,
					organizationId: ctx.organizationId,
				},
			});

			if (!member) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message:
						"Der Benutzer gehört nicht zu dieser Organisation oder existiert nicht.",
				});
			}

			const deletedUser = await auth.api.removeUser({
				body: {
					userId: input.userId,
				},
				headers: await headers(),
			});

			console.info("Nutzer wurde gelöscht:", deletedUser);

			return { success: true };
		}),
});
