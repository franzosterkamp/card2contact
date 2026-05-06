import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach, beforeEach, vi } from "vitest";
import { mockAuthClient } from "./mocks/mock-auth-client";
import { mockTrpcApi } from "./mocks/mock-trpc";

// Mock Better Auth client
vi.mock("@/lib/auth-client", () => ({
	authClient: mockAuthClient,
}));

// Mock tRPC React client
vi.mock("@/trpc/react", () => ({
	api: mockTrpcApi,
}));

// Setup Next.js Router Mock (verfügbar machen, nicht komplett mocken)
vi.mock("next/navigation", async () => {
	const actual = await vi.importActual("next-router-mock");
	return actual;
});

// Cleanup nach jedem Test
afterEach(() => {
	cleanup();
});

// Mocks vor jedem Test zurücksetzen
beforeEach(() => {
	vi.clearAllMocks();
});
