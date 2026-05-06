"use client";

import { Search } from "lucide-react";
import { Input } from "@/components/ui/input";

type UsersTableToolbarProps = {
	search: string;
	onSearchChange: (value: string) => void;
};

export function UsersTableToolbar({
	search,
	onSearchChange,
}: UsersTableToolbarProps) {
	return (
		<div className="flex items-center gap-4">
			<div className="relative w-full max-w-sm">
				<Search className="absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
				<Input
					className="pl-9"
					onChange={(e) => onSearchChange(e.target.value)}
					placeholder="Benutzer suchen..."
					value={search}
				/>
			</div>
		</div>
	);
}
