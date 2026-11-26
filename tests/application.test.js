import test from "node:test";
import assert from "node:assert/strict";

import { use, runMiddlewares } from "../application.js";
import { stopMiddleware } from "../middleware.js";

test("stop middleware prevents the next middleware from running", () => {
  let completed = false;

  use(stopMiddleware);

  runMiddlewares({ path: "/stop" }, () => {
    completed = true;
  });

  assert.equal(completed, false);
});

//This tests that the middlewares array executes in the exact order they were used, 
// and that next() successfully passes control to the next one.
test("middleware executes in registration order", () => {
  const order = [];
  const request = {};

  use((req, next) => {
    order.push("first");
    next();
  });

  use((req, next) => {
    order.push("second");
    next();
  });

  runMiddlewares(request, (error) => {
    assert.equal(error, undefined);//Checks that no error was passed
    assert.deepEqual(order, ["first", "second"]);//Checks that the array is exactly ["first", "second"]
  });
});