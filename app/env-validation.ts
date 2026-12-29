import { z } from "zod";

import type { Env } from "./env";

const server = z.object({
	NODE_ENV: z.enum(["development", "test", "production"]),

	API_URL: z.string().min(1).includes("http"),

	TRACKING_ID: z.string().optional(),
	TRACKING_URL: z.string().includes("http").optional(),

	DISABLE_IFRAME: z.string().optional(),
});

const client = z.object({
	NEXT_PUBLIC_LIVE_URL: z.string().min(1).includes("http"),
	API_URL: z.string().min(1).includes("http"),
});

const fullSchema = server.merge(client);

const processEnv = {
	NODE_ENV: process.env.NODE_ENV,

	API_URL: process.env.API_URL,

	TRACKING_ID: process.env.TRACKING_ID,
	TRACKING_URL: process.env.TRACKING_URL,

	DISABLE_IFRAME: process.env.DISABLE_IFRAME,

	NEXT_PUBLIC_LIVE_URL: process.env.NEXT_PUBLIC_LIVE_URL,
};

export function validateEnv(): Env {
	const isServer = typeof window === "undefined";

	const hasEnv = !isServer && window.__ENV !== undefined;

	const syntheticEnv = !hasEnv ? processEnv : window.__ENV;

	const parsedEnv = isServer ? fullSchema.safeParse(syntheticEnv) : client.safeParse(syntheticEnv);

	if (!parsedEnv.success) {
		const error = parsedEnv.error.flatten().fieldErrors;
		console.error("❌ Invalid environment variables:", error);
		throw new Error("Invalid environment variables");
	}

	return new Proxy(parsedEnv.data as Env, {
		get(target, prop) {
			if (typeof prop !== "string") return undefined;

			const isPublic = prop.startsWith("NEXT_PUBLIC_") || prop === "API_URL";

			if (!isServer && !isPublic)
				throw new Error(
					process.env.NODE_ENV === "production"
						? "❌ Attempted to access a server-side environment variable on the client"
						: `❌ Attempted to access server-side environment variable '${prop}' on the client`,
				);

			return target[prop as keyof typeof target];
		},
	});
}
