import { AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

type QueryErrorProps = {
	entity?: string;
	message?: string;
	className?: string;
};

export function QueryError({ entity, message, className }: QueryErrorProps) {
	const label = entity
		? `${entity} konnten nicht geladen werden`
		: "Daten konnten nicht geladen werden";

	return (
		<div
			className={cn(
				"flex flex-col items-center justify-center gap-3 rounded-lg border border-dashed border-destructive/50 bg-destructive/5 py-16",
				className,
			)}
		>
			<AlertCircle className="size-10 text-destructive/50" />
			<div className="text-center">
				<p className="font-medium text-destructive">{label}</p>
				{message && (
					<p className="text-muted-foreground text-sm">{message}</p>
				)}
			</div>
		</div>
	);
}

type QueryErrorInlineProps = {
	entity?: string;
	message?: string;
	className?: string;
};

export function QueryErrorInline({
	entity,
	message,
	className,
}: QueryErrorInlineProps) {
	let text: string;
	if (entity && message) {
		text = `${entity} konnten nicht geladen werden: ${message}`;
	} else if (entity) {
		text = `${entity} konnten nicht geladen werden`;
	} else if (message) {
		text = message;
	} else {
		text = "Daten konnten nicht geladen werden";
	}

	return (
		<div
			className={cn(
				"flex items-center gap-2 rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive",
				className,
			)}
		>
			<AlertCircle className="size-4 shrink-0" />
			<span className="flex-1">{text}</span>
		</div>
	);
}
