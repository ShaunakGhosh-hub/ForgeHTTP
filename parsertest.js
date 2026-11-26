import parseRequest from "../ForgeHTTP/http-parser.js";

const rawRequest =
  "GET /hello HTTP/1.1\r\n" +
  "Host: localhost:8080\r\n" +
  "User-Agent: ForgeClient\r\n" +
  "\r\n";

const request = parseRequest(rawRequest);

console.log(request);
