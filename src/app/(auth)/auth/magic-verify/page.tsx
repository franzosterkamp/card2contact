"use client";

import { Loader2, ShieldCheck } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useCallback, useState } from "react";
import { AppLogo } from "@/app/_components/app-logo/app-logo";
import { AuroraButton } from "@/components/ui/aurora-button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { authClient } from "@/lib/auth-client";

type VerifyState = "initial" | "loading" | "error";

function MagicVerifyContent() {
	const searchParams = useSearchParams();
	const router = useRouter();
	const token = searchParams.get("token");
	const [state, setState] = useState<VerifyState>(token ? "initial" : "error");
	const [errorMessage, setErrorMessage] = useState(
		token ? "" : "Ungültiger Link. Kein Token gefunden.",
	);

	const handleVerify = useCallback(async () => {
		if (!token) return;
		setState("loading");

		const { error } = await authClient.magicLink.verify({
			query: { token },
		});

		if (error) {
			setState("error");
			setErrorMessage(
				error.message ?? "Der Link ist ungültig oder abgelaufen.",
			);
			return;
		}

		router.push("/dashboard");
	}, [token, router]);

	if (state === "error") {
		return (
			<Card className="w-full max-w-sm text-center">
				<CardHeader className="items-center">
					<ShieldCheck className="mb-2 size-10 text-destructive" />
					<CardTitle className="text-xl">Anmeldung fehlgeschlagen</CardTitle>
					<CardDescription>{errorMessage}</CardDescription>
				</CardHeader>
				<CardContent>
					<a
						className="font-medium text-primary text-sm underline-offset-4 hover:underline"
						href="/auth/login"
					>
						Zurück zur Anmeldung
					</a>
				</CardContent>
			</Card>
		);
	}

	return (
		<Card className="w-full max-w-sm text-center">
			<CardHeader className="items-center">
				<ShieldCheck className="mb-2 size-10 text-primary" />
				<CardTitle className="text-xl">Anmeldung bestätigen</CardTitle>
				<CardDescription>
					Klicken Sie auf den Button, um Ihre Anmeldung abzuschließen.
				</CardDescription>
			</CardHeader>
			<CardContent>
				<AuroraButton
					className="w-full"
					disabled={state === "loading"}
					onClick={handleVerify}
				>
					{state === "loading" ? (
						<>
							<Loader2 className="animate-spin" />
							Wird überprüft…
						</>
					) : (
						"Anmeldung bestätigen"
					)}
				</AuroraButton>
			</CardContent>
		</Card>
	);
}

export default function MagicVerifyPage() {
	return (
		<div className="flex min-h-svh flex-col items-center justify-center gap-6 bg-muted p-6 md:p-10">
			<div className="flex w-full max-w-sm flex-col gap-6">
				<AppLogo />
				<Suspense>
					<MagicVerifyContent />
				</Suspense>
			</div>
		</div>
	);
}
