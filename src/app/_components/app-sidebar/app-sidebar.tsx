"use client";

import { Activity, type LucideIcon, Users } from "lucide-react";
import type { Route } from "next";
import type * as React from "react";
import {
	Sidebar,
	SidebarContent,
	SidebarFooter,
	SidebarHeader,
	SidebarMenu,
	SidebarMenuButton,
	SidebarMenuItem,
} from "@/components/ui/sidebar";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useUser } from "@/hooks/use-active-role";
import { AppLogo } from "../app-logo/app-logo";
import { NavMain } from "./nav-main/nav-main";
import { NavUser } from "./nav-user/nav-user";

export type NavItem = {
	title: string;
	url: Route;
	icon: LucideIcon;
	adminOnly?: boolean;
};

const navItems: NavItem[] = [
	{
		title: "Dashboard",
		url: "/dashboard",
		icon: Activity,
	},
	{
		title: "Benutzer",
		url: "/users",
		icon: Users,
		adminOnly: true,
	},
];

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
	const { isAdmin } = useUser();
	const visibleItems = navItems.filter((item) => !item.adminOnly || isAdmin);

	return (
		<TooltipProvider>
			<Sidebar variant="inset" {...props}>
				<SidebarHeader>
					<SidebarMenu>
						<SidebarMenuItem>
							<SidebarMenuButton asChild size="lg">
								<AppLogo />
							</SidebarMenuButton>
						</SidebarMenuItem>
					</SidebarMenu>
				</SidebarHeader>

				<SidebarContent>
					<NavMain items={visibleItems} />
				</SidebarContent>
				<SidebarFooter>
					<NavUser />
				</SidebarFooter>
			</Sidebar>
		</TooltipProvider>
	);
}
