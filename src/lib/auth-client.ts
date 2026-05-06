import {
	adminClient,
	inferAdditionalFields,
	magicLinkClient,
	organizationClient,
} from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import type { auth } from "./auth";
import { ac, adminPermissions, userPermissions } from "./permissions";

export const authClient = createAuthClient({
	plugins: [
		inferAdditionalFields<typeof auth>(),
		magicLinkClient(),
		adminClient(),
		organizationClient({
			ac,
			roles: {
				admin: adminPermissions,
				user: userPermissions,
			},
		}),
	],
});

export type Session = typeof authClient.$Infer.Session;
