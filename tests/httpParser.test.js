
import test from "node:test";
import assert from "node:assert/strict";//assert is a set of functions that check if something is true. 
//If it's true, they do nothing (pass silently). If it's false, they throw an error (fail the test).

import parseRequest from "../HttpParser.js";

test("parses a valid HTTP request", () => {
  const rawRequest =
    "GET /hello HTTP/1.1\r\n" +
    "Host: localhost:8080";

  const result = parseRequest(rawRequest);

  assert.equal(result.method, "GET");
  assert.equal(result.path, "/hello");
  assert.equal(result.version, "HTTP/1.1");

  assert.equal(
    result.headers.host,
    "localhost:8080"
  );
});


test("rejects a malformed request line", () => {
  const rawRequest =
    "GET\r\n" +
    "Host: localhost:8080";

  assert.throws(() => {
    parseRequest(rawRequest);
  });
});

test("rejects an unsupported HTTP version", () => {
  const rawRequest =
    "GET /hello HTTP/9.9\r\n" +
    "Host: localhost:8080";

  assert.throws(() => {
    parseRequest(rawRequest);
  });
});

test("rejects a request without Host", () => {
  const rawRequest ="GET /hello HTTP/1.1";
  assert.throws(() => {parseRequest(rawRequest);});
});


test("Reject a header line that doesn't contain a colon", () => {
  const rawRequest = "GET /hello HTTP/1.1\r\n" +
                    "Host localhost 8080";
  assert.throws(() => {parseRequest(rawRequest);});
});

test("Reject duplicate Content-Length headers", () => {
  const rawRequest = "GET /hello HTTP/1.1\r\n" +
                    "Host: localhost 8080\r\n" +
                    "Content-Length: 5\r\n"+
                    "Content-Length: 5\r\n"
  assert.throws(() => {parseRequest(rawRequest);});
});
