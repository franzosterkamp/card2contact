"use client";

import { motion } from "framer-motion";
import { memo } from "react";
import { TableCell } from "@/components/ui/table";
import { formatRelativeTime } from "@/lib/format";

type UserItem = {
	id: string;
	name: string;
	email: string;
	emailVerified: boolean;
	createdAt: Date;
	organization: { id: string; name: string } | null;
};

type UsersTableRowProps = {
	user: UserItem;
	index: number;
};

const ROW_ANIMATION = {
	initial: { opacity: 0, y: 6 },
	animate: { opacity: 1, y: 0 },
};

const STAGGER_DELAY = 0.03;

export const UsersTableRow = memo(function UsersTableRow({
	user,
	index,
}: UsersTableRowProps) {
	return (
		<motion.tr
			animate={ROW_ANIMATION.animate}
			className="border-b last:border-b-0 hover:bg-muted/50"
			initial={ROW_ANIMATION.initial}
			transition={{
				type: "spring",
				stiffness: 300,
				damping: 24,
				delay: index * STAGGER_DELAY,
			}}
		>
			<TableCell className="py-3 font-medium">{user.name}</TableCell>
			<TableCell className="py-3 text-muted-foreground text-sm">
				{user.email}
			</TableCell>
			<TableCell className="py-3 text-sm">
				{user.organization?.name ?? (
					<span className="text-muted-foreground">–</span>
				)}
			</TableCell>
			<TableCell className="py-3 text-muted-foreground text-sm">
				{formatRelativeTime(user.createdAt)}
			</TableCell>
		</motion.tr>
	);
});
