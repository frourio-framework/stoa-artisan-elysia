import { fromTypes, openapi } from "@elysiajs/openapi";
import { Elysia, t } from "elysia";
import * as z from "zod";

const app = new Elysia({
	prefix: "/api",
})
	.use(
		openapi({
			references: fromTypes(),
			documentation: {
				tags: [{ name: "User", description: "User related endpoints" }],
			},
			mapJsonSchema: {
				zod: z.toJSONSchema,
			},
		}),
	)
	.get("/", () => "Hello Elysia")
	.get("/health", () => "ok")
	.get("/user/:id", ({ params: { id } }) => id, {
		params: t.Object({
			id: t.String(),
		}),
		detail: {
			tags: ["User"],
			summary: "Get user by ID",
			description: "Returns the user information for the given user ID.",
		},
	})
	.post("/form", ({ body }) => body, {
		body: t.Object({
			name: t.String(),
			age: t.Number(),
		}),
	})
	.listen(55001);

console.log(
	`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
