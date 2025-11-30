/**
 * Sentry Service Provider
 *
 * Framework-level service provider that initializes Sentry error monitoring
 * and performance tracking based on configuration.
 */

import type { Application, ServiceProvider } from "../Application";
import * as Sentry from "@sentry/node";
import { nodeProfilingIntegration } from "@sentry/profiling-node";

export class SentryServiceProvider implements ServiceProvider {
	/**
	 * Register Sentry services
	 */
	register(app: Application): void {
		const sentryConfig = this.getSentryConfig(app);

		// Only initialize if enabled and DSN is provided
		if (!sentryConfig?.enabled || !sentryConfig?.dsn) {
			console.log(
				"[SentryServiceProvider] Sentry is disabled or DSN not configured",
			);
			return;
		}

		// Initialize Sentry
		const integrations = [nodeProfilingIntegration()];

		// Add custom integrations if provided in config
		if (sentryConfig.integrations) {
			integrations.push(...sentryConfig.integrations);
		}

		Sentry.init({
			dsn: sentryConfig.dsn,
			environment: sentryConfig.environment,
			release: sentryConfig.release,
			tracesSampleRate: sentryConfig.tracesSampleRate,
			profilesSampleRate: sentryConfig.profilesSampleRate,
			debug: sentryConfig.debug,
			serverName: sentryConfig.serverName,
			attachStacktrace: sentryConfig.attachStacktrace,
			integrations,
			beforeSend: sentryConfig.beforeSend,
			beforeSendTransaction: sentryConfig.beforeSendTransaction,
		});

		// Register Sentry client in container
		app.singleton("sentry", () => Sentry);

		console.log(
			`[SentryServiceProvider] Sentry initialized for environment: ${sentryConfig.environment}`,
		);
	}

	/**
	 * Boot Sentry services
	 *
	 * Sets up Fastify error handlers and request tracing
	 */
	async boot(app: Application): Promise<void> {
		const sentryConfig = this.getSentryConfig(app);

		if (!sentryConfig?.enabled || !sentryConfig?.dsn) {
			return;
		}

		console.log(
			"[SentryServiceProvider] HTTP integration skipped (Elysia integration TODO)",
		);
	}

	/**
	 * Get Sentry configuration from application container
	 */

	private getSentryConfig(app: Application): any {
		try {
			const config = app.make<Record<string, any>>("config");
			return config.sentry;
		} catch {
			// Config not loaded yet (e.g., during bootstrapping or in test environment)
			return null;
		}
	}

	// Elysia integration to be added when available
}
