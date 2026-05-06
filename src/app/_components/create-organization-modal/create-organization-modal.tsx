"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2 } from "lucide-react";
import { useState } from "react";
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
import { useUser } from "@/hooks/use-active-role";
import { authClient } from "@/lib/auth-client";

function generateSlug(name: string): string {
	return name
		.toLowerCase()
		.trim()
		.replace(/[äÄ]/g, "ae")
		.replace(/[öÖ]/g, "oe")
		.replace(/[üÜ]/g, "ue")
		.replace(/ß/g, "ss")
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

const createOrganizationSchema = z.object({
	name: z.string().min(1, "Name ist erforderlich"),
});

type CreateOrganizationFormValues = z.infer<typeof createOrganizationSchema>;

type CreateOrganizationModalProps = {
	open: boolean;
	onOpenChange: (open: boolean) => void;
	triggerRef?: React.RefObject<HTMLButtonElement | null>;
};

export function CreateOrganizationModal({
	open,
	onOpenChange,
	triggerRef,
}: CreateOrganizationModalProps) {
	const [isPending, setIsPending] = useState(false);
	const { user } = useUser();

	const form = useForm<CreateOrganizationFormValues>({
		resolver: zodResolver(createOrganizationSchema),
		defaultValues: {
			name: "",
		},
	});

	const onSubmit = async ({ name }: CreateOrganizationFormValues) => {
		setIsPending(true);
		await authClient.organization.create({
			name,
			slug: generateSlug(name),
			userId: user?.id,
			keepCurrentActiveOrganization: true,
		});
		setIsPending(false);
		onOpenChange(false);
	};

	return (
		<Dialog onOpenChange={onOpenChange} open={open}>
			<DialogContent triggerRef={triggerRef}>
				<DialogItem>
					<DialogHeader>
						<DialogTitle>Organisation erstellen</DialogTitle>
						<DialogDescription>
							Erstellen Sie eine neue Organisation für die Benutzerverwaltung.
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
											<Input placeholder="Organisationsname" {...field} />
										</FormControl>
										<FormMessage />
									</FormItem>
								)}
							/>

							<DialogFooter>
								<Button
									onClick={() => onOpenChange(false)}
									type="button"
									variant="outline"
								>
									Abbrechen
								</Button>
								<Button disabled={isPending} type="submit">
									{isPending && (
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
