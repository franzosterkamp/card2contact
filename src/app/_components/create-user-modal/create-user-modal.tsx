"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import {
	Dialog,
	DialogContent,
	DialogDescription,
	DialogFooter,
	DialogHeader,
	DialogItem,
	DialogTitle,
} from "@/components/ui/dialog";
import {
	Form,
	FormControl,
	FormField,
	FormItem,
	FormLabel,
	FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { QueryErrorInline } from "@/components/ui/query-error";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { authClient } from "@/lib/auth-client";
import { api } from "@/trpc/react";

const createUserSchema = z.object({
	name: z.string().min(1, "Name ist erforderlich"),
	email: z.string().email("Ungültige E-Mail-Adresse"),
	organizationId: z.string().optional(),
});

type CreateUserFormValues = z.infer<typeof createUserSchema>;

type CreateUserModalProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	triggerRef?: React.RefObject<HTMLButtonElement | null>;
};

export function CreateUserModal({
	open,
	onOpenChange,
	triggerRef,
}: CreateUserModalProps) {
	const utils = api.useUtils();
	const session = authClient.useSession();
	const isSuperadmin = session.data?.user.role === "superadmin";

	const { data: organizations, error: organizationsError } =
		authClient.useListOrganizations();

	const form = useForm<CreateUserFormValues>({
		resolver: zodResolver(createUserSchema),
		defaultValues: {
			name: "",
			email: "",
			organizationId: undefined,
		},
	});

	const createUser = api.user.create.useMutation({
		onSuccess: () => {
			void utils.user.list.invalidate();
			form.reset();
			onOpenChange(false);
		},
		onError: (error) => {
			if (error.data?.code === "CONFLICT") {
				form.setError("email", { message: error.message });
			} else {
				form.setError("root", { message: error.message });
			}
		},
	});

	const onSubmit = (values: CreateUserFormValues) => {
		createUser.mutate(values);
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent triggerRef={triggerRef}>
				<DialogItem>
					<DialogHeader>
						<DialogTitle>Benutzer erstellen</DialogTitle>
						<DialogDescription>
							Erstellen Sie einen neuen Benutzer für Ihre Organisation.
						</DialogDescription>
					</DialogHeader>
				</DialogItem>

				<DialogItem>
					<Form {...form}>
						<form
							className="flex flex-col gap-4"
							onSubmit={form.handleSubmit(onSubmit)}
						>
							<FormField
								control={form.control}
								name="name"
								render={({ field }) => (
									<FormItem>
										<FormLabel>Name</FormLabel>
										<FormControl>
											<Input placeholder="Max Mustermann" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<FormField
								control={form.control}
								name="email"
								render={({ field }) => (
									<FormItem>
										<FormLabel>E-Mail</FormLabel>
										<FormControl>
											<Input
												placeholder="max@beispiel.de"
												type="email"
												{...field}
											/>
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							{isSuperadmin && organizationsError && (
								<QueryErrorInline
									entity="Organisationen"
									message={organizationsError?.message}
								/>
							)}

							{isSuperadmin && organizations && (
								<FormField
									control={form.control}
									name="organizationId"
									render={({ field }) => (
										<FormItem>
											<FormLabel>Organisation</FormLabel>
											<Select
												onValueChange={field.onChange}
												value={field.value}
											>
												<FormControl>
													<SelectTrigger className="w-full">
														<SelectValue placeholder="Aktive Organisation" />
													</SelectTrigger>
												</FormControl>
												<SelectContent>
													{organizations.map((org) => (
														<SelectItem key={org.id} value={org.id}>
															{org.name}
														</SelectItem>
													))}
												</SelectContent>
											</Select>
											<FormMessage />
										</FormItem>
									)}
								/>
							)}

							{form.formState.errors.root && (
								<QueryErrorInline
									message={form.formState.errors.root.message}
								/>
							)}

							<DialogFooter>
								<Button
									onClick={() => onOpenChange(false)}
									type="button"
									variant="outline"
								>
									Abbrechen
								</Button>
								<Button disabled={createUser.isPending} type="submit">
									{createUser.isPending && (
										<Loader2
											className="animate-spin"
											data-icon="inline-start"
										/>
									)}
									Erstellen
								</Button>
							</DialogFooter>
						</form>
					</Form>
				</DialogItem>
			</DialogContent>
		</Dialog>
	);
}
