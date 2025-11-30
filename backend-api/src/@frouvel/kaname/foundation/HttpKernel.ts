/**
 * HTTP Kernel
 *
 * Handles HTTP requests and manages the application lifecycle for web requests.
 * Bootstraps the application and initializes the Elysia server.
 */

import { Elysia } from "elysia";
import { openapi, fromTypes } from "@elysiajs/openapi";
import { Kernel } from "./Kernel";
import type { Bootstrapper } from "./Bootstrapper.interface";
import {
	LoadEnvironmentVariables,
	LoadConfiguration,
	HandleExceptions,
	RegisterProviders,
	BootProviders,
} from "./bootstrappers";
import { AbstractFrourioFrameworkError } from "../error/FrourioFrameworkError";
import { PROBLEM_DETAILS_MEDIA_TYPE } from "../http/ApiResponse";
import { config } from "../config";
import { registerRoutes } from "$/routes";

export class HttpKernel extends Kernel {
	private _elysiaInstance: Elysia<any> | null = null;

	/**
	 * Get the Elysia instance
	 * Used by service providers that need to register routes/plugins
	 */
	getHttpServer(): Elysia<any> {
		if (!this._elysiaInstance) {
			throw new Error("Elysia instance not initialized. Call handle() first.");
		}
		return this._elysiaInstance;
	}

	/**
	 * Get the bootstrappers for HTTP requests
	 */
	protected getBootstrappers(): Array<new () => Bootstrapper> {
		return [
			LoadEnvironmentVariables,
			LoadConfiguration,
			HandleExceptions,
			RegisterProviders,
			BootProviders,
		];
	}

	/**
	 * Initialize and return the Elysia instance
	 */
	async handle(): Promise<Elysia<any>> {
		// Bootstrap the application
		await this.bootstrap();

		// Create Elysia instance if not already created
		if (!this._elysiaInstance) {
			this._elysiaInstance = await this.createElysiaInstance();
			this._app.setHttpInstance(this._elysiaInstance);
		}

		return this._elysiaInstance;
	}

	/**
	 * Create and configure the Elysia instance
	 */
	private async createElysiaInstance(): Promise<Elysia<any>> {
		const env = this._app.environment();
		const appConfig = config("app");

		console.log(`[HttpKernel] Creating Elysia instance in ${env} mode`);

		const server = new Elysia<any>({
			prefix: appConfig?.apiBasePath || "/api",
		}).state("container", this._app) as unknown as Elysia<any>;

		// Register plugins
		await this.registerPlugins(server);

		// Register routes
		registerRoutes(server, this._app);

		// Set up error handler
		this.setupErrorHandler(server);

		console.log("[HttpKernel] Elysia instance configured");
		console.log("[HttpKernel] Application instance attached to Elysia");

		return server;
	}

	/**
	 * Register Elysia plugins
	 */
	private async registerPlugins(app: Elysia<any>): Promise<void> {
		await this.registerOpenAPI(app);

		console.log("[HttpKernel] Plugins registered");
	}
	/**
	 * Register Swagger/OpenAPI documentation
	 */
	private async registerOpenAPI(app: Elysia<any>): Promise<void> {
		const swaggerConfig = config("swagger");
		const appConfig = config("app");

		if (swaggerConfig && swaggerConfig.enabled === false) {
			console.log("[HttpKernel] Swagger is disabled");
			return;
		}

		const tags =
			swaggerConfig?.tagDescriptions &&
			Object.entries(swaggerConfig.tagDescriptions).map(
				([name, description]) => ({ name, description }),
			);

		app.use(
			openapi({
				documentation: {
					info: {
						title: swaggerConfig?.title || appConfig?.name || "API",
						version: swaggerConfig?.version || "1.0.0",
						description: swaggerConfig?.description,
					},
					servers: swaggerConfig?.servers,
					tags,
				},
				path: swaggerConfig?.path || "/api-docs",
				references: fromTypes(),
			}),
		);

		console.log(
			`[HttpKernel] Swagger UI available at ${swaggerConfig?.path || "/api-docs"}`,
		);
	}

	/**
	 * Set up global error handler
	 */
	private setupErrorHandler(app: Elysia<any>): void {
		app.onError(({ error, request, set }) => {
			if (error instanceof AbstractFrourioFrameworkError) {
				console.error({
					error,
					url: request.url,
				});

				set.status = error.httpStatusCode;

				return new Response(JSON.stringify(error.toProblemDetails()), {
					headers: {
						"content-type": PROBLEM_DETAILS_MEDIA_TYPE,
					},
					status: error.httpStatusCode,
				});
			}

			// Let Elysia handle other errors
			return error;
		});
	}
}
