"use client";

import { cn } from "@/lib/utils";

function AuroraButton({
	className,
	children,
	...props
}: React.ComponentProps<"button">) {
	return (
		<button
			className={cn(
				"aurora-button relative inline-flex h-10 items-center justify-center gap-2 rounded-md px-6 text-sm font-medium text-white shadow-md transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
				className,
			)}
			{...props}
		>
			<span className="relative z-10 flex items-center gap-2">
				{children}
			</span>
		</button>
	);
}

export { AuroraButton };
