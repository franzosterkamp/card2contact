import type { SearchParams } from "nuqs/server";
import { UsersPageContent } from "@/app/_components/users-page-content/users-page-content";
import { usersSearchParamsCache } from "@/app/_components/users-table/users-table-search-params";
import { api, HydrateClient } from "@/trpc/server";

export default async function UsersPage({
	searchParams,
}: {
	searchParams: Promise<SearchParams>;
}) {
	const { page, pageSize, sortBy, sortDirection } =
		await usersSearchParamsCache.parse(searchParams);

	await api.user.list.prefetch({
		page,
		pageSize,
		sortBy,
		sortDirection,
	});

	return (
		<HydrateClient>
			<UsersPageContent />
		</HydrateClient>
	);
}
