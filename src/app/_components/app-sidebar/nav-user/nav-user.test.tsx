import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
	mockAuthClient,
	mockAuthenticatedSession,
	mockNoSession,
	mockPendingSession,
	resetAuthMocks,
} from "@/test/mocks/mock-auth-client";
import { NavUser } from "./nav-user";

// Mock tRPC api
const { mockInvalidate } = vi.hoisted(() => ({
	mockInvalidate: vi.fn(),
}));

vi.mock("@/trpc/react", () => ({
	api: {
		useUtils: () => ({
			invalidate: mockInvalidate,
		}),
	},
}));

// Mock sidebar context to avoid needing SidebarProvider
vi.mock("@/components/ui/sidebar", () => ({
	useSidebar: () => ({ isMobile: false }),
	SidebarMenu: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
	SidebarMenuItem: ({ children }: { children: React.ReactNode }) => (
		<div>{children}</div>
	),
	SidebarMenuButton: ({
		children,
		...props
	}: {
		children: React.ReactNode;
	} & React.ButtonHTMLAttributes<HTMLButtonElement>) => (
		<button type="button" {...props}>
			{children}
		</button>
	),
}));

describe("NavUser", () => {
	beforeEach(() => {
		resetAuthMocks();
		mockInvalidate.mockReset();
	});

	describe("Loading State", () => {
		it("should render skeleton placeholders while session is loading", () => {
			mockPendingSession();
			const { container } = render(<NavUser />);

			const skeletons = container.querySelectorAll('[data-slot="skeleton"]');
			expect(skeletons.length).toBeGreaterThan(0);
		});

		it("should not render user info while loading", () => {
			mockPendingSession();
			render(<NavUser />);

			expect(screen.queryByText("Max Mustermann")).not.toBeInTheDocument();
		});
	});

	describe("No Session", () => {
		it("should render nothing when there is no session", () => {
			mockNoSession();
			const { container } = render(<NavUser />);

			expect(container.innerHTML).toBe("");
		});
	});

	describe("Authenticated User", () => {
		it("should display user name and email", () => {
			mockAuthenticatedSession();
			render(<NavUser />);

			expect(screen.getByText("Max Mustermann")).toBeInTheDocument();
			expect(screen.getByText("max@example.com")).toBeInTheDocument();
		});

		it("should show initials in avatar fallback", () => {
			mockAuthenticatedSession();
			render(<NavUser />);

			expect(screen.getByText("MM")).toBeInTheDocument();
		});

		it("should fall back to email as display name when name is null", () => {
			mockAuthenticatedSession({ name: null as unknown as string });
			render(<NavUser />);

			const emailElements = screen.getAllByText("max@example.com");
			expect(emailElements.length).toBeGreaterThan(0);
		});

		it("should compute initials correctly for single name", () => {
			mockAuthenticatedSession({ name: "Admin" });
			render(<NavUser />);

			expect(screen.getByText("A")).toBeInTheDocument();
		});
	});

	describe("Dropdown Interaction", () => {
		it("should open dropdown with menu items on click", async () => {
			mockAuthenticatedSession();
			const user = userEvent.setup();
			render(<NavUser />);

			const trigger = screen.getByText("Max Mustermann").closest("button");
			expect(trigger).toBeInTheDocument();
			await user.click(trigger as HTMLElement);

			await waitFor(() => {
				expect(screen.getByText("Einstellungen")).toBeInTheDocument();
				expect(screen.getByText("Abmelden")).toBeInTheDocument();
			});
		});
	});

	describe("Organization Switcher", () => {
		it("should render org switcher for superadmin with organizations", async () => {
			mockAuthenticatedSession({ role: "superadmin" });
			mockAuthClient.useListOrganizations.mockReturnValue({
				data: [
					{ id: "org-1", name: "Org A", slug: "org-a", createdAt: new Date() },
					{ id: "org-2", name: "Org B", slug: "org-b", createdAt: new Date() },
				],
				error: null,
			});

			const user = userEvent.setup();
			render(<NavUser />);

			const trigger = screen.getByText("Max Mustermann").closest("button");
			await user.click(trigger as HTMLElement);

			await waitFor(() => {
				expect(screen.getByText("Organisationen")).toBeInTheDocument();
				expect(screen.getByText("Org A")).toBeInTheDocument();
				expect(screen.getByText("Org B")).toBeInTheDocument();
			});
		});

		it("should not render org switcher for regular user", async () => {
			mockAuthenticatedSession({ role: "user" });

			const user = userEvent.setup();
			render(<NavUser />);

			const trigger = screen.getByText("Max Mustermann").closest("button");
			await user.click(trigger as HTMLElement);

			await waitFor(() => {
				expect(screen.getByText("Einstellungen")).toBeInTheDocument();
			});

			expect(screen.queryByText("Organisationen")).not.toBeInTheDocument();
		});

		it("should not render org switcher for user without role", async () => {
			mockAuthenticatedSession();

			const user = userEvent.setup();
			render(<NavUser />);

			const trigger = screen.getByText("Max Mustermann").closest("button");
			await user.click(trigger as HTMLElement);

			await waitFor(() => {
				expect(screen.getByText("Einstellungen")).toBeInTheDocument();
			});

			expect(screen.queryByText("Organisationen")).not.toBeInTheDocument();
		});
	});

	describe("Sign Out", () => {
		it("should call authClient.signOut when clicking Abmelden", async () => {
			mockAuthenticatedSession();
			mockAuthClient.signOut.mockResolvedValue({});
			const user = userEvent.setup();
			render(<NavUser />);

			// Open dropdown
			const trigger = screen.getByText("Max Mustermann").closest("button");
			await user.click(trigger as HTMLElement);

			await waitFor(() => {
				expect(screen.getByText("Abmelden")).toBeInTheDocument();
			});

			// Click sign out
			await user.click(screen.getByText("Abmelden"));

			await waitFor(() => {
				expect(mockAuthClient.signOut).toHaveBeenCalledWith({
					fetchOptions: {
						onSuccess: expect.any(Function),
					},
				});
			});
		});
	});
});
