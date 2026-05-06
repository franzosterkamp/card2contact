import { vi } from "vitest";

type MutationCallbacks = {
	onSuccess?: () => void;
	onError?: () => void;
};

export const mockMutate = vi.fn();

let callbacks: MutationCallbacks = {};
let isPendingValue = false;

export const mockTrpcApi = {
	auth: {
		signInWithMagicLink: {
			useMutation: vi.fn((opts?: MutationCallbacks) => {
				if (opts) callbacks = opts;
				return {
					mutate: mockMutate,
					isPending: isPendingValue,
				};
			}),
		},
	},
};

export function mockMutationSuccess() {
	mockMutate.mockImplementation(() => {
		callbacks.onSuccess?.();
	});
}

export function mockMutationError() {
	mockMutate.mockImplementation(() => {
		callbacks.onError?.();
	});
}

export function mockMutationPending() {
	isPendingValue = true;
	mockMutate.mockImplementation(() => {
		// Don't resolve — stays in pending state
	});
}

export function resetTrpcMocks() {
	mockMutate.mockReset();
	callbacks = {};
	isPendingValue = false;
}
