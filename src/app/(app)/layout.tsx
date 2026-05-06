import { AppSidebar } from "@/app/_components/app-sidebar/app-sidebar";
import { PageHeader } from "@/app/_components/page-header/page-header";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";

export default function AppRouteLayout({
	children,
}: {
	children: React.ReactNode;
}) {
	return (
		<SidebarProvider>
			<AppSidebar />
			<SidebarInset>
				<PageHeader />
				{children}
			</SidebarInset>
		</SidebarProvider>
	);
}
