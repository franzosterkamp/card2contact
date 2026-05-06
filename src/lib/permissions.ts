import { createAccessControl } from "better-auth/plugins/access";
import {
	adminAc,
	defaultStatements,
} from "better-auth/plugins/organization/access";

const statement = {
	...defaultStatements,
	user: ["create", "list", "delete"],
} as const;

export const ac = createAccessControl(statement);

export const adminPermissions = ac.newRole({
	user: ["create", "list", "delete"],
	...adminAc.statements,
});

export const userPermissions = ac.newRole({
	user: [],
	member: ["create", "update"],
	organization: [],
});
