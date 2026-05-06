"use client";

import { Button } from "@/components/ui/button";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";

type PaginationInfo = {
	page: number;
	pageSize: number;
	totalCount: number;
	totalPages: number;
};

type UsersTablePaginationProps = {
	pagination: PaginationInfo;
	pageSize: number;
	onPageChange: (page: number) => void;
	onPageSizeChange: (size: number) => void;
};

const PAGE_SIZE_OPTIONS = [25, 50, 100];

export function UsersTablePagination({
	pagination,
	pageSize,
	onPageChange,
	onPageSizeChange,
}: UsersTablePaginationProps) {
	const { page, totalCount, totalPages } = pagination;
	const from = (page - 1) * pageSize + 1;
	const to = Math.min(page * pageSize, totalCount);

	return (
		<div className="flex items-center justify-between">
			<p className="text-muted-foreground text-xs">
				{from}–{to} von {totalCount}
			</p>

			<div className="flex items-center gap-2">
				<Select
					onValueChange={(v) => onPageSizeChange(Number(v))}
					value={String(pageSize)}
				>
					<SelectTrigger className="w-[80px] text-xs" size="sm">
						<SelectValue />
					</SelectTrigger>
					<SelectContent>
						{PAGE_SIZE_OPTIONS.map((size) => (
							<SelectItem key={size} value={String(size)}>
								{size}
							</SelectItem>
						))}
					</SelectContent>
				</Select>

				<div className="flex items-center gap-1">
					<Button
						className="h-7 px-2 text-xs"
						disabled={page <= 1}
						onClick={() => onPageChange(page - 1)}
						size="sm"
						variant="outline"
					>
						Zurück
					</Button>
					<span className="px-2 text-muted-foreground text-xs">
						{page} / {totalPages}
					</span>
					<Button
						className="h-7 px-2 text-xs"
						disabled={page >= totalPages}
						onClick={() => onPageChange(page + 1)}
						size="sm"
						variant="outline"
					>
						Weiter
					</Button>
				</div>
			</div>
		</div>
	);
}
