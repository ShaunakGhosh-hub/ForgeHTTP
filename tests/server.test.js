
import test, { before, after } from "node:test";
import assert from "node:assert/strict";

import { createForgeServer } from "../server.js";

import net from "node:net";

test("malformed request returns 400", async () => {
  const response = await new Promise((resolve, reject) => {
    const socket = net.createConnection({
      host: "127.0.0.1",
      port: server.address().port,
    });

    let responseData = "";

    socket.setEncoding("utf8");

    socket.on("connect", () => {
      socket.write(
        "INVALID REQUEST\r\n" +
        "Host: localhost\r\n" +
        "\r\n"
      );
    });

    socket.on("data", (chunk) => {
      responseData += chunk;
    });

    socket.on("end", () => {
      resolve(responseData);
    });

    socket.on("error", reject);
  });

  assert.match(response, /^HTTP\/1\.1 400/);// checks that the response string starts with HTTP/1.1 400
});

let server;
let baseURL;

before(async () => {
  server = createForgeServer();

  await new Promise((resolve) => {
    server.listen(0, "127.0.0.1", resolve);
  });

  const address = server.address();

  baseURL = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  await new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });
});

test("GET / returns 200", async () => {
  const response = await fetch(`${baseURL}/`);

  assert.equal(response.status, 200);
});

test("unknown route returns 404", async () => {
  const response = await fetch(`${baseURL}/does-not-exist`);

  assert.equal(response.status, 404);
});

test("maintenance middleware returns 503", async () => {
  const response = await fetch(`${baseURL}/maintainance`);

  assert.equal(response.status, 503);//If your middleware is working, it will intercept the request, set request.response to 503
});
