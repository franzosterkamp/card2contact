import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it } from "vitest";
import { resetAuthMocks } from "@/test/mocks/mock-auth-client";
import {
	mockMutate,
	mockMutationError,
	mockMutationPending,
	mockMutationSuccess,
	resetTrpcMocks,
} from "@/test/mocks/mock-trpc";
import { LoginForm } from "./login-form";

describe("LoginForm", () => {
	beforeEach(() => {
		resetAuthMocks();
		resetTrpcMocks();
	});

	describe("Rendering", () => {
		it("should render the login form with email field", () => {
			render(<LoginForm />);

			expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
			expect(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			).toBeInTheDocument();
		});

		it("should have empty email field initially", () => {
			render(<LoginForm />);

			expect(screen.getByLabelText(/e-mail/i)).toHaveValue("");
		});

		it("should not show error messages initially", () => {
			render(<LoginForm />);

			expect(
				screen.queryByText(/bitte geben sie eine gültige e-mail-adresse ein/i),
			).not.toBeInTheDocument();
			expect(
				screen.queryByText(/der anmeldelink konnte nicht gesendet werden/i),
			).not.toBeInTheDocument();
		});

		it("should not have a password field", () => {
			render(<LoginForm />);

			expect(screen.queryByLabelText(/passwort/i)).not.toBeInTheDocument();
		});
	});

	describe("Client-side Validation", () => {
		it("should prevent submission with invalid email format", async () => {
			const user = userEvent.setup();
			render(<LoginForm />);

			const emailInput = screen.getByLabelText(/e-mail/i);
			const submitButton = screen.getByRole("button", {
				name: /anmeldelink senden/i,
			});

			await user.type(emailInput, "notanemail");
			await user.click(submitButton);

			expect(mockMutate).not.toHaveBeenCalled();
		});

		it("should show error for empty email", async () => {
			const user = userEvent.setup();
			render(<LoginForm />);

			const submitButton = screen.getByRole("button", {
				name: /anmeldelink senden/i,
			});
			await user.click(submitButton);

			await waitFor(() => {
				expect(
					screen.getByText(/bitte geben sie eine gültige e-mail-adresse ein/i),
				).toBeInTheDocument();
			});

			expect(mockMutate).not.toHaveBeenCalled();
		});
	});

	describe("Form Submission - Success", () => {
		it("should send magic link and show success message", async () => {
			mockMutationSuccess();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(mockMutate).toHaveBeenCalledWith({
					email: "test@example.com",
				});
			});

			await waitFor(() => {
				expect(
					screen.getByText(/ein anmeldelink wurde an/i),
				).toBeInTheDocument();
				expect(screen.getByText("test@example.com")).toBeInTheDocument();
			});
		});

		it("should allow switching to a different email after success", async () => {
			mockMutationSuccess();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.getByText(/ein anmeldelink wurde an/i),
				).toBeInTheDocument();
			});

			await user.click(
				screen.getByRole("button", { name: /andere e-mail verwenden/i }),
			);

			expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
			expect(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			).toBeInTheDocument();
		});
	});

	describe("Form Submission - Errors", () => {
		it("should show error message when mutation fails", async () => {
			mockMutationError();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.getByText(/der anmeldelink konnte nicht gesendet werden/i),
				).toBeInTheDocument();
			});
		});

		it("should clear error message on retry submission", async () => {
			mockMutationError();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.getByText(/der anmeldelink konnte nicht gesendet werden/i),
				).toBeInTheDocument();
			});

			mockMutationSuccess();

			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.queryByText(/der anmeldelink konnte nicht gesendet werden/i),
				).not.toBeInTheDocument();
			});
		});
	});

	describe("Loading States", () => {
		it("should show loading UI when mutation is pending", () => {
			mockMutationPending();
			render(<LoginForm />);

			expect(
				screen.getByRole("button", { name: /wird gesendet/i }),
			).toBeDisabled();
			expect(screen.getByLabelText(/e-mail/i)).toBeDisabled();
		});

		it("should re-enable form after mutation error", async () => {
			mockMutationError();
			const user = userEvent.setup();
			render(<LoginForm />);

			const submitButton = screen.getByRole("button", {
				name: /anmeldelink senden/i,
			});

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(submitButton);

			await waitFor(() => {
				expect(
					screen.getByText(/der anmeldelink konnte nicht gesendet werden/i),
				).toBeInTheDocument();
			});

			expect(submitButton).not.toBeDisabled();
			expect(screen.getByLabelText(/e-mail/i)).not.toBeDisabled();
		});
	});

	describe("Accessibility", () => {
		it("should have proper accessibility labels", () => {
			render(<LoginForm />);

			expect(screen.getByLabelText(/e-mail/i)).toBeInTheDocument();
		});

		it("should associate error messages with form fields", async () => {
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.getByText(/bitte geben sie eine gültige e-mail-adresse ein/i),
				).toBeInTheDocument();
			});

			await waitFor(() => {
				const emailInput = screen.getByLabelText(/e-mail/i);
				expect(emailInput).toHaveAttribute("aria-invalid", "true");
			});
		});

		it("should allow form submission via Enter key", async () => {
			mockMutationSuccess();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(
				screen.getByLabelText(/e-mail/i),
				"test@example.com{Enter}",
			);

			await waitFor(() => {
				expect(mockMutate).toHaveBeenCalled();
			});
		});
	});

	describe("Integration", () => {
		it("should complete full magic link journey successfully", async () => {
			mockMutationSuccess();
			const user = userEvent.setup();
			render(<LoginForm />);

			expect(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			).toBeInTheDocument();

			await user.type(screen.getByLabelText(/e-mail/i), "user@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(mockMutate).toHaveBeenCalledWith({
					email: "user@example.com",
				});
			});

			await waitFor(() => {
				expect(
					screen.getByText(/ein anmeldelink wurde an/i),
				).toBeInTheDocument();
			});
		});

		it("should handle mutation failure in user journey", async () => {
			mockMutationError();
			const user = userEvent.setup();
			render(<LoginForm />);

			await user.type(screen.getByLabelText(/e-mail/i), "test@example.com");
			await user.click(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			);

			await waitFor(() => {
				expect(
					screen.getByText(/der anmeldelink konnte nicht gesendet werden/i),
				).toBeInTheDocument();
			});

			expect(
				screen.getByRole("button", { name: /anmeldelink senden/i }),
			).not.toBeDisabled();
		});
	});
});
