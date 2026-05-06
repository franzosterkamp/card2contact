"use client";

import {
	Building2,
	Check,
	ChevronsUpDown,
	LogOut,
	Settings,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
	DropdownMenu,
	DropdownMenuContent,
	DropdownMenuGroup,
	DropdownMenuItem,
	DropdownMenuLabel,
	DropdownMenuSeparator,
	DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { QueryErrorInline } from "@/components/ui/query-error";
import {
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
	useSidebar,
} from "@/components/ui/sidebar";
import { Skeleton } from "@/components/ui/skeleton";
import { useUser } from "@/hooks/use-active-role";
import { authClient } from "@/lib/auth-client";
import { api } from "@/trpc/react";

function getInitials(name: string) {
	return name
		.split(" ")
		.map((n) => n[0])
		.join("")
		.toUpperCase()
		.slice(0, 2);
}

export function NavUser() {
	const { isMobile } = useSidebar();
	const router = useRouter();
	const { data: activeOrganization } = authClient.useActiveOrganization();
	const { isAdmin, isPending, user } = useUser();

	const utils = api.useUtils();

	const { data: organizations, error: organizationError } =
		authClient.useListOrganizations();

	if (isPending) {
		return (
			<SidebarMenu>
				<SidebarMenuItem>
					<SidebarMenuButton size="lg">
						<Skeleton className="h-8 w-8 rounded-lg" />
						<div className="grid flex-1 gap-1">
							<Skeleton className="h-3.5 w-24" />
							<Skeleton className="h-3 w-32" />
						</div>
					</SidebarMenuButton>
				</SidebarMenuItem>
			</SidebarMenu>
		);
	}

	if (!user) {
		return null;
	}

	const displayName = user.name ?? user.email;

	return (
		<SidebarMenu>
			<SidebarMenuItem>
				<DropdownMenu>
					<DropdownMenuTrigger asChild>
						<SidebarMenuButton
							className="h-16 p-1 data-[state=open]:bg-sidebar-accent data-[state=open]:text-sidebar-accent-foreground"
							size="lg"
						>
							<Avatar className="h-8 w-8">
								<AvatarImage alt={displayName} src={user.image ?? undefined} />
								<AvatarFallback>{getInitials(displayName)}</AvatarFallback>
							</Avatar>
							<div className="grid flex-1 text-left text-sm leading-tight">
								<span className="truncate font-semibold">{displayName}</span>
								<span className="truncate text-xs">{user.email}</span>
								{activeOrganization && (
									<span className="truncate text-muted-foreground text-xs">
										{activeOrganization.name}
									</span>
								)}
							</div>
							<ChevronsUpDown className="ml-auto size-4" />
						</SidebarMenuButton>
					</DropdownMenuTrigger>
					<DropdownMenuContent
						align="end"
						className="w-[--radix-dropdown-menu-trigger-width] min-w-56 rounded-lg"
						side={isMobile ? "bottom" : "right"}
						sideOffset={4}
					>
						<DropdownMenuLabel className="p-0 font-normal">
							<div className="flex items-center gap-2 p-1 py-1.5 text-left text-sm">
								<Avatar className="h-8 w-8 rounded-lg">
									<AvatarImage
										alt={displayName}
										src={user.image ?? undefined}
									/>
									<AvatarFallback className="rounded-lg">
										{getInitials(displayName)}
									</AvatarFallback>
								</Avatar>
								<div className="grid flex-1 text-left text-sm leading-tight">
									<span className="truncate font-semibold">{displayName}</span>
									<span className="truncate text-xs">{user.email}</span>
									{activeOrganization && (
										<span className="truncate text-muted-foreground text-xs">
											{activeOrganization.name}
										</span>
									)}
								</div>
							</div>
						</DropdownMenuLabel>

						<DropdownMenuSeparator />

						{isAdmin && organizationError && (
							<>
								<div className="px-2 py-1.5">
									<QueryErrorInline
										entity="Organisationen"
										message={organizationError?.message}
									/>
								</div>
								<DropdownMenuSeparator />
							</>
						)}

						{isAdmin && organizations && organizations.length > 0 && (
							<>
								<DropdownMenuLabel>Organisationen</DropdownMenuLabel>
								<DropdownMenuGroup>
									{organizations.map((org) => (
										<DropdownMenuItem
											key={org.id}
											onSelect={async () => {
												await authClient.organization.setActive({
													organizationId: org.id,
												});
												await utils.invalidate();
											}}
										>
											<Building2 />
											<span className="flex-1 truncate">{org.name}</span>
											{activeOrganization?.id === org.id && (
												<Check className="ml-auto" />
											)}
										</DropdownMenuItem>
									))}
								</DropdownMenuGroup>
								<DropdownMenuSeparator />
							</>
						)}

						<DropdownMenuGroup>
							<DropdownMenuItem>
								<Settings />
								Einstellungen
							</DropdownMenuItem>
						</DropdownMenuGroup>

						<DropdownMenuSeparator />

						<DropdownMenuItem
							onSelect={async () => {
								await authClient.signOut({
									fetchOptions: {
										onSuccess: () => router.push("/auth/login"),
									},
								});
							}}
						>
							<LogOut />
							Abmelden
						</DropdownMenuItem>
					</DropdownMenuContent>
				</DropdownMenu>
			</SidebarMenuItem>
		</SidebarMenu>
	);
}
