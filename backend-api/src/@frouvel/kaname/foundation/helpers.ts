/**
 * Foundation Helpers
 *
 * Helper functions for accessing framework services in application code.
 */

import type { Elysia } from "elysia";
import type { Application } from "./Application";
import type { PrismaClient } from "@prisma/client";

/**
 * Get the Application instance from Elysia
 *
 * The Application instance is attached to Elysia via `state('container', app)`.
 * This helper provides type-safe access to the container.
 *
 * @param server - The Elysia instance or request context containing `store`
 * @returns The Application container instance
 * @throws Error if Application is not attached to the server
 *
 * @example
 * ```ts
 * import { getApp } from '$/@frouvel/kaname/foundation/helpers';
 *
 * new Elysia().get('/example', ({ store }) => {
 *   const app = getApp({ store });
 *     const prisma = app.make<PrismaClient>('prisma');
 *     // Use prisma...
 * });
 * ```
 */
export function getApp(
	server: Pick<Elysia, "store"> | { store?: any },
): Application {
	const app = server?.store?.container as Application | undefined;

	if (!app) {
		throw new Error(
			"Application instance not found on Elysia. " +
				"Make sure HttpKernel has attached the Application instance via state().",
		);
	}

	return app as Application;
}

/**
 * Get Prisma client from the container
 *
 * Convenience helper to get the database client directly.
 *
 * @param server - The Elysia instance or request context containing `store`
 * @returns PrismaClient instance from the container
 *
 * @example
 * ```ts
 * import { getPrisma } from '$/@frouvel/kaname/foundation/helpers';
 *
 * new Elysia().get('/example', ({ store }) => {
 *   const prisma = getPrisma({ store });
 *   // Use prisma...
 * });
 * ```
 */
export function getPrisma(
	server: Pick<Elysia, "store"> | { store?: any },
): PrismaClient {
	const app = getApp(server);
	return app.make<PrismaClient>("prisma");
}
