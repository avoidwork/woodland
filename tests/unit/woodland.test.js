import assert from "node:assert";
import { describe, it, beforeEach } from "node:test";
import { Woodland, woodland } from "../../src/woodland.js";
import { EVT_CONNECT, INT_0 } from "../../src/constants.js";

describe("woodland", () => {
	describe("Woodland class", () => {
		it("should create instance with default config or factory", () => {
			const app1 = new Woodland();
			const app2 = woodland();

			assert.ok(app1 instanceof Woodland);
			assert.ok(app2 instanceof Woodland);
		});

		it("should have EventEmitter methods", () => {
			const app = new Woodland();

			assert.strictEqual(typeof app.on, "function");
			assert.strictEqual(typeof app.emit, "function");
			assert.strictEqual(typeof app.removeListener, "function");
		});

		it("should have required properties and methods", () => {
			const app = new Woodland();

			assert.ok(app.logger.log);
			assert.ok(app.files);
			assert.ok(app.serve);
			assert.ok(app.stream);
		});

		it("should have error property defaulting to null", () => {
			const app = new Woodland();

			assert.strictEqual(app.error, null);
		});

		it("should allow setting error property to a function", () => {
			const app = new Woodland();
			const errorHandler = () => {};

			app.error = errorHandler;

			assert.strictEqual(app.error, errorHandler);
		});

		it("should reject non-function values for error property", () => {
			const app = new Woodland();

			app.error = "not a function";
			assert.strictEqual(app.error, null);

			app.error = 42;
			assert.strictEqual(app.error, null);

			const errorHandler = () => {};
			app.error = errorHandler;
			app.error = null;
			assert.strictEqual(app.error, null);
		});
	});

	describe("Woodland methods", () => {
		let app;

		beforeEach(() => {
			app = woodland();
		});

		describe("use", () => {
			it("should register middleware for GET by default", () => {
				const handler = () => {};

				app.use("/test", handler);

				const routes = app.routes("/test", "GET");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register middleware for specific method", () => {
				const handler = () => {};

				app.use("/test", handler, "POST");

				const routes = app.routes("/test", "POST");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register wildcard middleware", () => {
				const handler = () => {};

				app.use(handler);

				const routes = app.routes("/./*", "GET");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should throw error for invalid HTTP method", () => {
				assert.throws(() => {
					app.use("/test", () => {}, "INVALID");
				}, /Invalid HTTP method/);
			});

			it("should throw error for HEAD method", () => {
				assert.throws(() => {
					app.use("/test", () => {}, "HEAD");
				}, /Cannot set HEAD route/);
			});

			it("should convert parameterized routes to regex", () => {
				app.use("/users/:id", () => {});

				const routes = app.list("GET", "array");
				assert.ok(routes.some((r) => r.includes("(")));
			});

			it("should return app instance for chaining", () => {
				const result = app.use("/test", () => {});

				assert.strictEqual(result, app);
			});

			it("should accept multiple handlers", () => {
				const handler1 = () => {};
				const handler2 = () => {};

				app.use("/test", handler1, handler2);

				const routes = app.routes("/test", "GET");
				assert.ok(routes.middleware.includes(handler1));
				assert.ok(routes.middleware.includes(handler2));
			});
		});

		describe("HTTP method shortcuts", () => {
			it("should register GET middleware", () => {
				const handler = () => {};

				app.get("/test", handler);

				const routes = app.routes("/test", "GET");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register POST middleware", () => {
				const handler = () => {};

				app.post("/test", handler);

				const routes = app.routes("/test", "POST");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register PUT middleware", () => {
				const handler = () => {};

				app.put("/test", handler);

				const routes = app.routes("/test", "PUT");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register DELETE middleware", () => {
				const handler = () => {};

				app.delete("/test", handler);

				const routes = app.routes("/test", "DELETE");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register PATCH middleware", () => {
				const handler = () => {};

				app.patch("/test", handler);

				const routes = app.routes("/test", "PATCH");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register OPTIONS middleware", () => {
				const handler = () => {};

				app.options("/test", handler);

				const routes = app.routes("/test", "OPTIONS");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register CONNECT middleware", () => {
				const handler = () => {};

				app.connect("/test", handler);

				const routes = app.routes("/test", "CONNECT");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should register TRACE middleware", () => {
				const handler = () => {};
				const traceApp = woodland({ disableTrace: false });

				traceApp.trace("/test", handler);

				const routes = traceApp.routes("/test", "TRACE");
				assert.ok(routes.middleware.includes(handler));
			});

			it("should disable TRACE by default", () => {
				const result = app.trace("/test", () => {});

				assert.strictEqual(result, app);
				const routes = app.routes("/test", "TRACE");
				// always() already ignores the body limit handler, so visible is 0 and no TRACE handler exists
				assert.strictEqual(routes.visible, INT_0);
			});

			it("should return app instance for chaining", () => {
				const result = app.get("/test", () => {});

				assert.strictEqual(result, app);
			});

			it("should throw TypeError when route has no handler", () => {
				assert.throws(() => {
					app.get("/nobody");
				}, /Expected a function/);
			});
		});

		describe("always", () => {
			it("should register wildcard middleware and ignore it for visible count", () => {
				const handler = () => {};

				app.always(handler);

				const routes = app.routes("/.*", "GET");
				assert.ok(routes.middleware.includes(handler));
				assert.strictEqual(routes.visible, 0);
			});

			it("should return app instance for chaining", () => {
				assert.strictEqual(
					app.always(() => {}),
					app,
				);
			});
		});

		describe("ignore", () => {
			it("should add function to ignored set and exclude from visible routes", () => {
				const handler = () => {};

				app.use("/test", handler);
				app.ignore(handler);

				const routes = app.routes("/test", "GET");
				// Handler should still be in middleware array
				assert.ok(routes.middleware.includes(handler));
				// But should not be counted as visible
				assert.strictEqual(routes.visible, 0);
			});

			it("should return app instance for chaining", () => {
				assert.strictEqual(
					app.ignore(() => {}),
					app,
				);
			});
		});

		describe("list", () => {
			it("should return array of routes", () => {
				app.get("/test1", () => {});
				app.get("/test2", () => {});

				const result = app.list("GET", "array");

				assert.ok(Array.isArray(result));
				assert.ok(result.includes("/test1"));
				assert.ok(result.includes("/test2"));
			});

			it("should return object of routes", () => {
				app.get("/test1", () => {});
				app.get("/test2", () => {});

				const result = app.list("GET", "object");

				assert.strictEqual(typeof result, "object");
				assert.ok(result["/test1"]);
				assert.ok(result["/test2"]);
			});

			it("should return empty array for non-existent method", () => {
				app.delete("/test", () => {});

				const result = app.list("DELETE", "array");

				assert.ok(Array.isArray(result));
				assert.strictEqual(result.length, 1);
			});
		});

		describe("files", () => {
			it("should register file server middleware", () => {
				app.files("/static", "/tmp");

				const routes = app.routes("/static/test.txt", "GET");
				// Verify file server registered middleware by checking route has handlers
				assert.ok(routes.middleware.length > 0);
				// File server registers a handler function - verify it's callable
				assert.strictEqual(typeof routes.middleware[0], "function");
			});

			it("should use process.cwd() as default folder", () => {
				app.files("/static");

				const routes = app.routes("/static/test.txt", "GET");
				assert.ok(routes.middleware.length > 0);
			});
		});

		describe("routes", () => {
			it("should return route information", () => {
				app.get("/test", () => {});

				const result = app.routes("/test", "GET");

				assert.ok(result.middleware);
				assert.strictEqual(typeof result.visible, "number");
				assert.strictEqual(typeof result.exit, "number");
			});

			it("should cache route results", () => {
				app.get("/test", () => {});

				const result1 = app.routes("/test", "GET");
				const result2 = app.routes("/test", "GET");

				assert.strictEqual(result1, result2);
			});
		});

		describe("etag", () => {
			it("should generate etag for GET/HEAD/OPTIONS methods", () => {
				const appWithEtags = woodland({ etags: true });

				assert.ok(typeof appWithEtags.etag("GET", "test", "value") === "string");
				assert.ok(typeof appWithEtags.etag("HEAD", "test") === "string");
				assert.ok(typeof appWithEtags.etag("OPTIONS", "test") === "string");
			});

			it("should return empty string for non-GET methods or when disabled", () => {
				const appWithEtags = woodland({ etags: true });
				const appWithoutEtags = woodland({ etags: false });

				assert.strictEqual(appWithEtags.etag("POST", "test"), "");
				assert.strictEqual(appWithoutEtags.etag("GET", "test"), "");
			});
		});

		describe("route with disallowed origin", () => {
			it("should return 403 for disallowed origin", async () => {
				const app = woodland({ origins: ["http://allowed.com"] });
				app.use(() => {});

				const req = {
					method: "GET",
					headers: { host: "example.com", origin: "http://evil.com" },
					url: "/test",
					socket: null,
				};
				let errorCalled = false;
				const res = {
					setHeader: () => {},
					on: () => {},
					set: () => {},
					send: () => {},
					getHeader: () => void 0,
					writeHead: () => {},
					getHeaders: () => ({}),
					end: () => {},
					statusCode: 200,
					headersSent: false,
					removeHeader: () => {},
					header: () => {},
				};

				app.on("error", () => {
					errorCalled = true;
				});

				app.route(req, res);

				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.strictEqual(errorCalled, true);
				assert.strictEqual(req.valid, false);
			});
		});

		describe("route with disallowed method", () => {
			it("should return error for disallowed method", async () => {
				const app = woodland();
				app.get("/test", () => {});

				const req = {
					method: "POST",
					headers: { host: "example.com" },
					url: "/test",
					socket: null,
				};
				let errorCalled = false;
				const res = {
					setHeader: () => {},
					on: () => {},
					set: () => {},
					send: () => {},
					getHeader: () => void 0,
					writeHead: () => {},
					getHeaders: () => ({}),
					end: () => {},
					statusCode: 405,
					headersSent: false,
					removeHeader: () => {},
					header: () => {},
				};

				app.on("error", () => {
					errorCalled = true;
				});

				app.route(req, res);

				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.strictEqual(errorCalled, true);
				assert.strictEqual(req.valid, false);
			});
		});
	});

	describe("Woodland with config", () => {
		it("should configure origins, etags, and digit", () => {
			const app1 = woodland({ origins: ["http://example.com"] });
			const app2 = woodland({ etags: true });
			const app3 = woodland({ digit: 2 });

			// Verify config is applied (private fields, so just verify logger works)
			assert.ok(app1.logger);
			assert.ok(app2.logger);
			assert.ok(app3.logger);
		});

		it("should configure silent mode", () => {
			const app = woodland({ silent: true });
			let headersSet = {};

			app.get("/test", (req, res) => {
				res.send("ok");
			});

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				url: "/test",
				socket: null,
			};
			const res = {
				statusCode: 200,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				header: (name, value) => {
					headersSet[name] = value;
				},
				send: (_body) => {
					res.statusCode = 200;
				},
				end: () => {},
				on: () => {},
				set: () => {},
				error: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				removeHeader: () => {},
				getHeader: () => void 0,
			};

			app.route(req, res);

			return new Promise((resolve) => {
				process.nextTick(() => {
					assert.strictEqual(headersSet["server"], void 0);
					assert.strictEqual(headersSet["x-powered-by"], void 0);
					resolve();
				});
			});
		});

		it("should configure custom default headers", () => {
			const app = woodland({ defaultHeaders: { "x-custom": "value" } });
			let headersSet = {};

			app.get("/test", (req, res) => {
				res.send("ok");
			});

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				url: "/test",
				socket: null,
			};
			const res = {
				statusCode: 200,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				header: (name, value) => {
					headersSet[name] = value;
				},
				send: (_body) => {
					res.statusCode = 200;
				},
				end: () => {},
				on: () => {},
				set: () => {},
				error: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				removeHeader: () => {},
				getHeader: () => void 0,
			};

			app.route(req, res);

			return new Promise((resolve) => {
				process.nextTick(() => {
					assert.strictEqual(headersSet["x-custom"], "value");
					resolve();
				});
			});
		});

		it("should configure logging", () => {
			const app = woodland({ logging: { enabled: true, level: "debug" } });

			// Logging config is private, verify logger works
			assert.ok(app.logger);
			assert.strictEqual(typeof app.logger.log, "function");
		});
	});

	describe("Woodland request handling", () => {
		let app;

		beforeEach(() => {
			app = woodland();
		});

		it("should handle route with middleware", async () => {
			let middlewareCalled = false;

			app.get("/test", (req, res) => {
				middlewareCalled = true;
				res.send("ok");
			});

			const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };
			const res = {
				statusCode: 200,
				setHeader: () => {},
				getHeader: () => void 0,
				writeHead: () => {},
				getHeaders: () => ({}),
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
			};

			app.route(req, res);

			await new Promise((resolve) => setTimeout(resolve, 10));
			assert.ok(middlewareCalled);
		});

		it("should handle parameterized routes", async () => {
			let capturedParams = {};

			app.get("/users/:id", (req, res) => {
				capturedParams = req.params;
				res.send("ok");
			});

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				url: "/users/123",
				socket: null,
			};
			const res = {
				statusCode: 200,
				setHeader: () => {},
				getHeader: () => void 0,
				writeHead: () => {},
				getHeaders: () => ({}),
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
			};

			app.route(req, res);

			await new Promise((resolve) => setTimeout(resolve, 10));
			assert.strictEqual(capturedParams.id, 123);
		});

		it("should handle HEAD requests as GET", async () => {
			let called = false;

			app.get("/test", (req, res) => {
				called = true;
				res.send("ok");
			});

			const req = { method: "HEAD", headers: { host: "example.com" }, url: "/test", socket: null };
			const res = {
				statusCode: 200,
				setHeader: () => {},
				getHeader: () => void 0,
				writeHead: () => {},
				getHeaders: () => ({}),
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
			};

			app.route(req, res);

			await new Promise((resolve) => setTimeout(resolve, 10));
			assert.ok(called);
		});

		describe("allow header", () => {
			const makeRes = () => ({
				statusCode: 200,
				setHeader: () => {},
				getHeader: () => void 0,
				writeHead: () => {},
				getHeaders: () => ({}),
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
				removeHeader: () => {},
				header: () => {},
			});

			it("should include GET, HEAD, OPTIONS for a GET route", () => {
				const app = woodland();
				app.get("/test", () => {});
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "GET, HEAD, OPTIONS");
			});

			it("should include OPTIONS and POST for a POST route", () => {
				const app = woodland();
				app.post("/test", () => {});
				const req = {
					method: "POST",
					headers: { host: "example.com" },
					url: "/test",
					socket: null,
				};

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "OPTIONS, POST");
			});

			it("should include all registered methods sorted for multiple routes", () => {
				const app = woodland();
				app.get("/test", () => {});
				app.post("/test", () => {});
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "GET, HEAD, OPTIONS, POST");
			});

			it("should be empty for a method with no matching route", () => {
				const app = woodland();
				app.get("/test", () => {});
				const req = {
					method: "GET",
					headers: { host: "example.com" },
					url: "/other",
					socket: null,
				};

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "");
			});

			it("should be empty for an empty route table", () => {
				const app = woodland();
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "");
			});

			it("should not count ignored middleware as allowed", () => {
				const app = woodland();
				const handler = () => {};
				app.get("/test", handler);
				app.ignore(handler);
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "");
			});

			it("should include wildcard routes for registered methods", () => {
				const app = woodland();
				app.get("/test", () => {});
				app.always(() => {});
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };

				app.route(req, makeRes());

				assert.strictEqual(req.allow, "GET, HEAD, OPTIONS");
			});
		});

		it("should delegate to file server in serve", async () => {
			// Verify the serve method exists
			const app = woodland();

			assert.strictEqual(typeof app.serve, "function");

			// Since fileServer is private, just verify serve is callable
			// The actual delegation is tested in fileserver.test.js
		});

		it("should delegate to response stream in stream", () => {
			const req = { method: "GET", headers: {}, url: "/test.txt", socket: null };
			const res = {
				statusCode: 200,
				setHeader: () => {},
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
				header: () => {},
				getHeader: () => void 0,
				removeHeader: () => {},
				headersSent: false,
			};
			const file = {
				charset: "utf-8",
				etag: "abc123",
				path: "",
				stats: { mtime: new Date(), size: 1024 },
			};

			assert.throws(() => app.stream(req, res, file), /Invalid file descriptor/);
		});

		it("should emit connect event when listener exists", () => {
			const connectApp = woodland();
			let connectEmitted = false;

			connectApp.on(EVT_CONNECT, () => {
				connectEmitted = true;
			});

			connectApp.get("/test", () => {});

			const req = {
				method: "GET",
				url: "/test",
				headers: { host: "example.com" },
				socket: null,
			};
			const res = {
				statusCode: 200,
				setHeader: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				on: () => {},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
				header: () => {},
				getHeader: () => void 0,
				removeHeader: () => {},
				headersSent: false,
			};

			connectApp.route(req, res);

			assert.ok(connectEmitted);
		});

		it("should not emit connect/finish when no listeners", () => {
			const noListenersApp = woodland();
			let connectEmitCalled = false;
			let finishOnCalled = false;

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				connection: { remoteAddress: "127.0.0.1" },
				parsed: { pathname: "/test" },
				precise: { stop: () => ({ diff: () => 0 }) },
			};
			const res = {
				statusCode: 200,
				setHeader: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				on: (event) => {
					if (event === "finish") {
						finishOnCalled = true;
					}
				},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
				header: () => {},
				getHeader: () => void 0,
				removeHeader: () => {},
				headersSent: false,
			};

			const originalEmit = noListenersApp.emit;
			noListenersApp.emit = (event, ...args) => {
				if (event === EVT_CONNECT) {
					connectEmitCalled = true;
				}
				return originalEmit.call(noListenersApp, event, ...args);
			};

			noListenersApp.route(req, res);

			assert.strictEqual(connectEmitCalled, false);
			assert.strictEqual(finishOnCalled, false);
		});

		it("should register finish listener when listener exists", () => {
			const finishApp = woodland();
			let finishEmitted = false;

			finishApp.on("finish", () => {
				finishEmitted = true;
			});

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				connection: { remoteAddress: "127.0.0.1" },
				parsed: { pathname: "/test" },
				precise: { stop: () => ({ diff: () => 0 }) },
			};
			let finishOnCalled = false;
			let finishCallback = null;
			const res = {
				statusCode: 200,
				setHeader: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				on: (event, callback) => {
					if (event === "finish") {
						finishOnCalled = true;
						finishCallback = callback;
					}
				},
				end: () => {},
				error: () => {},
				set: () => {},
				send: () => {},
				header: () => {},
				getHeader: () => void 0,
				removeHeader: () => {},
				headersSent: false,
			};

			finishApp.route(req, res);

			// Invoke the finish callback to test the arrow function
			if (finishCallback) {
				finishCallback();
			}

			assert.ok(finishOnCalled);
			assert.ok(finishEmitted);
		});

		it("should handle CORS with wildcard origin", () => {
			const app = woodland({ origins: ["*"] });
			app.get("/test", () => {});

			const req = {
				method: "GET",
				headers: { host: "example.com", origin: "http://any-origin.com" },
				url: "/test",
				socket: null,
			};
			let headersSet = {};
			const res = {
				statusCode: 200,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				set: () => {},
				getHeader: () => void 0,
				on: () => {},
				removeHeader: () => {},
				header: () => {},
			};

			app.route(req, res);
			assert.strictEqual(headersSet["access-control-allow-origin"], "*");
		});

		it("should handle timing when enabled", () => {
			const app = woodland({ time: true });
			app.get("/test", () => {});

			const req = {
				method: "GET",
				headers: { host: "example.com" },
				url: "/test",
				socket: { server: { _connectionKey: "::8000" } },
			};
			let headersSet = {};
			const res = {
				statusCode: 200,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				set: () => {},
				getHeader: (name) => headersSet[name],
				on: () => {},
				removeHeader: () => {},
				header: () => {},
			};

			app.route(req, res);
			assert.ok(req.precise);
		});

		it("should handle OPTIONS request with CORS", () => {
			const app = woodland({ origins: ["http://example.com"] });
			app.options("/test", (req, res) => res.status(204).send(""));

			const req = {
				method: "OPTIONS",
				headers: { host: "example.com", origin: "http://example.com" },
				url: "/test",
				socket: null,
			};
			let headersSet = {};
			const res = {
				statusCode: 204,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				set: (headers) => {
					for (const [k, v] of Object.entries(headers)) {
						headersSet[k] = v;
					}
				},
				getHeader: () => void 0,
				on: () => {},
				removeHeader: () => {},
				header: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				end: () => {},
			};

			app.route(req, res);
			assert.ok(headersSet["access-control-allow-methods"] || headersSet["allow"]);
		});

		it("should set ACCESS_CONTROL_ALLOW_HEADERS for OPTIONS with corsExpose", () => {
			const app = woodland({
				origins: ["http://other.com"],
				corsExpose: "x-custom-header",
			});
			app.options("/test", (req, res) => res.status(204).send(""));

			const req = {
				method: "OPTIONS",
				headers: {
					host: "example.com",
					origin: "http://other.com",
				},
				url: "/test",
				socket: null,
			};
			let headersSet = {};
			const res = {
				statusCode: 204,
				headersSent: false,
				setHeader: (name, value) => {
					headersSet[name] = value;
				},
				set: (headers) => {
					for (const [k, v] of Object.entries(headers)) {
						headersSet[k] = v;
					}
				},
				getHeader: () => void 0,
				on: () => {},
				removeHeader: () => {},
				header: () => {},
				writeHead: () => {},
				getHeaders: () => ({}),
				end: () => {},
			};

			app.route(req, res);
			assert.strictEqual(headersSet["access-control-allow-headers"], "x-custom-header");
		});

		describe("404 response lifecycle", () => {
			it("should remove allow header on 404", async () => {
				const app = woodland();
				app.get("/test", (req, res) => res.error(404));

				const req = {
					method: "GET",
					headers: { host: "example.com" },
					url: "/test",
					socket: null,
				};
				const removed = [];
				const res = {
					statusCode: 200,
					headersSent: false,
					setHeader: () => {},
					set: () => {},
					getHeader: () => void 0,
					on: () => {},
					removeHeader: (name) => removed.push(name),
					header: () => {},
					writeHead: () => {},
					getHeaders: () => ({}),
					end: () => {},
				};

				app.route(req, res);
				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.ok(removed.includes("allow"));
			});

			it("should remove access-control-allow-methods header on 404", async () => {
				const app = woodland({ origins: ["http://example.com"] });
				app.get("/test", (req, res) => res.error(404));

				const req = {
					method: "GET",
					headers: { host: "example.com", origin: "http://example.com" },
					url: "/test",
					socket: null,
				};
				const removed = [];
				const res = {
					statusCode: 200,
					headersSent: false,
					setHeader: () => {},
					set: () => {},
					getHeader: () => void 0,
					on: () => {},
					removeHeader: (name) => removed.push(name),
					header: () => {},
					writeHead: () => {},
					getHeaders: () => ({}),
					end: () => {},
				};

				app.route(req, res);
				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.ok(removed.includes("access-control-allow-methods"));
			});

			it("should not remove allow headers on non-404", async () => {
				const app = woodland();
				app.get("/test", (req, res) => res.send("ok"));

				const req = {
					method: "GET",
					headers: { host: "example.com" },
					url: "/test",
					socket: null,
				};
				const removed = [];
				const res = {
					statusCode: 200,
					headersSent: false,
					setHeader: () => {},
					set: () => {},
					getHeader: () => void 0,
					on: () => {},
					removeHeader: (name) => removed.push(name),
					header: () => {},
					writeHead: () => {},
					getHeaders: () => ({}),
					end: () => {},
				};

				app.route(req, res);
				await new Promise((resolve) => setTimeout(resolve, 50));
				assert.ok(!removed.includes("allow"));
				assert.ok(!removed.includes("access-control-allow-methods"));
			});
		});

		describe("req.parsed population", () => {
			it("should populate req.parsed as a URL for a normal request", () => {
				const app = woodland();
				const req = { method: "GET", headers: { host: "example.com" }, url: "/test", socket: null };
				const res = {
					statusCode: 200,
					setHeader: () => {},
					getHeader: () => void 0,
					writeHead: () => {},
					getHeaders: () => ({}),
					on: () => {},
					end: () => {},
					error: () => {},
					set: () => {},
					send: () => {},
					header: () => {},
					removeHeader: () => {},
					headersSent: false,
				};

				app.route(req, res);

				assert.ok(req.parsed instanceof URL);
				assert.strictEqual(req.parsed.pathname, "/test");
				assert.strictEqual(req.parsed.hostname, "example.com");
			});

			it("should populate req.parsed hostname from the host header", () => {
				const app = woodland();
				const req = {
					method: "GET",
					headers: { host: "api.example.com:8080" },
					url: "/users/123?foo=bar",
					socket: null,
				};
				const res = {
					statusCode: 200,
					setHeader: () => {},
					getHeader: () => void 0,
					writeHead: () => {},
					getHeaders: () => ({}),
					on: () => {},
					end: () => {},
					error: () => {},
					set: () => {},
					send: () => {},
					header: () => {},
					removeHeader: () => {},
					headersSent: false,
				};

				app.route(req, res);

				assert.ok(req.parsed instanceof URL);
				assert.strictEqual(req.parsed.hostname, "api.example.com");
				assert.strictEqual(req.parsed.port, "8080");
				assert.strictEqual(req.parsed.pathname, "/users/123");
				assert.strictEqual(req.parsed.search, "?foo=bar");
			});

			it("should fall back to localhost for a malformed URL", () => {
				const app = woodland();
				const req = { method: "GET", headers: { host: "bad host" }, url: "/test", socket: null };
				const res = {
					statusCode: 200,
					setHeader: () => {},
					getHeader: () => void 0,
					writeHead: () => {},
					getHeaders: () => ({}),
					on: () => {},
					end: () => {},
					error: () => {},
					set: () => {},
					send: () => {},
					header: () => {},
					removeHeader: () => {},
					headersSent: false,
				};

				app.route(req, res);

				assert.ok(req.parsed instanceof URL);
				assert.strictEqual(req.parsed.hostname, "localhost");
				assert.strictEqual(req.parsed.pathname, "/test");
			});
		});
	});
});
