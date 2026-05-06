import { Resend } from "resend";
import { env } from "@/env";

export const resend = new Resend(env.RESEND_API_KEY);

export async function sendEmail({
	to,
	subject,
	html,
	text,
}: {
	to: string;
	subject: string;
	html: string;
	text?: string;
}) {
	try {
		const { data, error } = await resend.emails.send({
			from: env.EMAIL_FROM,
			to,
			subject,
			html,
			text,
		});

		if (error) {
			console.error("❌ Failed to send email:", error);
			throw error;
		}

		console.info(`✅ Email sent to ${to}:`, data?.id);
		return data;
	} catch (error) {
		console.error("❌ Failed to send email:", error);
		throw error;
	}
}
