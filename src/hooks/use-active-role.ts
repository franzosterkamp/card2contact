import { authClient } from "@/lib/auth-client";

export function useUser() {
	const { data: session, isPending } = authClient.useSession();
	const { data } = authClient.useActiveMemberRole();

	const isSuperadmin = session?.user.role === "superadmin";
	const isAdmin = data?.role === "admin" || isSuperadmin;

	return {
		user: session?.user,
		isPending,
		isAdmin,
		isSuperadmin,
	};
}
