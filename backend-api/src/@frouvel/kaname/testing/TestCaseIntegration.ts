import { TestCaseDatabase } from "./TestCaseDatabase";
import type { Elysia } from "elysia";
import app from "$/bootstrap/app";
import type { HttpKernel } from "$/@frouvel/kaname/foundation";
import { config } from "$/@frouvel/kaname/config";

/**
 * TestCaseIntegration provides full integration testing with server and database
 * Automatically starts a test server and manages database lifecycle
 */
export abstract class TestCaseIntegration extends TestCaseDatabase {
	protected declare server: Elysia;
	protected baseURL: string;
	private static testPort: number;

	constructor() {
		super();
		// Defer config access until the application has been bootstrapped
		// (LoadConfiguration bootstrapper binds the config service).
		TestCaseIntegration.testPort = 0;
		this.baseURL = "";
	}

	/**
	 * Start the test server
	 */
	protected async setUpBeforeClass(): Promise<void> {
		await super.setUpBeforeClass();

		const kernel = app.make<HttpKernel>("HttpKernel");
		this.server = await kernel.handle();

		// Configuration is available after kernel bootstrap
		const testingConfig = config("testing.server");
		TestCaseIntegration.testPort = testingConfig.port;
		this.baseURL = `http://${testingConfig.host}:${TestCaseIntegration.testPort}`;

		await this.server.listen({
			port: TestCaseIntegration.testPort,
			hostname: testingConfig.host,
		});
	}

	/**
	 * Close the test server
	 */
	protected async tearDownAfterClass(): Promise<void> {
		if (this.server) {
			await this.server.stop();
		}
		await super.tearDownAfterClass();
	}

	/**
	 * Make a GET request to the test server
	 */
	protected async get(
		path: string,
		headers?: Record<string, string>,
	): Promise<any> {
		return this.request("GET", path, undefined, headers);
	}

	/**
	 * Make a POST request to the test server
	 */
	protected async post(
		path: string,
		body?: any,
		headers?: Record<string, string>,
	): Promise<any> {
		return this.request("POST", path, body, headers);
	}

	/**
	 * Make a PUT request to the test server
	 */
	protected async put(
		path: string,
		body?: any,
		headers?: Record<string, string>,
	): Promise<any> {
		return this.request("PUT", path, body, headers);
	}

	/**
	 * Make a PATCH request to the test server
	 */
	protected async patch(
		path: string,
		body?: any,
		headers?: Record<string, string>,
	): Promise<any> {
		return this.request("PATCH", path, body, headers);
	}

	/**
	 * Make a DELETE request to the test server
	 */
	protected async delete(
		path: string,
		headers?: Record<string, string>,
	): Promise<any> {
		return this.request("DELETE", path, undefined, headers);
	}

	/**
	 * Create an authorization header with JWT token
	 */
	protected authHeader(token: string): Record<string, string> {
		return {
			Authorization: `Bearer ${token}`,
		};
	}

	/**
	 * Assert response status
	 */
	protected assertStatus(response: any, expected: number): void {
		if (response.status !== expected) {
			throw new Error(
				`Expected status ${expected} but got ${response.status}. Body: ${JSON.stringify(response.body, null, 2)}`,
			);
		}
	}

	/**
	 * Assert response is successful (2xx)
	 */
	protected assertOk(response: any): void {
		if (response.status < 200 || response.status >= 300) {
			throw new Error(
				`Expected successful response but got ${response.status}. Body: ${JSON.stringify(response.body, null, 2)}`,
			);
		}
	}

	/**
	 * Assert response contains expected data
	 */
	protected assertResponseContains(
		response: any,
		expected: Record<string, any>,
	): void {
		const body = response.body;
		for (const [key, value] of Object.entries(expected)) {
			if (body[key] !== value) {
				throw new Error(`Expected ${key} to be ${value} but got ${body[key]}`);
			}
		}
	}

	private async request(
		method: string,
		path: string,
		body?: any,
		headers?: Record<string, string>,
	) {
		const url = new URL(path, this.baseURL);
		const response = await this.server.handle(
			new Request(url, {
				method,
				headers: {
					"content-type": "application/json",
					...headers,
				},
				body: body ? JSON.stringify(body) : undefined,
			}),
		);

		let parsed;
		try {
			parsed = await response.clone().json();
		} catch {
			parsed = await response.text();
		}

		return {
			status: response.status,
			body: parsed,
			headers: Object.fromEntries(response.headers.entries()),
		};
	}
}
