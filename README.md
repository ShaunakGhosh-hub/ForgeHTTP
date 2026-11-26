# ForgeHTTP

A lightweight HTTP/1.1 server built from raw TCP sockets using Node.js. ForgeHTTP explores how HTTP servers work internally by implementing request parsing, routing, middleware, response generation, and validation without relying on Node's built-in `http` module.

## Overview

ForgeHTTP is a learning-focused backend project designed to understand the fundamentals of networking and server architecture.

It uses Node.js's `net` module to establish TCP connections and process incoming HTTP requests.

## Features

- TCP server built with `node:net`
- Custom HTTP request parser
- HTTP method and path-based routing
- Middleware pipeline with `next()` control
- HTTP response generation
- Request header and body size limits
- `Content-Length` validation
- Unsupported `Transfer-Encoding` rejection
- Socket inactivity timeout handling
- Error handling for malformed requests and unmatched routes
- Unit and integration tests using Node.js's built-in test runner

## Architecture

```mermaid
flowchart TD
    A[Client] --> B[TCP Socket]
    B --> C[Receive Request Bytes]
    C --> D[HTTP Request Parser]
    D --> E[Request Validation]
    E --> F[Middleware Pipeline]
    F --> G[Router]
    G --> H[Route Handler]
    H --> I[HTTP Response Generator]
    I --> J[Socket Response]
    J --> A
```

## Request Lifecycle

1. A client establishes a TCP connection.
2. ForgeHTTP receives request data through the socket.
3. The parser extracts the request method, path, HTTP version, and headers.
4. The server validates request framing and size limits.
5. Registered middleware executes in order.
6. The router finds a matching method and path.
7. The route handler generates the response body.
8. ForgeHTTP constructs an HTTP response and closes the connection.

## Tech Stack

- Node.js
- JavaScript ES Modules
- TCP sockets (`node:net`)
- Node.js Test Runner (`node:test`)
- Git and GitHub

## Getting Started

### Prerequisites

- Node.js installed
- Git installed

### Run the server

```bash
node start.js
```

The server listens on port `8080` by default.

### Run the tests

```bash
node --test
```

The project includes parser, router, middleware, and integration tests.

## Design Decisions

- **Raw TCP sockets:** Used to understand HTTP communication beneath higher-level server abstractions.
- **Custom request parsing:** Makes HTTP request structure and framing explicit.
- **Middleware pipeline:** Separates cross-cutting request logic from route handling.
- **Modular architecture:** Keeps parsing, routing, middleware, and server startup in separate modules.
- **Automated testing:** Uses the built-in Node.js test runner to avoid external testing dependencies.

## Current Limitations

ForgeHTTP is an educational implementation and is not intended to replace production HTTP servers.

Current limitations include:

- Supports HTTP/1.1 request parsing only
- Does not support chunked transfer encoding
- Uses a simplified request and response model
- Does not implement persistent keep-alive connections
- Has not undergone production-grade security or performance testing

## Learning Outcomes

This project strengthened my understanding of:

- TCP communication and socket programming
- HTTP request and response structure
- Request framing and validation
- Middleware and routing architecture
- Error handling and resource limits
- Unit and integration testing

## Author

Shaunak Ghosh
