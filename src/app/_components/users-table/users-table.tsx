"use client";

import { keepPreviousData } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useQueryStates } from "nuqs";
import { useEffect, useState } from "react";
import { QueryEmpty, QueryEmptySearch } from "@/components/ui/query-empty";
import { QueryError } from "@/components/ui/query-error";
import { Table, TableBody } from "@/components/ui/table";
import { useDebouncedValue } from "@/hooks/use-debounced-value";
import { api } from "@/trpc/react";
import { UsersTableHeader } from "./users-table-header";
import { UsersTablePagination } from "./users-table-pagination";
import { UsersTableRow } from "./users-table-row";
import {
	type SortColumn,
	usersSearchParams,
} from "./users-table-search-params";
import { UsersTableSkeleton } from "./users-table-skeleton";
import { UsersTableToolbar } from "./users-table-toolbar";

export function UsersTable() {
	const [params, setParams] = useQueryStates(usersSearchParams, {
		history: "push",
		shallow: true,
	});
	const { page, pageSize, sortBy, sortDirection } = params;

	const [searchInput, setSearchInput] = useState(params.search);
	const debouncedSearch = useDebouncedValue(searchInput);

	useEffect(() => {
		setSearchInput(params.search);
	}, [params.search]);

	useEffect(() => {
		if (debouncedSearch !== params.search) {
			void setParams({ search: debouncedSearch, page: 1 });
		}
	}, [debouncedSearch, params.search, setParams]);

	const { data, isPending, isError, error } = api.user.list.useQuery(
		{
			page,
			pageSize,
			sortBy,
			sortDirection,
			search: debouncedSearch || undefined,
		},
		{
			placeholderData: keepPreviousData,
		},
	);

	const handleSort = (column: SortColumn) => {
		if (sortBy === column) {
			void setParams({
				sortDirection: sortDirection === "asc" ? "desc" : "asc",
				page: 1,
			});
		} else {
			void setParams({ sortBy: column, sortDirection: "asc", page: 1 });
		}
	};

	const handlePageSizeChange = (newSize: number) => {
		void setParams({ pageSize: newSize, page: 1 });
	};

	const handlePageChange = (newPage: number) => {
		void setParams({ page: newPage });
	};

	const isEmpty = !isPending && data?.items.length === 0;
	const isEmptyWithoutSearch = isEmpty && !debouncedSearch;
	const isEmptyFromSearch = isEmpty && !!debouncedSearch;

	return (
		<div className="flex flex-col gap-4">
			{!isEmptyWithoutSearch && (
				<UsersTableToolbar
					onSearchChange={setSearchInput}
					search={searchInput}
				/>
			)}

			{isError ? (
				<QueryError entity="Benutzer" message={error?.message} />
			) : isPending || !data ? (
				<UsersTableSkeleton />
			) : isEmptyWithoutSearch ? (
				<QueryEmpty
					description="Erstellen Sie Benutzer, um sie hier zu sehen."
					entity="Benutzer"
					icon={Users}
				/>
			) : isEmptyFromSearch ? (
				<QueryEmptySearch />
			) : (
				<>
					<div className="overflow-hidden rounded-lg border border-border bg-card">
						<Table>
							<UsersTableHeader
								onSort={handleSort}
								sortBy={sortBy}
								sortDirection={sortDirection}
							/>
							<TableBody>
								{data.items.map((user, i) => (
									<UsersTableRow index={i} key={user.id} user={user} />
								))}
							</TableBody>
						</Table>
					</div>

					<UsersTablePagination
						onPageChange={handlePageChange}
						onPageSizeChange={handlePageSizeChange}
						pageSize={pageSize}
						pagination={data.pagination}
					/>
				</>
			)}
		</div>
	);
}
