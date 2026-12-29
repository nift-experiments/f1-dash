export const PUBLIC_ENV_KEY = "__ENV";

export type Env = {
	NODE_ENV: "development" | "test" | "production";
	API_URL: string;

	TRACKING_ID?: string;
	TRACKING_URL?: string;

	DISABLE_IFRAME?: string;

	NEXT_PUBLIC_LIVE_URL: string;
};

declare global {
	interface Window {
		[PUBLIC_ENV_KEY]: Env;
	}
}

let env = process.env as unknown as Env;

if (process.env.SKIP_ENV_VALIDATION !== "1") {
	const { validateEnv } = await import("./env-validation");
	env = validateEnv();
}

export { env };
