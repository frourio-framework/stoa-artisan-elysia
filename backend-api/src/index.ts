import app from "$/bootstrap/app";
import type { HttpKernel } from "$/@frouvel/kaname/foundation";
import { env } from "$/env";

const kernel = app.make<HttpKernel>("HttpKernel");

kernel
	.handle()
	.then((server) => {
		const listener = server.listen({
			port: env.API_SERVER_PORT,
			hostname: "0.0.0.0",
		});
		console.log(
			`🦊 Elysia is running at 0.0.0.0:${env.API_SERVER_PORT}`,
		);
	})
	.catch((error) => {
		console.error("Failed to start application:", error);
		process.exit(1);
	});
