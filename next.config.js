import "./src/env.js";

/** @type {import("next").NextConfig} */
const config = {
	typedRoutes: true,
	async redirects() {
		return [
			{
				source: "/",
				destination: "/dashboard",
				permanent: false,
			},
		];
	},
};

export default config;
