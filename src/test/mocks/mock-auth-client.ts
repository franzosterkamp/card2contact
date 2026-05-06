import { vi } from "vitest";

export const mockAuthClient = {
	signIn: {
		magicLink: vi.fn(),
		social: vi.fn(),
	},
	signOut: vi.fn(),
	useSession: vi.fn(),
	useActiveOrganization: vi.fn(),
	useActiveMemberRole: vi.fn(),
	useListOrganizations: vi.fn(),
	organization: {
		create: vi.fn(),
		setActive: vi.fn(),
	},
};

export const resetAuthMocks = () => {
	mockAuthClient.signIn.magicLink.mockReset();
	mockAuthClient.signIn.social.mockReset();
	mockAuthClient.signOut.mockReset();
	mockAuthClient.useSession.mockReset();
	mockAuthClient.useActiveOrganization.mockReset();
	mockAuthClient.useActiveMemberRole.mockReset();
	mockAuthClient.useListOrganizations.mockReset();
	mockAuthClient.organization.create.mockReset();
	mockAuthClient.organization.setActive.mockReset();
};

export const mockPendingSession = () => {
	mockAuthClient.useSession.mockReturnValue({
		isPending: true,
		data: null,
		error: null,
	});
	mockAuthClient.useActiveOrganization.mockReturnValue({
		data: null,
		isPending: true,
	});
	mockAuthClient.useActiveMemberRole.mockReturnValue({
		data: null,
		isPending: true,
	});
	mockAuthClient.useListOrganizations.mockReturnValue({
		data: null,
		error: null,
	});
};

export const mockNoSession = () => {
	mockAuthClient.useSession.mockReturnValue({
		isPending: false,
		data: null,
		error: null,
	});
	mockAuthClient.useActiveOrganization.mockReturnValue({
		data: null,
		isPending: false,
	});
	mockAuthClient.useActiveMemberRole.mockReturnValue({
		data: null,
		isPending: false,
	});
	mockAuthClient.useListOrganizations.mockReturnValue({
		data: null,
		error: null,
	});
};

export const mockAuthenticatedSession = (
	overrides?: Partial<{
		name: string;
		email: string;
		image: string | null;
		role: string;
		memberRole: string;
	}>,
	organizationOverrides?: { id: string; name: string; slug: string } | null,
) => {
	const userRole = overrides?.role;
	// Superadmins are auto-added as admin members to orgs
	const memberRole =
		overrides?.memberRole ??
		(userRole === "superadmin" ? "admin" : (userRole ?? "user"));

	mockAuthClient.useSession.mockReturnValue({
		isPending: false,
		data: {
			user: {
				id: "user-1",
				name: "Max Mustermann",
				email: "max@example.com",
				image: null,
				...overrides,
			},
			session: {
				id: "session-1",
				token: "mock-token",
				activeOrganizationId: organizationOverrides?.id ?? "org-1",
			},
		},
		error: null,
	});
	mockAuthClient.useActiveOrganization.mockReturnValue({
		data: organizationOverrides ?? {
			id: "org-1",
			name: "Test GmbH",
			slug: "test-gmbh",
		},
		isPending: false,
	});
	mockAuthClient.useActiveMemberRole.mockReturnValue({
		data: { role: memberRole },
		isPending: false,
	});
	mockAuthClient.useListOrganizations.mockReturnValue({
		data: null,
		error: null,
	});
};

export const mockSuccessfulAuth = () => {
	mockAuthClient.signIn.magicLink.mockResolvedValue({
		data: { status: true },
		error: null,
	});
};

export const mockFailedAuth = () => {
	mockAuthClient.signIn.magicLink.mockResolvedValue({
		data: null,
		error: { message: "Failed to send magic link" },
	});
};

export const mockAuthError = () => {
	mockAuthClient.signIn.magicLink.mockRejectedValue(new Error("Network error"));
};
