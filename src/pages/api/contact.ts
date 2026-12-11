import type { APIRoute } from "astro";
import { CONTACT_TO_EMAIL, RESEND_API_KEY } from "astro:env/server";
import { Resend } from "resend";

export const prerender = false;

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function redirectTo(path: "/thanks" | "/error") {
	return new Response(null, {
		status: 303,
		headers: { Location: path },
	});
}

function readTextField(formData: FormData, name: string) {
	const value = formData.get(name);
	return typeof value === "string" ? value.trim() : "";
}

export const POST: APIRoute = async ({ request, url }) => {
	const origin = request.headers.get("origin");
	if (origin && origin !== url.origin) {
		return new Response("Forbidden", { status: 403 });
	}

	const contentLength = Number(request.headers.get("content-length") ?? 0);
	if (contentLength > 16_384) {
		return redirectTo("/error");
	}

	const contentType = request.headers.get("content-type") ?? "";
	if (
		!contentType.startsWith("application/x-www-form-urlencoded") &&
		!contentType.startsWith("multipart/form-data")
	) {
		return redirectTo("/error");
	}

	const formData = await request.formData();
	if (readTextField(formData, "website")) {
		return redirectTo("/thanks");
	}

	const name = readTextField(formData, "name");
	const email = readTextField(formData, "email");
	const message = readTextField(formData, "message");
	const emailLooksValid = email.length <= 254 && emailPattern.test(email);

	if (
		!name ||
		name.length > 100 ||
		!emailLooksValid ||
		!message ||
		message.length > 2000
	) {
		return redirectTo("/error");
	}

	if (!RESEND_API_KEY?.trim() || !CONTACT_TO_EMAIL?.trim()) {
		console.error("Missing RESEND_API_KEY or CONTACT_TO_EMAIL");
		return redirectTo("/error");
	}

	const resend = new Resend(RESEND_API_KEY);
	const { error } = await resend.emails.send({
		from: "San Carlos City Visitor Guide <onboarding@resend.dev>",
		to: CONTACT_TO_EMAIL,
		replyTo: email,
		subject: "New visitor inquiry — San Carlos City",
		text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
	});

	if (error) {
		console.error("Unable to send visitor inquiry:", error);
		return redirectTo("/error");
	}

	return redirectTo("/thanks");
};
