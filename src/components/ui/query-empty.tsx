import { SearchX, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

type QueryEmptyProps = {
	icon: LucideIcon;
	entity: string;
	description?: string;
	className?: string;
};

export function QueryEmpty({
	icon: Icon,
	entity,
	description,
	className,
}: QueryEmptyProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16",
				className,
			)}
		>
			<Icon className="size-10 text-muted-foreground/50" />
			<div className="text-center">
				<p className="font-medium">Keine {entity} vorhanden</p>
				{description && (
					<p className="text-muted-foreground text-sm">{description}</p>
				)}
			</div>
		</div>
	);
}

type QueryEmptySearchProps = {
	className?: string;
};

export function QueryEmptySearch({ className }: QueryEmptySearchProps) {
	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed py-16",
				className,
			)}
		>
			<SearchX className="size-10 text-muted-foreground/50" />
			<div className="text-center">
				<p className="font-medium">Keine Ergebnisse gefunden</p>
				<p className="text-muted-foreground text-sm">
					Versuchen Sie einen anderen Suchbegriff.
				</p>
			</div>
		</div>
	);
}
