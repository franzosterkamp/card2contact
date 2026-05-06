"use client";

import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { TableHead, TableHeader, TableRow } from "@/components/ui/table";
import type { SortColumn, SortDirection } from "./users-table-search-params";

type Column = {
	key: string;
	label: string;
	sortKey?: SortColumn;
};

const COLUMNS: Column[] = [
	{ key: "name", label: "Name", sortKey: "name" },
	{ key: "email", label: "E-Mail", sortKey: "email" },
	{ key: "organization", label: "Organisation" },
	{ key: "createdAt", label: "Erstellt am", sortKey: "createdAt" },
];

type UsersTableHeaderProps = {
	sortBy: SortColumn;
	sortDirection: SortDirection;
	onSort: (column: SortColumn) => void;
};

function SortIcon({
	columnSortKey,
	sortBy,
	sortDirection,
}: {
	columnSortKey: SortColumn;
	sortBy: SortColumn;
	sortDirection: SortDirection;
}) {
	if (sortBy !== columnSortKey) return <ArrowUpDown className="size-3.5" />;
	return sortDirection === "asc" ? (
		<ArrowUp className="size-3.5" />
	) : (
		<ArrowDown className="size-3.5" />
	);
}

export function UsersTableHeader({
	sortBy,
	sortDirection,
	onSort,
}: UsersTableHeaderProps) {
	return (
		<TableHeader>
			<TableRow className="hover:bg-transparent">
				{COLUMNS.map((col) => (
					<TableHead key={col.key}>
						{col.sortKey ? (
							<button
								className="inline-flex items-center gap-1 font-medium text-xs hover:text-foreground"
								onClick={() => onSort(col.sortKey as SortColumn)}
								type="button"
							>
								{col.label}
								<SortIcon
									columnSortKey={col.sortKey}
									sortBy={sortBy}
									sortDirection={sortDirection}
								/>
							</button>
						) : (
							<span className="font-medium text-xs">{col.label}</span>
						)}
					</TableHead>
				))}
			</TableRow>
		</TableHeader>
	);
}
