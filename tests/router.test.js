import test from "node:test";
import assert from "node:assert/strict";

import { findRoute } from "../router.js";
import { setUpApp } from "../app.js";


setUpApp();// Register routes before testing

test("finds a registered route", () => {
  const route = findRoute("GET", "/products");

  assert.ok(route);
  assert.equal(typeof route.handler, "function");//his checks that the route object actually contains a function for its handler. This ensures you didn't accidentally register a string or undefined variable as a handler.
});

test("returns undefined for an unknown route", () => {
  const route = findRoute("GET", "/does-not-exist");

  assert.equal(route, undefined);
});

test("does not match a route with the wrong method", () => {
  const route = findRoute("POST", "/");

  assert.equal(route, undefined);
});