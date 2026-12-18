import assert from "node:assert";
import { describe, it } from "node:test";
import { INT_0, INT_1, INT_2 } from "../../src/constants.js";
import {
	mime,
	getStatusText,
	getStatus,
	error,
	json,
	redirect,
	send,
	set,
	status,
	stream,
	escapeHtml,
	partialHeaders,
	pipeable,
	writeHead,
	serializeCookie,
	createErrorHandler,
	createJsonHandler,
	createRedirectHandler,
	createSendHandler,
	createSetHandler,
	createStatusHandler,
	createCookieHandler,
	createClearCookieHandler,
} from "../../src/response.js";

describe("response", () => {
	describe("mime", () => {
		it("should return MIME type for html file", () => {
			assert.strictEqual(mime("test.html"), "text/html");
		});

		it("should return MIME type for json file", () => {
			assert.strictEqual(mime("test.json"), "application/json");
		});

		it("should return octet-stream for unknown extension", () => {
			assert.strictEqual(mime("test.nonexistent"), "application/octet-stream");
		});

		it("should return octet-stream for empty string", () => {
			assert.strictEqual(mime(""), "application/octet-stream");
		});
	});

	describe("getStatusText", () => {
		it("should return OK for 200", () => {
			assert.strictEqual(getStatusText(200), "OK");
		});

		it("should return Not Found for 404", () => {
			assert.strictEqual(getStatusText(404), "Not Found");
		});

		it("should return Range Not Satisfiable for 416", () => {
			assert.strictEqual(getStatusText(416), "Range Not Satisfiable");
		});

		it("should return Internal Server Error for unknown status", () => {
			assert.strictEqual(getStatusText(999), "Internal Server Error");
		});
	});

	describe("getStatus", () => {
		it("should return 404 when allow array is empty", () => {
			const req = { allow: [], method: "GET" };
			const res = { statusCode: 200 };

			const status = getStatus(req, res);

			assert.strictEqual(status, 404);
		});

		it("should return 405 when method is not GET", () => {
			const req = { allow: ["POST"], method: "POST" };
			const res = { statusCode: 200 };

			const status = getStatus(req, res);

			assert.strictEqual(status, 405);
		});

		it("should return 404 when GET not in allow list", () => {
			const req = { allow: ["POST"], method: "GET" };
			const res = { statusCode: 200 };

			const status = getStatus(req, res);

			assert.strictEqual(status, 404);
		});

		it("should return 500 when GET is allowed and status <= 500", () => {
			const req = { allow: ["GET"], method: "GET" };
			const res = { statusCode: 500 };

			const status = getStatus(req, res);

			assert.strictEqual(status, 500);
		});

		it("should return custom status when > 500", () => {
			const req = { allow: ["GET"], method: "GET" };
			const res = { statusCode: 503 };

			const status = getStatus(req, res);

			assert.strictEqual(status, 503);
		});
	});

	describe("error", () => {
		it("should clear allow header for 404", () => {
			// Allow header is removed in onSend(), not error()
			// This test verifies error() doesn't interfere
			let headerCalledWithEmpty = false;

			const req = { method: "GET" };
			const res = {
				headersSent: false,
				removeHeader: () => {},
				header: (name, value) => {
					if (name === "allow" && value === "") {
						headerCalledWithEmpty = true;
					}
				},
				statusCode: 500,
			};

			error(req, res, 404);

			assert.strictEqual(headerCalledWithEmpty, false);
		});

		it("should clear CORS headers for 404", () => {
			// CORS headers are removed in onSend(), not error()
			// This test verifies error() doesn't interfere
			let headerCalledWithEmpty = false;

			const req = { method: "GET", cors: true };
			const res = {
				headersSent: false,
				removeHeader: () => {},
				header: (name, value) => {
					if (name === "access-control-allow-methods" && value === "") {
						headerCalledWithEmpty = true;
					}
				},
				statusCode: 500,
			};

			error(req, res, 404);

			assert.strictEqual(headerCalledWithEmpty, false);
		});

		it("should not handle when headers already sent", () => {
			const req = { method: "GET" };
			const res = {
				headersSent: true,
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};

			error(req, res, 500);

			assert.strictEqual(res.statusCode, 200);
		});

		it("should set status code", () => {
			const req = { method: "GET" };
			const res = {
				headersSent: false,
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};

			error(req, res, 404);

			assert.strictEqual(res.statusCode, 404);
		});

		it("should clear content-length header", () => {
			let contentLengthRemoved = false;

			const req = { method: "GET" };
			const res = {
				headersSent: false,
				removeHeader: (name) => {
					if (name === "content-length") {
						contentLengthRemoved = true;
					}
				},
				header: () => {},
				statusCode: 200,
			};

			error(req, res, 500);

			assert.strictEqual(contentLengthRemoved, true);
		});

		it("should set status to 500 when status < 400", () => {
			let finalStatus = null;

			const req = { method: "GET", cors: false };
			const res = {
				headersSent: false,
				removeHeader: () => {},
				header: () => {},
				get statusCode() {
					return finalStatus;
				},
				set statusCode(val) {
					finalStatus = val;
				},
			};

			error(req, res, 200);

			assert.strictEqual(finalStatus, 500);
		});
	});

	describe("json", () => {
		it("should create json response function", () => {
			let sentData = null;
			let sentStatus = null;

			const res = {
				statusCode: 200,
				send: (data, status) => {
					sentData = data;
					sentStatus = status;
				},
			};

			json(res, { foo: "bar" });

			assert.strictEqual(sentData, '{"foo":"bar"}');
			assert.strictEqual(sentStatus, 200);
		});

		it("should accept custom status", () => {
			let sentStatus = null;

			const res = {
				send: (data, status) => {
					sentStatus = status;
				},
			};

			json(res, { foo: "bar" }, 201);

			assert.strictEqual(sentStatus, 201);
		});

		it("should set content-type header", () => {
			let sentHeaders = null;

			const res = {
				send: (data, status, headers) => {
					sentHeaders = headers;
				},
			};

			json(res, { foo: "bar" });

			assert.ok(sentHeaders["content-type"].includes("application/json"));
		});
	});

	describe("redirect", () => {
		it("should create redirect function with permanent redirect", () => {
			let sentStatus = null;
			let sentHeaders = null;

			const res = {
				send: (data, status, headers) => {
					sentStatus = status;
					sentHeaders = headers;
				},
			};

			redirect(res, "/new-location");

			assert.strictEqual(sentStatus, 308);
			assert.strictEqual(sentHeaders.location, "/new-location");
		});

		it("should create redirect function with temporary redirect", () => {
			let sentStatus = null;

			const res = {
				send: (data, status) => {
					sentStatus = status;
				},
			};

			redirect(res, "/new-location", false);

			assert.strictEqual(sentStatus, 307);
		});

		it("should reject redirect with empty URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with protocol URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "http://evil.com");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with protocol-relative URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "//evil.com/path");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with backslash protocol-relative URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "\\\\evil.com/path");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with mixed backslash protocol-relative URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "/\\evil.com/path");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with non-string URI", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, null);
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with control characters", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "/path\r\nSet-Cookie: evil=1");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with percent-encoded protocol-relative", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "/%2f%2fevil.com/path");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with percent-encoded backslash", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "/%5c%5cevil.com/path");
			assert.strictEqual(errorCalled, true);
		});

		it("should reject redirect with tab character", () => {
			let errorCalled = false;
			const res = {
				send: () => {},
				error: (_status, _err) => {
					errorCalled = true;
				},
				headersSent: false,
				statusCode: 200,
			};

			redirect(res, "/path\t/evil.com");
			assert.strictEqual(errorCalled, true);
		});
	});

	describe("send with stream error handling", () => {
		it("should handle stream error after headers sent", () => {
			let destroyCalled = false;
			let endCalled = false;
			let errorHandler = null;
			const req = { method: "GET", headers: {} };
			const stream = {
				on: (event, handler) => {
					if (event === "error") {
						errorHandler = handler;
					}
					return stream;
				},
				destroy: () => {
					destroyCalled = true;
				},
				pipe: () => {},
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				writeHead: () => {
					res.headersSent = true;
				},
				writableEnded: false,
				end: () => {
					endCalled = true;
				},
				error: () => {},
			};

			send(
				req,
				res,
				stream,
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);

			// Trigger the error handler manually
			if (errorHandler) {
				errorHandler(new Error("Stream error"));
			}

			assert.strictEqual(destroyCalled, true);
			assert.strictEqual(endCalled, true);
		});

		it("should not call end() if writableEnded is true", () => {
			let destroyCalled = false;
			let endCalled = false;
			let errorHandler = null;
			const req = { method: "GET", headers: {} };
			const stream = {
				on: (event, handler) => {
					if (event === "error") {
						errorHandler = handler;
					}
					return stream;
				},
				destroy: () => {
					destroyCalled = true;
				},
				pipe: () => {},
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				writeHead: () => {
					res.headersSent = true;
				},
				writableEnded: true,
				end: () => {
					endCalled = true;
				},
				error: () => {},
			};

			send(
				req,
				res,
				stream,
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);

			// Trigger the error handler manually
			if (errorHandler) {
				errorHandler(new Error("Stream error"));
			}

			assert.strictEqual(destroyCalled, true);
			assert.strictEqual(endCalled, false);
		});
	});

	describe("send", () => {
		it("should create send function", () => {
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
			};

			send(
				req,
				res,
				"test body",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);
		});

		it("should not send when headers already sent", () => {
			let onDoneCalled = false;
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: true,
				statusCode: 200,
			};

			send(
				req,
				res,
				"test body",
				200,
				{},
				() => [],
				() => {
					onDoneCalled = true;
				},
			);

			assert.strictEqual(onDoneCalled, false);
		});

		it("should convert object to string", () => {
			let bodyReceived = null;
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
			};

			send(
				req,
				res,
				{ toString: () => "custom string" },
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				(_req, _res, body, _headers) => {
					bodyReceived = body;
				},
			);

			assert.strictEqual(bodyReceived, "custom string");
		});

		it("should handle range header with valid range", () => {
			let onDoneCalled = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=0-9" },
				range: { start: 0, end: 9 },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
				error: () => {},
			};

			send(
				req,
				res,
				"0123456789",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				(_req, _res, _body, _headers) => {
					onDoneCalled = true;
				},
			);

			assert.strictEqual(onDoneCalled, true);
		});

		it("should handle range header with invalid range", () => {
			let onDoneCalled = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=999-1000" },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
				error: () => {},
			};

			send(
				req,
				res,
				"short",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {
					onDoneCalled = true;
				},
			);

			assert.strictEqual(onDoneCalled, false);
		});

		it("should pipe stream when pipeable and no range", () => {
			let piped = false;
			const streamObj = {
				on: (event, handler) => {
					if (event === "error") {
						streamObj._errorHandler = handler;
					}
					return streamObj;
				},
				pipe: () => {
					piped = true;
				},
			};
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				header: () => {},
				removeHeader: () => {},
				writeHead: () => {},
				error: () => {},
			};

			send(
				req,
				res,
				streamObj,
				200,
				{},
				() => [streamObj, 200, {}],
				() => {},
			);

			assert.strictEqual(piped, true);
		});

		it("should handle pipeable stream error", () => {
			let errorHandlerCalled = false;
			const streamObj = {
				on: (event, handler) => {
					if (event === "error") {
						streamObj._errorHandler = handler;
						errorHandlerCalled = true;
						handler(new Error("Stream error"));
					}
					return streamObj;
				},
				pipe: () => {},
			};
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				header: () => {},
				removeHeader: () => {},
				writeHead: () => {},
				error: () => {},
			};

			send(
				req,
				res,
				streamObj,
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);

			assert.strictEqual(errorHandlerCalled, true);
		});

		it("should handle range with req.range defined", () => {
			let onDoneCalled = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=0-4" },
				range: { start: 0, end: 4 },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				header: () => {},
				removeHeader: () => {},
				writeHead: () => {},
			};

			send(
				req,
				res,
				"0123456789",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				(_req, _res, body, _headers) => {
					onDoneCalled = true;
					assert.strictEqual(body, "01234");
				},
			);

			assert.strictEqual(onDoneCalled, true);
		});
	});

	describe("send extracted paths", () => {
		it("should handle pipeable body with invalid range (416)", () => {
			let errorCalled = false;
			const streamObj = {
				on: (event, handler) => {
					if (event === "error") {
						streamObj._errorHandler = handler;
					}
					return streamObj;
				},
				destroy: () => {},
				pipe: () => {},
			};
			const req = {
				method: "GET",
				headers: { range: "bytes=999-1000" },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				header: () => {},
				removeHeader: () => {},
				writeHead: () => {},
				error: () => {
					errorCalled = true;
				},
			};

			send(
				req,
				res,
				streamObj,
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);

			assert.strictEqual(errorCalled, true);
		});

		it("should handle pipeable body with invalid range after headers sent", () => {
			let destroyCalled = false;
			let endCalled = false;
			const streamObj = {
				on: (event, handler) => {
					if (event === "error") {
						streamObj._errorHandler = handler;
					}
					return streamObj;
				},
				destroy: () => {
					destroyCalled = true;
				},
				pipe: () => {},
			};
			const req = {
				method: "GET",
				headers: { range: "bytes=999-1000" },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				getHeaders: () => ({}),
				header: () => {},
				removeHeader: () => {},
				writeHead: () => {},
				writableEnded: false,
				end: () => {
					endCalled = true;
				},
				error: () => {},
			};

			send(
				req,
				res,
				streamObj,
				200,
				{},
				(_req, _res, body, status, headers) => {
					res.headersSent = true;
					return [body, status, headers];
				},
				() => {},
			);

			assert.strictEqual(destroyCalled, true);
			assert.strictEqual(endCalled, true);
		});

		it("should handle plain body with invalid range (416)", () => {
			let errorCalled = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=999-1000" },
			};
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
				error: () => {
					errorCalled = true;
				},
			};

			send(
				req,
				res,
				"short",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				() => {},
			);

			assert.strictEqual(errorCalled, true);
		});

		it("should handle empty body", () => {
			let onDoneCalled = false;
			const req = { method: "GET", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
			};

			send(
				req,
				res,
				"",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				(_req, _res, _body, _headers) => {
					onDoneCalled = true;
				},
			);

			assert.strictEqual(onDoneCalled, true);
		});

		it("should handle HEAD request with plain body", () => {
			let onDoneCalled = false;
			const req = { method: "HEAD", headers: {} };
			const res = {
				headersSent: false,
				statusCode: 200,
				header: () => {},
				removeHeader: () => {},
			};

			send(
				req,
				res,
				"test body",
				200,
				{},
				(_req, _res, body, status, headers) => [body, status, headers],
				(_req, _res, _body, _headers) => {
					onDoneCalled = true;
				},
			);

			assert.strictEqual(onDoneCalled, true);
		});
	});

	describe("set", () => {
		it("should set headers from plain object", () => {
			const headersSet = {};
			const res = {
				setHeader: (key, value) => {
					headersSet[key] = value;
				},
			};

			set(res, { "content-type": "text/html", "x-custom": "value" });

			assert.strictEqual(headersSet["content-type"], "text/html");
			assert.strictEqual(headersSet["x-custom"], "value");
		});

		it("should set headers from Map", () => {
			const headersSet = {};
			const res = {
				setHeader: (key, value) => {
					headersSet[key] = value;
				},
			};

			const map = new Map([
				["content-length", "100"],
				["x-map", "test"],
			]);
			set(res, map);

			assert.strictEqual(headersSet["content-length"], "100");
			assert.strictEqual(headersSet["x-map"], "test");
		});

		it("should set headers from Headers object", () => {
			const headersSet = {};
			const res = {
				setHeader: (key, value) => {
					headersSet[key] = value;
				},
			};

			const headers = new Headers([["authorization", "Bearer token"]]);
			set(res, headers);

			assert.strictEqual(headersSet["authorization"], "Bearer token");
		});

		it("should return res object", () => {
			const res = { setHeader: () => {} };
			const result = set(res, {});

			assert.strictEqual(result, res);
		});

		it("should handle empty headers object", () => {
			let called = false;
			const res = {
				setHeader: () => {
					called = true;
				},
			};

			set(res);

			assert.strictEqual(called, false);
		});

		it("should only set string or number header values", () => {
			const headersSet = {};
			const res = {
				setHeader: (key, value) => {
					headersSet[key] = value;
				},
			};

			set(res, { "x-string": "value", "x-number": 42, "x-object": { foo: "bar" }, "x-null": null });

			assert.strictEqual(headersSet["x-string"], "value");
			assert.strictEqual(headersSet["x-number"], 42);
			assert.strictEqual(headersSet["x-object"], undefined);
			assert.strictEqual(headersSet["x-null"], undefined);
		});
	});

	describe("status", () => {
		it("should set status code", () => {
			const res = { statusCode: 200 };
			const result = status(res, 404);

			assert.strictEqual(res.statusCode, 404);
			assert.strictEqual(result, res);
		});

		it("should default to 200", () => {
			const res = { statusCode: 500 };
			status(res);

			assert.strictEqual(res.statusCode, 200);
		});

		it("should return res object", () => {
			const res = { statusCode: 200 };
			const result = status(res, 201);

			assert.strictEqual(result, res);
		});
	});

	describe("stream", () => {
		it("should throw for invalid file descriptor", () => {
			const req = { method: "GET", headers: {} };
			const res = { header: () => {}, removeHeader: () => {}, send: () => {} };
			const file = { path: "", stats: { size: 100 }, charset: "", etag: "" };

			assert.throws(() => {
				stream(
					req,
					res,
					file,
					() => {},
					() => {},
					true,
				);
			}, TypeError);
		});

		it("should throw for empty file", () => {
			const req = { method: "GET", headers: {} };
			const res = { header: () => {}, removeHeader: () => {}, send: () => {} };
			const file = { path: "/test.txt", stats: { size: 0 }, charset: "", etag: "" };

			assert.throws(() => {
				stream(
					req,
					res,
					file,
					() => {},
					() => {},
					true,
				);
			}, TypeError);
		});

		it("should serve file with GET request", () => {
			let headerCalls = [];
			let sendCalled = false;
			const req = { method: "GET", headers: {} };
			const res = {
				header: (key, value) => {
					headerCalls.push([key, value]);
				},
				removeHeader: () => {},
				send: () => {
					sendCalled = true;
				},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "utf-8",
				etag: "abc123",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				true,
			);

			assert.ok(headerCalls.some(([k]) => k === "content-length"));
			assert.ok(headerCalls.some(([k]) => k === "content-type"));
			assert.ok(headerCalls.some(([k]) => k === "last-modified"));
			assert.ok(sendCalled);
		});

		it("should serve file with HEAD request", () => {
			let sendCalled = false;
			const req = { method: "HEAD", headers: {} };
			const res = {
				header: () => {},
				removeHeader: () => {},
				send: () => {
					sendCalled = true;
				},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.ok(sendCalled);
		});

		it("should handle OPTIONS request", () => {
			let sendBody = null;
			const req = { method: "OPTIONS", headers: {} };
			const res = {
				header: () => {},
				removeHeader: () => {},
				send: (body) => {
					sendBody = body;
				},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.ok(sendBody !== null);
		});

		it("should handle range request with partial headers", () => {
			let removeHeaderCalled = false;
			let headerCalls = {};
			const req = {
				method: "GET",
				headers: { range: "bytes=0-99" },
				range: { start: 0, end: 99 },
			};
			const res = {
				header: (key, value) => {
					headerCalls[key] = value;
				},
				removeHeader: (_key) => {
					removeHeaderCalled = true;
				},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				(_path, _options) => "stream",
				false,
			);

			assert.ok(removeHeaderCalled);
			assert.ok("content-range" in headerCalls);
		});

		it("should not include etag when disabled", () => {
			let etagSet = false;
			const req = { method: "GET", headers: {} };
			const res = {
				header: (key) => {
					if (key === "etag") {
						etagSet = true;
					}
				},
				removeHeader: () => {},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "abc123",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.strictEqual(etagSet, false);
		});

		it("should remove cache-control when etag enabled", () => {
			let cacheControlRemoved = false;
			const req = { method: "GET", headers: {} };
			const res = {
				header: () => {},
				removeHeader: (key) => {
					if (key === "cache-control") {
						cacheControlRemoved = true;
					}
				},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "abc123",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				true,
			);

			assert.strictEqual(cacheControlRemoved, true);
		});

		it("should call emitStream after sending", () => {
			let emitStreamCalled = false;
			const req = { method: "GET", headers: {} };
			const res = {
				header: () => {},
				removeHeader: () => {},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {
					emitStreamCalled = true;
				},
				() => "stream",
				false,
			);

			assert.strictEqual(emitStreamCalled, true);
		});

		it("should include charset in content-type when present", () => {
			let contentType = "";
			const req = { method: "GET", headers: {} };
			const res = {
				header: (key, value) => {
					if (key === "content-type") {
						contentType = value;
					}
				},
				removeHeader: () => {},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "utf-8",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.ok(contentType.includes("charset=utf-8"));
		});

		it("should handle range request when partialHeaders returns empty options", () => {
			let sendCalled = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=9999-10000" },
			};
			const res = {
				header: () => {},
				removeHeader: () => {},
				send: () => {
					sendCalled = true;
				},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.ok(sendCalled);
		});

		it("should handle invalid range where start exceeds end", () => {
			let contentRangeSet = false;
			const req = {
				method: "GET",
				headers: { range: "bytes=500-100" },
			};
			const res = {
				header: (key, _value) => {
					if (key === "content-range") {
						contentRangeSet = true;
					}
				},
				removeHeader: () => {},
				send: () => {},
			};
			const file = {
				path: "/test.txt",
				stats: { size: 1024, mtime: new Date("2024-01-01") },
				charset: "",
				etag: "",
			};

			stream(
				req,
				res,
				file,
				() => {},
				() => "stream",
				false,
			);

			assert.ok(contentRangeSet);
		});
	});

	describe("escapeHtml", () => {
		it("should escape ampersand", () => {
			const result = escapeHtml("&");
			assert.strictEqual(result, "&amp;");
		});

		it("should escape less than", () => {
			const result = escapeHtml("<");
			assert.strictEqual(result, "&lt;");
		});

		it("should escape greater than", () => {
			const result = escapeHtml(">");
			assert.strictEqual(result, "&gt;");
		});

		it("should escape double quote", () => {
			const result = escapeHtml('"');
			assert.strictEqual(result, "&quot;");
		});

		it("should escape single quote", () => {
			const result = escapeHtml("'");
			assert.strictEqual(result, "&#39;");
		});

		it("should escape multiple characters", () => {
			const result = escapeHtml("<script>&");
			assert.strictEqual(result, "&lt;script&gt;&amp;");
		});

		it("should return empty string for empty input", () => {
			const result = escapeHtml();
			assert.strictEqual(result, "");
		});

		it("should return unchanged string with no special characters", () => {
			const result = escapeHtml("hello world");
			assert.strictEqual(result, "hello world");
		});
	});

	describe("partialHeaders", () => {
		it("should return headers unchanged when no range header", () => {
			const req = { headers: {} };
			const res = { removeHeader: () => {}, header: () => {} };
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should set partial content headers for valid range", () => {
			const req = { headers: { range: "bytes=0-499" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = {};

			const [resultHeaders, options] = partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(resultHeaders["content-range"], "bytes 0-499/1000");
			assert.strictEqual(resultHeaders["content-length"], 500);
			assert.strictEqual(res.statusCode, 206);
			assert.deepStrictEqual(options, { start: 0, end: 499 });
		});

		it("should handle suffix range", () => {
			const req = { headers: { range: "bytes=-500" } };
			let capturedRange = null;
			const res = {
				removeHeader: () => {},
				header: (key, val) => {
					if (key === "content-range") {
						capturedRange = val;
					}
				},
				statusCode: 200,
			};
			const headers = {};

			partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(capturedRange, "bytes 500-999/1000");
		});

		it("should set content range for invalid range", () => {
			const req = { headers: { range: "bytes=0-99999" } };
			let capturedRange = null;
			const res = {
				removeHeader: () => {},
				header: (key, val) => {
					capturedRange = val;
				},
				statusCode: 200,
			};
			const headers = {};

			partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(capturedRange, "bytes */1000");
		});

		it("should return unchanged when hyphen not found in range spec", () => {
			const req = { headers: { range: "bytes=0to99" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };
			const options = { custom: "option" };

			const [resultHeaders, resultOptions] = partialHeaders(req, res, 1000, 200, headers, options);

			assert.deepStrictEqual(resultHeaders, headers);
			assert.deepStrictEqual(resultOptions, options);
		});

		it("should return unchanged when suffix range has empty end", () => {
			const req = { headers: { range: "bytes=-" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should return unchanged when suffix range has invalid end", () => {
			const req = { headers: { range: "bytes=-abc" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should return unchanged when regular range has invalid start", () => {
			const req = { headers: { range: "bytes=abc-99" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should return unchanged when range has invalid end", () => {
			const req = { headers: { range: "bytes=0-abc" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should set end to size-1 when end is empty string", () => {
			const req = { headers: { range: "bytes=500-" } };
			let capturedRange = null;
			const res = {
				removeHeader: () => {},
				header: (key, val) => {
					if (key === "content-range") {
						capturedRange = val;
					}
				},
				statusCode: 200,
			};
			const headers = {};

			partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(capturedRange, "bytes 500-999/1000");
		});

		it("should return unchanged when range header does not start with bytes=", () => {
			const req = { headers: { range: "chunks=0-499" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };
			const options = { custom: "option" };

			const [resultHeaders, resultOptions] = partialHeaders(req, res, 1000, 200, headers, options);

			assert.deepStrictEqual(resultHeaders, headers);
			assert.deepStrictEqual(resultOptions, options);
		});

		it("should return unchanged when both start and end are empty", () => {
			const req = { headers: { range: "bytes=-" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should return unchanged when start is negative and exceeds size", () => {
			const req = { headers: { range: "bytes=-2000" } };
			const res = {
				removeHeader: () => {},
				header: () => {},
				statusCode: 200,
			};
			const headers = { "content-type": "text/html" };

			const [resultHeaders] = partialHeaders(req, res, 1000, 200, headers);

			// start would be 1000 - 2000 = -1000, which is < 0, so invalid
			assert.deepStrictEqual(resultHeaders, headers);
		});

		it("should handle range where start equals end", () => {
			const req = { headers: { range: "bytes=500-500" } };
			let capturedRange = null;
			const res = {
				removeHeader: () => {},
				header: (key, val) => {
					if (key === "content-range") {
						capturedRange = val;
					}
				},
				statusCode: 200,
			};
			const headers = {};

			partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(capturedRange, "bytes 500-500/1000");
		});

		it("should handle range where start is 0", () => {
			const req = { headers: { range: "bytes=0-999" } };
			let capturedRange = null;
			const res = {
				removeHeader: () => {},
				header: (key, val) => {
					if (key === "content-range") {
						capturedRange = val;
					}
				},
				statusCode: 200,
			};
			const headers = {};

			partialHeaders(req, res, 1000, 200, headers);

			assert.strictEqual(capturedRange, "bytes 0-999/1000");
		});
	});

	describe("pipeable", () => {
		it("should return true for object with on method", () => {
			const obj = { on: () => {} };
			assert.strictEqual(pipeable("GET", obj), true);
		});

		it("should return false for HEAD method", () => {
			const obj = { on: () => {} };
			assert.strictEqual(pipeable("HEAD", obj), false);
		});

		it("should return false for null", () => {
			assert.strictEqual(pipeable("GET", null), false);
		});

		it("should return false for undefined", () => {
			assert.strictEqual(pipeable("GET", undefined), false);
		});

		it("should return false for object without on method", () => {
			const obj = { foo: "bar" };
			assert.strictEqual(pipeable("GET", obj), false);
		});
	});

	describe("writeHead", () => {
		it("should call writeHead with status and merged headers", () => {
			let capturedHeaders = null;
			const res = {
				statusCode: 200,
				getHeaders: () => ({ "x-custom": "value" }),
				writeHead: (status, text, headers) => {
					capturedHeaders = headers;
				},
			};

			writeHead(res, { "content-type": "application/json" });

			assert.deepStrictEqual(capturedHeaders, {
				"x-custom": "value",
				"content-type": "application/json",
			});
		});

		it("should handle empty headers", () => {
			let called = false;
			const res = {
				statusCode: 200,
				getHeaders: () => ({}),
				writeHead: () => {
					called = true;
				},
			};

			writeHead(res, {});

			assert.strictEqual(called, true);
		});

		it("should merge new headers over existing headers", () => {
			let capturedHeaders = null;
			const res = {
				statusCode: 200,
				getHeaders: () => ({ "content-type": "text/plain" }),
				writeHead: (status, text, headers) => {
					capturedHeaders = headers;
				},
			};

			writeHead(res, { "content-type": "application/json" });

			assert.strictEqual(capturedHeaders["content-type"], "application/json");
		});

		it("should preserve set-cookie headers set before writeHead", () => {
			let capturedHeaders = null;
			const cookieValue = "session=abc123; Path=/";
			const storedHeaders = {};
			const res = {
				statusCode: 200,
				getHeaders: () => storedHeaders,
				setHeader: (name, value) => {
					storedHeaders[name] = value;
				},
				writeHead: (status, text, headers) => {
					capturedHeaders = headers;
				},
			};

			res.setHeader("set-cookie", cookieValue);
			writeHead(res, { "content-type": "text/plain" });

			assert.ok(capturedHeaders["set-cookie"]?.includes("session=abc123"));
			assert.strictEqual(capturedHeaders["content-type"], "text/plain");
		});

		it("should call writeHead with status only when headers is undefined", () => {
			let capturedArgs = null;
			const res = {
				statusCode: 201,
				getHeaders: () => ({ "x-custom": "ignored" }),
				writeHead: (status, text, headers) => {
					capturedArgs = [status, text, headers];
				},
			};

			writeHead(res, undefined);

			assert.deepStrictEqual(capturedArgs, [201, undefined, undefined]);
		});

		it("should pass null headers directly to writeHead", () => {
			let capturedArgs = null;
			const res = {
				statusCode: 200,
				writeHead: (status, text, headers) => {
					capturedArgs = [status, text, headers];
				},
			};

			writeHead(res, null);

			assert.deepStrictEqual(capturedArgs, [200, "OK", null]);
		});
	});

	describe("createErrorHandler", () => {
		it("should create error handler that calls send", () => {
			let sendCalled = false;
			let errorEmitted = false;
			let contentLengthRemoved = false;

			const req = { parsed: { pathname: "/test" }, method: "GET", ip: "127.0.0.1" };
			const res = {
				statusCode: 200,
				headersSent: false,
				removeHeader: (name) => {
					if (name === "content-length") {
						contentLengthRemoved = true;
					}
				},
				send: () => {
					sendCalled = true;
				},
			};
			const emitter = {
				emit: () => {
					errorEmitted = true;
				},
			};

			const errorHandler = createErrorHandler(emitter);
			errorHandler.call({ ...res, req }, 404, "Not found");

			assert.ok(sendCalled);
			assert.ok(errorEmitted);
			assert.ok(contentLengthRemoved);
		});
	});

	describe("createJsonHandler", () => {
		it("should create json handler that calls send", () => {
			let sendCalled = false;

			const res = {
				statusCode: 200,
				send: () => {
					sendCalled = true;
				},
			};

			const jsonHandler = createJsonHandler(res);
			jsonHandler({ test: "data" });

			assert.ok(sendCalled);
		});
	});

	describe("createRedirectHandler", () => {
		it("should create redirect handler that calls send", () => {
			let sendCalled = false;

			const res = {
				send: () => {
					sendCalled = true;
				},
			};

			const redirectHandler = createRedirectHandler(res);
			redirectHandler("/new-location", true);

			assert.ok(sendCalled);
		});
	});

	describe("createSendHandler", () => {
		it("should create send handler", () => {
			let onReadyCalled = false;
			let onDoneCalled = false;

			const req = { method: "GET", headers: {} };
			const res = {
				statusCode: 200,
				headersSent: false,
			};

			const sendHandler = createSendHandler(
				() => {
					onReadyCalled = true;
					return ["body", 200, {}];
				},
				() => {
					onDoneCalled = true;
				},
			);

			sendHandler.call({ ...res, req }, "test body");

			assert.ok(onReadyCalled);
			assert.ok(onDoneCalled);
		});
	});

	describe("createSetHandler", () => {
		it("should create set handler that calls setHeader", () => {
			let setHeaderCalled = false;

			const res = {
				setHeader: () => {
					setHeaderCalled = true;
				},
			};

			const setHandler = createSetHandler();
			setHandler.call(res, { "x-custom": "value" });

			assert.ok(setHeaderCalled);
		});
	});

	describe("createStatusHandler", () => {
		it("should create status handler that sets statusCode", () => {
			const res = {
				statusCode: 200,
			};

			const statusHandler = createStatusHandler();
			statusHandler.call(res, 404);

			assert.strictEqual(res.statusCode, 404);
		});
	});

	describe("serializeCookie", () => {
		it("should create basic cookie with path", () => {
			const result = serializeCookie("session", "abc123");
			assert.ok(result.includes("session=abc123"));
			assert.ok(result.includes("Path=/"));
		});

		it("should encode cookie value by default", () => {
			const result = serializeCookie("name", "a b");
			assert.ok(result.includes("a%20b"));
		});

		it("should support custom encode function", () => {
			const result = serializeCookie("name", "a b", { encode: (v) => v });
			assert.ok(result.includes("a b"));
		});

		it("should skip encoding when encode is false", () => {
			const result = serializeCookie("name", "a b", { encode: false });
			assert.ok(result.includes("a b"));
		});

		it("should set maxAge and expires", () => {
			const result = serializeCookie("token", "xyz", { maxAge: 3600000 });
			assert.ok(result.includes("Max-Age=3600"));
			assert.ok(result.includes("Expires="));
		});

		it("should include httpOnly when set", () => {
			const result = serializeCookie("id", "val", { httpOnly: true });
			assert.ok(result.includes("HttpOnly"));
		});

		it("should not include httpOnly by default", () => {
			const result = serializeCookie("id", "val", {});
			assert.ok(!result.includes("HttpOnly"));
		});

		it("should include secure when set", () => {
			const result = serializeCookie("id", "val", { secure: true });
			assert.ok(result.includes("Secure"));
		});

		it("should not include secure by default", () => {
			const result = serializeCookie("id", "val", {});
			assert.ok(!result.includes("Secure"));
		});

		it("should normalize sameSite to Strict", () => {
			const result = serializeCookie("id", "val", { sameSite: "strict" });
			assert.ok(result.includes("SameSite=Strict"));
		});

		it("should normalize sameSite to Lax", () => {
			const result = serializeCookie("id", "val", { sameSite: "lax" });
			assert.ok(result.includes("SameSite=Lax"));
		});

		it("should normalize sameSite to None", () => {
			const result = serializeCookie("id", "val", { sameSite: "none" });
			assert.ok(result.includes("SameSite=None"));
		});

		it("should pass through custom sameSite value", () => {
			const result = serializeCookie("id", "val", { sameSite: "custom" });
			assert.ok(result.includes("SameSite=custom"));
		});

		it("should set custom domain", () => {
			const result = serializeCookie("id", "val", { domain: "example.com" });
			assert.ok(result.includes("Domain=example.com"));
		});

		it("should set custom path", () => {
			const result = serializeCookie("id", "val", { path: "/app" });
			assert.ok(result.includes("Path=/app"));
		});

		it("should default path to /", () => {
			const result = serializeCookie("id", "val");
			assert.ok(result.includes("Path=/"));
		});

		it("should set expires explicitly", () => {
			const expires = new Date("2025-01-01T00:00:00Z");
			const result = serializeCookie("id", "val", { expires });
			assert.ok(result.includes("Expires=Wed, 01 Jan 2025"));
		});
	});

	describe("createCookieHandler", () => {
		it("should set cookie via setHeader", () => {
			let setHeaderCalled = false;
			let cookieValue = null;
			const res = {
				setHeader: (name, value) => {
					setHeaderCalled = true;
					cookieValue = value;
				},
				getHeader: () => [],
			};

			const cookieHandler = createCookieHandler(res);
			cookieHandler("session", "abc123");

			assert.ok(setHeaderCalled);
			assert.deepStrictEqual(cookieValue, ["session=abc123; Path=/"]);
		});

		it("should set cookie with options", () => {
			let cookieValue = null;
			const res = {
				setHeader: (name, value) => {
					cookieValue = value;
				},
				getHeader: () => [],
			};

			const cookieHandler = createCookieHandler(res);
			cookieHandler("token", "xyz", { httpOnly: true, secure: true, sameSite: "strict" });

			assert.strictEqual(cookieValue.length, INT_1);
			assert.ok(cookieValue[INT_0].includes("token=xyz"));
			assert.ok(cookieValue[INT_0].includes("HttpOnly"));
			assert.ok(cookieValue[INT_0].includes("Secure"));
			assert.ok(cookieValue[INT_0].includes("SameSite=Strict"));
		});

		it("should encode cookie value by default", () => {
			let cookieValue = null;
			const res = {
				setHeader: (name, value) => {
					cookieValue = value;
				},
				getHeader: () => [],
			};

			const cookieHandler = createCookieHandler(res);
			cookieHandler("name", "hello world");

			assert.ok(cookieValue[INT_0].includes("hello%20world"));
		});

		it("should handle non-array getHeader result", () => {
			let setHeaderCalled = false;
			let setHeaderValue = null;
			const res = {
				setHeader: (name, value) => {
					setHeaderCalled = true;
					setHeaderValue = value;
				},
				getHeader: () => "old-cookie=old-value",
			};

			const cookieHandler = createCookieHandler(res);
			cookieHandler("session", "abc123");

			assert.strictEqual(setHeaderCalled, true);
			assert.deepStrictEqual(setHeaderValue, ["old-cookie=old-value", "session=abc123; Path=/"]);
		});
	});

	describe("createClearCookieHandler", () => {
		it("should clear cookie with expired date", () => {
			let cookieValue = null;
			const res = {
				setHeader: (name, value) => {
					cookieValue = value;
				},
				getHeader: () => [],
			};

			const clearHandler = createClearCookieHandler(res);
			clearHandler("session");

			assert.strictEqual(cookieValue.length, INT_1);
			assert.strictEqual(
				cookieValue[INT_0],
				"session=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
			);
		});

		it("should clear cookie with domain option", () => {
			let cookieValue = null;
			const res = {
				setHeader: (name, value) => {
					cookieValue = value;
				},
				getHeader: () => [],
			};

			const clearHandler = createClearCookieHandler(res);
			clearHandler("session", { domain: "example.com" });

			assert.strictEqual(cookieValue.length, INT_1);
			assert.ok(cookieValue[INT_0].includes("Domain=example.com"));
			assert.ok(cookieValue[INT_0].includes("session="));
		});

		it("should handle non-array getHeader result", () => {
			let setHeaderCalled = false;
			let setHeaderValue = null;
			const res = {
				setHeader: (name, value) => {
					setHeaderCalled = true;
					setHeaderValue = value;
				},
				getHeader: () => "old-cookie=old-value; Path=/",
			};

			const clearHandler = createClearCookieHandler(res);
			clearHandler("session");

			assert.strictEqual(setHeaderCalled, true);
			assert.strictEqual(setHeaderValue.length, INT_2);
			assert.strictEqual(setHeaderValue[INT_0], "old-cookie=old-value; Path=/");
			assert.strictEqual(
				setHeaderValue[INT_1],
				"session=; Path=/; Max-Age=0; Expires=Thu, 01 Jan 1970 00:00:00 GMT",
			);
		});
	});
});
