import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import { auth } from "@/lib/auth";

const AUTH_ROUTES = ["/auth/login", "/auth/magic-verify"];

export async function proxy(request: NextRequest) {
	const { pathname } = request.nextUrl;

	const session = await auth.api.getSession({ headers: request.headers });
	const isLoggedIn = !!session?.user;
	const isAuthRoute = AUTH_ROUTES.includes(pathname);

	if (isLoggedIn && pathname === "/auth/login") {
		console.info("User is already logged in, redirecting to home page");
		return NextResponse.redirect(new URL("/dashboard", request.url));
	}

	if (!isLoggedIn && !isAuthRoute) {
		console.info(
			"User is not logged in and it is not a public route, redirecting to login page, illegal path:",
			{ pathname },
		);
		const loginUrl = new URL("/auth/login", request.url);
		loginUrl.searchParams.set("callbackUrl", pathname);
		return NextResponse.redirect(loginUrl);
	}

	return NextResponse.next();
}

export const config = {
	matcher: [
		/*
		 * Match all request paths except:
		 * - _next/static (static files)
		 * - _next/image (image optimization files)
		 * - favicon.ico, sitemap.xml, robots.txt (metadata files)
		 */
		"/((?!_next/static|_next/image|api/*|favicon.ico|sitemap.xml|robots.txt).*)",
	],
};
