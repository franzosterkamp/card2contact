"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Link from "next/link";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { AuroraButton } from "@/components/ui/aurora-button";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Field, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/trpc/react";

const loginSchema = z.object({
	email: z.email("Bitte geben Sie eine gültige E-Mail-Adresse ein"),
});

type LoginFormData = z.infer<typeof loginSchema>;

export function LoginForm({
	className,
	...props
}: React.ComponentProps<"div">) {
	const [generalError, setGeneralError] = useState<string | null>(null);
	const [magicLinkSent, setMagicLinkSent] = useState(false);

	const signInMutation = api.auth.signInWithMagicLink.useMutation({
		onSuccess: () => {
			setMagicLinkSent(true);
		},
		onError: () => {
			setGeneralError(
				"Der Anmeldelink konnte nicht gesendet werden. Bitte versuchen Sie es erneut.",
			);
		},
	});

	const form = useForm<LoginFormData>({
		resolver: zodResolver(loginSchema),
		defaultValues: {
			email: "",
		},
	});

	function onSubmit(data: LoginFormData) {
		setGeneralError(null);
		signInMutation.mutate({ email: data.email });
	}

	return (
		<div className={cn("flex flex-col gap-6", className)} {...props}>
			<Card>
				<CardHeader className="text-center">
					<CardTitle className="font-sans text-xl">Willkommen</CardTitle>
					<CardDescription>
						{magicLinkSent
							? "Prüfen Sie Ihr E-Mail-Postfach"
							: "Melden Sie sich mit Ihrer E-Mail-Adresse an"}
					</CardDescription>
				</CardHeader>
				<CardContent>
					{magicLinkSent ? (
						<div className="grid gap-4 text-center">
							<div className="rounded-md bg-green-50 p-4 text-green-800 text-sm">
								Ein Anmeldelink wurde an{" "}
								<strong>{form.getValues("email")}</strong> gesendet. Bitte
								prüfen Sie Ihr Postfach und klicken Sie auf den Link.
							</div>
							<Button
								className="w-full"
								onClick={() => {
									setMagicLinkSent(false);
									setGeneralError(null);
								}}
								variant="outline"
							>
								Andere E-Mail verwenden
							</Button>
						</div>
					) : (
						<div className="grid gap-6">
							<form
								className="grid gap-6"
								onSubmit={form.handleSubmit(onSubmit)}
							>
								{generalError && (
									<div className="rounded-md bg-destructive/10 p-3 text-sm">
										{generalError}
									</div>
								)}

								<Controller
									control={form.control}
									name="email"
									render={({ field, fieldState }) => (
										<Field data-invalid={fieldState.invalid}>
											<FieldLabel htmlFor={field.name}>E-Mail</FieldLabel>
											<Input
												{...field}
												aria-invalid={fieldState.invalid}
												disabled={signInMutation.isPending}
												id={field.name}
												placeholder="name@beispiel.de"
												type="email"
											/>
											{fieldState.invalid && (
												<FieldError errors={[fieldState.error]} />
											)}
										</Field>
									)}
								/>

								<AuroraButton
									className="w-full"
									disabled={signInMutation.isPending}
									type="submit"
								>
									{signInMutation.isPending
										? "Wird gesendet..."
										: "Anmeldelink senden"}
								</AuroraButton>
							</form>
						</div>
					)}
				</CardContent>
			</Card>
			<div className="text-balance text-center text-muted-foreground text-xs [&_a]:underline [&_a]:underline-offset-4 [&_a]:hover:text-primary">
				Mit der Anmeldung stimmen Sie unseren{" "}
				{/* 	TODO - ADD correct links to legal pages */}
				<Link href="/">Nutzungsbedingungen</Link> und{" "}
				<Link href="/">Datenschutzrichtlinien</Link> zu.
			</div>
		</div>
	);
}
