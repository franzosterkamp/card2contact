import type { Route } from "next";
import Link from "next/link";
import { cn } from "@/lib/utils";

interface AppLogoProps {
	href?: Route;
	className?: string;
}

export function AppLogo({ href = "/", className }: AppLogoProps) {
	return (
		<Link
			className={cn("flex items-center gap-2 self-center", className)}
			href={href}
		>
			<span className="font-semibold text-lg tracking-tight">
				Agentic Starter
			</span>
		</Link>
	);
}
