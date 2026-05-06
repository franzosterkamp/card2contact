/**
 * Format a number, string (Decimal), or null as EUR currency.
 * Uses Intl.NumberFormat with de-DE locale.
 *
 * @example formatEUR(1234.5) => "1.234,50 €"
 * @example formatEUR(null) => "—"
 */
export function formatEUR(value: number | string | null | undefined): string {
	if (value === null || value === undefined) return "\u2014";
	const num = typeof value === "string" ? Number.parseFloat(value) : value;
	if (Number.isNaN(num)) return "\u2014";
	return new Intl.NumberFormat("de-DE", {
		style: "currency",
		currency: "EUR",
	}).format(num);
}

/**
 * Format a Date as a relative time label in German.
 * Returns "gerade eben" for < 1 minute, then relative (e.g. "vor 3 Stunden").
 * Falls back to formatted date for > 30 days.
 */
export function formatRelativeTime(date: Date | string): string {
	const now = new Date();
	const d = typeof date === "string" ? new Date(date) : date;
	const diffMs = now.getTime() - d.getTime();
	const diffSec = Math.floor(diffMs / 1000);
	const diffMin = Math.floor(diffSec / 60);
	const diffHour = Math.floor(diffMin / 60);
	const diffDay = Math.floor(diffHour / 24);

	if (diffMin < 1) return "gerade eben";

	const rtf = new Intl.RelativeTimeFormat("de", { numeric: "auto" });

	if (diffDay > 30) {
		return new Intl.DateTimeFormat("de-DE", {
			day: "2-digit",
			month: "2-digit",
			year: "numeric",
		}).format(d);
	}
	if (diffDay >= 1) return rtf.format(-diffDay, "day");
	if (diffHour >= 1) return rtf.format(-diffHour, "hour");
	return rtf.format(-diffMin, "minute");
}
