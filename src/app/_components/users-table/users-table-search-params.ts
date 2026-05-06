import {
	createSearchParamsCache,
	parseAsInteger,
	parseAsString,
	parseAsStringEnum,
} from "nuqs/server";

export const sortColumns = ["name", "email", "createdAt"] as const;

export type SortColumn = (typeof sortColumns)[number];

const sortDirections = ["asc", "desc"] as const;

export type SortDirection = (typeof sortDirections)[number];

export const usersSearchParams = {
	page: parseAsInteger.withDefault(1),
	pageSize: parseAsInteger.withDefault(25),
	sortBy: parseAsStringEnum([...sortColumns]).withDefault("createdAt"),
	sortDirection: parseAsStringEnum([...sortDirections]).withDefault("desc"),
	search: parseAsString.withDefault(""),
};

export const usersSearchParamsCache =
	createSearchParamsCache(usersSearchParams);
