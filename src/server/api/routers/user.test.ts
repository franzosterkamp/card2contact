import type { inferProcedureInput } from "@trpc/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

// Mock server-only before any server imports
vi.mock("server-only", () => ({}));

import type { AppRouter } from "@/server/api/root";
import { createCaller } from "@/server/api/root";

// Mock Prisma
const mockTx = {
	user: {
		create: vi.fn(),
	},
	member: {
		create: vi.fn(),
	},
};

vi.mock("@/server/db", () => ({
	db: {
		user: {
			findUnique: vi.fn(),
			findMany: vi.fn(),
			count: vi.fn(),
			create: vi.fn(),
		},
		member: {
			findFirst: vi.fn(),
			create: vi.fn(),
			deleteMany: vi.fn(),
		},
		$transaction: vi.fn((fn: (tx: typeof mockTx) => Promise<unknown>) =>
			fn(mockTx),
		),
	},
}));

// Mock Better Auth
vi.mock("@/lib/auth", () => ({
	auth: {
		api: {
			getSession: vi.fn(),
		},
	},
}));

import { db } from "@/server/db";

const mockSession = {
	user: {
		id: "user-1",
		name: "Test User",
		email: "test@example.com",
		emailVerified: true,
		createdAt: new Date(),
		updatedAt: new Date(),
		image: null,
		role: "user",
		banned: false,
		banReason: null,
		banExpires: null,
	},
	session: {
		id: "session-1",
		token: "token-1",
		createdAt: new Date(),
		updatedAt: new Date(),
		expiresAt: new Date(Date.now() + 86400000),
		userId: "user-1",
		ipAddress: null,
		userAgent: null,
		activeOrganizationId: "org-1",
		impersonatedBy: null,
	},
};

const mockSuperadminSession = {
	...mockSession,
	user: {
		...mockSession.user,
		role: "superadmin",
	},
};

const mockSessionWithoutOrg = {
	...mockSession,
	session: {
		...mockSession.session,
		activeOrganizationId: null,
	},
};

function createAuthenticatedCaller() {
	return createCaller({
		db,
		session: mockSession,
		headers: new Headers(),
	});
}

function createSuperadminCaller() {
	return createCaller({
		db,
		session: mockSuperadminSession,
		headers: new Headers(),
	});
}

function createCallerWithoutOrg() {
	return createCaller({
		db,
		session: mockSessionWithoutOrg,
		headers: new Headers(),
	});
}

function createUnauthenticatedCaller() {
	return createCaller({
		db,
		session: null,
		headers: new Headers(),
	});
}

type CreateInput = inferProcedureInput<AppRouter["user"]["create"]>;

describe("userRouter", () => {
	beforeEach(() => {
		vi.clearAllMocks();
		// adminProcedure looks up the member role via findFirst
		vi.mocked(db.member.findFirst).mockResolvedValue({
			role: "admin",
		} as never);
	});

	describe("create", () => {
		const validInput: CreateInput = {
			name: "Neue Person",
			email: "neue@example.com",
		};

		it("should create a user and member successfully", async () => {
			const caller = createAuthenticatedCaller();

			vi.mocked(db.user.findUnique).mockResolvedValue(null);

			const createdUser = {
				id: "new-user-1",
				name: validInput.name,
				email: validInput.email,
				emailVerified: false,
				image: null,
				createdAt: new Date(),
				updatedAt: new Date(),
			};
			vi.mocked(mockTx.user.create).mockResolvedValue(createdUser);
			vi.mocked(mockTx.member.create).mockResolvedValue({
				id: "member-1",
				userId: "new-user-1",
				organizationId: "org-1",
				role: "user",
				createdAt: new Date(),
			});

			const result = await caller.user.create(validInput);

			expect(result).toEqual(createdUser);
			expect(mockTx.user.create).toHaveBeenCalledWith({
				data: {
					name: validInput.name,
					email: validInput.email,
					emailVerified: false,
				},
			});
			expect(mockTx.member.create).toHaveBeenCalledWith({
				data: {
					id: expect.any(String),
					userId: "new-user-1",
					organizationId: "org-1",
					role: "user",
				},
			});
		});

		it("should allow superadmin to bypass member role check", async () => {
			const caller = createSuperadminCaller();

			vi.mocked(db.user.findUnique).mockResolvedValue(null);

			const createdUser = {
				id: "new-user-1",
				name: validInput.name,
				email: validInput.email,
				emailVerified: false,
				image: null,
				createdAt: new Date(),
				updatedAt: new Date(),
			};
			vi.mocked(mockTx.user.create).mockResolvedValue(createdUser);
			vi.mocked(mockTx.member.create).mockResolvedValue({
				id: "member-1",
				userId: "new-user-1",
				organizationId: "org-1",
				role: "user",
				createdAt: new Date(),
			});

			// No member.findFirst mock needed — superadmin bypasses the check
			vi.mocked(db.member.findFirst).mockResolvedValue(null);

			const result = await caller.user.create(validInput);

			expect(result).toEqual(createdUser);
			expect(db.member.findFirst).not.toHaveBeenCalled();
		});

		it("should throw CONFLICT when email already exists", async () => {
			const caller = createAuthenticatedCaller();

			vi.mocked(db.user.findUnique).mockResolvedValue({
				id: "existing-user",
				name: "Existing",
				email: validInput.email,
				emailVerified: true,
				image: null,
				role: "user",
				createdAt: new Date(),
				updatedAt: new Date(),
				banned: false,
				banReason: null,
				banExpires: null,
			});

			await expect(caller.user.create(validInput)).rejects.toMatchObject({
				code: "CONFLICT",
			});
		});

		it("should throw on invalid email", async () => {
			const caller = createAuthenticatedCaller();

			await expect(
				caller.user.create({ ...validInput, email: "not-an-email" }),
			).rejects.toThrow();
		});

		it("should throw on empty name", async () => {
			const caller = createAuthenticatedCaller();

			await expect(
				caller.user.create({ ...validInput, name: "" }),
			).rejects.toThrow();
		});

		it("should throw FORBIDDEN when no active organization", async () => {
			const caller = createCallerWithoutOrg();

			await expect(caller.user.create(validInput)).rejects.toMatchObject({
				code: "FORBIDDEN",
			});
		});

		it("should throw UNAUTHORIZED when not authenticated", async () => {
			const caller = createUnauthenticatedCaller();

			await expect(caller.user.create(validInput)).rejects.toMatchObject({
				code: "UNAUTHORIZED",
			});
		});
	});

	describe("list", () => {
		it("should return paginated users scoped to organization", async () => {
			const caller = createAuthenticatedCaller();

			const mockUsers = [
				{
					id: "user-1",
					name: "User One",
					email: "one@example.com",
					emailVerified: true,
					createdAt: new Date(),
					members: [
						{
							role: "admin",
							organization: { id: "org-1", name: "Test Org" },
						},
					],
				},
				{
					id: "user-2",
					name: "User Two",
					email: "two@example.com",
					emailVerified: false,
					createdAt: new Date(),
					members: [
						{
							role: "user",
							organization: { id: "org-1", name: "Test Org" },
						},
					],
				},
			];

			vi.mocked(db.user.findMany).mockResolvedValue(mockUsers as never);
			vi.mocked(db.user.count).mockResolvedValue(2);

			const result = await caller.user.list({});

			expect(result.items).toEqual([
				expect.objectContaining({
					id: "user-1",
					name: "User One",
					role: "admin",
					organization: { id: "org-1", name: "Test Org" },
				}),
				expect.objectContaining({
					id: "user-2",
					name: "User Two",
					role: "user",
					organization: { id: "org-1", name: "Test Org" },
				}),
			]);
			expect(result.pagination).toEqual({
				page: 1,
				pageSize: 25,
				totalCount: 2,
				totalPages: 1,
			});
			expect(db.user.findMany).toHaveBeenCalledWith({
				where: { members: { some: { organizationId: "org-1" } } },
				select: {
					id: true,
					name: true,
					email: true,
					emailVerified: true,
					createdAt: true,
					members: {
						where: { organizationId: "org-1" },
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
				orderBy: { createdAt: "desc" },
				skip: 0,
				take: 25,
			});
		});

		it("should filter by search term within organization", async () => {
			const caller = createAuthenticatedCaller();

			vi.mocked(db.user.findMany).mockResolvedValue([] as never);
			vi.mocked(db.user.count).mockResolvedValue(0);

			await caller.user.list({ search: "test" });

			expect(db.user.findMany).toHaveBeenCalledWith(
				expect.objectContaining({
					where: {
						members: { some: { organizationId: "org-1" } },
						name: { contains: "test", mode: "insensitive" },
					},
				}),
			);
		});

		it("should return empty items when no users exist", async () => {
			const caller = createAuthenticatedCaller();

			vi.mocked(db.user.findMany).mockResolvedValue([]);
			vi.mocked(db.user.count).mockResolvedValue(0);

			const result = await caller.user.list({});

			expect(result.items).toEqual([]);
			expect(result.pagination.totalCount).toBe(0);
		});

		it("should throw FORBIDDEN when no active organization", async () => {
			const caller = createCallerWithoutOrg();

			await expect(caller.user.list({})).rejects.toMatchObject({
				code: "FORBIDDEN",
			});
		});

		it("should throw UNAUTHORIZED when not authenticated", async () => {
			const caller = createUnauthenticatedCaller();

			await expect(caller.user.list({})).rejects.toMatchObject({
				code: "UNAUTHORIZED",
			});
		});
	});
});
