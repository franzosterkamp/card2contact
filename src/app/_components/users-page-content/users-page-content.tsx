"use client";

import { Building2, Plus } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useUser } from "@/hooks/use-active-role";
import { CreateOrganizationModal } from "../create-organization-modal/create-organization-modal";
import { CreateUserModal } from "../create-user-modal/create-user-modal";
import { UsersTable } from "../users-table/users-table";

export function UsersPageContent() {
	const [isUserModalOpen, setIsUserModalOpen] = useState(false);
	const [isOrganizationModalOpen, setIsOrganizationModalOpen] = useState(false);
	const userTriggerRef = useRef<HTMLButtonElement>(null);
	const orgTriggerRef = useRef<HTMLButtonElement>(null);
	const { isSuperadmin } = useUser();

	return (
		<div className="flex flex-col gap-6 p-4">
			<div className="flex items-center justify-between">
				<h1 className="font-semibold text-lg">Benutzer</h1>
				<div className="flex items-center gap-2">
					{isSuperadmin && (
						<Button
							onClick={() => setIsOrganizationModalOpen(true)}
							ref={orgTriggerRef}
							size="sm"
							variant="outline"
						>
							<Building2 data-icon="inline-start" />
							Organisation erstellen
						</Button>
					)}
					<Button
						onClick={() => setIsUserModalOpen(true)}
						ref={userTriggerRef}
						size="sm"
					>
						<Plus data-icon="inline-start" />
						Benutzer erstellen
					</Button>
				</div>
			</div>

			<UsersTable />

			<CreateUserModal
				onOpenChange={setIsUserModalOpen}
				open={isUserModalOpen}
				triggerRef={userTriggerRef}
			/>
			{isSuperadmin && (
				<CreateOrganizationModal
					onOpenChange={setIsOrganizationModalOpen}
					open={isOrganizationModalOpen}
					triggerRef={orgTriggerRef}
				/>
			)}
		</div>
	);
}
