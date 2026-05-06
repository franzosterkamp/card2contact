import { z } from "zod";
import { auth } from "@/lib/auth";
import { createTRPCRouter, publicProcedure } from "@/server/api/trpc";

export const userAuthRouter = createTRPCRouter({
	signInWithMagicLink: publicProcedure
		.input(z.object({ email: z.email() }))
		.mutation(async ({ ctx, input }) => {
			const user = await ctx.db.user.findUnique({
				where: { email: input.email },
			});

			if (!user) {
				// Return success even if email doesn't exist to prevent email enumeration
				console.info(
					`Attention! Sign in attempt with non-existent email: ${input.email}`,
				);
				return { success: true };
			}

			await auth.api.signInMagicLink({
				body: { email: input.email, callbackURL: "/dashboard" },
				headers: ctx.headers,
			});

			return { success: true };
		}),
});
