
import net from "node:net";
import parseRequest from "./HttpParser.js";
import { findRoute } from "./router.js";
import { setUpApp } from "./app.js";
import { runMiddlewares } from "./application.js";


let connCt = 0;
const MAX_HEADER_SIZE = 16 * 1024; // 16 KB
const MAX_BODY_SIZE = 1 * 1024 * 1024; // 1 MB


export function createForgeServer() {
  setUpApp();//All the routes defined in app.js are added to the routes array inside router.js
const server = net.createServer((socket) => {
    connCt++;
  
    
    const clientID = connCt;

    let receivedData = Buffer.alloc(0);

    let handled = false;//Track whether we've already handled a request on this connection.

    console.log(`Client ${clientID} connected`);
    socket.setTimeout(15000);//If this socket remains inactive for approximately 15 seconds, emit a "timeout" event.

     socket.on("timeout", () => {

        if (handled) {// If already handled, don't send another response.
            socket.destroy();
            return;
        }
        
        handled = true;// Mark the request as handled.

        sendResponse(socket, 408, "Request Timeout");// Send HTTP timeout response.
    });


    socket.on("data", (chunk) => {
    if (handled) return;

    receivedData = Buffer.concat([receivedData,chunk]);

    const headerEnd = receivedData.indexOf(Buffer.from("\r\n\r\n"));//searches for the four bytes representing the header-body separator

    if (headerEnd === -1){//he header boundary hasn't arrived
        if (receivedData.length > MAX_HEADER_SIZE) { //Has the accumulated header data grown too large?
            handled = true;
            sendResponse(socket, 400, "Headers Too Large");
        }
        return
    } ;

    if (headerEnd > MAX_HEADER_SIZE) {//The header boundary has arrived
        handled = true;
        sendResponse(socket, 400, "Headers Too Large");
        return;
    }

    const rawHeaders = receivedData.subarray(0, headerEnd).toString("utf8");

    let request;// Store the Parsed the request line and headers.

    try {
      request = parseRequest(rawHeaders); // Example result:{  method: "GET",  path: "/hello",  version: "HTTP/1.1",  headers: { host: "localhost:8080" }}
    } catch (error) {
      handled = true;// Prevent further request processing.
      sendResponse(socket, 400, "Bad Request");// Send an HTTP 400 response and close the socket.
      return;
    }

    
    const transferEncoding = request.headers["transfer-encoding"];
    const rawContentLength = request.headers["content-length"];

    if (transferEncoding !== undefined && rawContentLength !== undefined) {
        handled = true;
        sendResponse(socket, 400, "Bad Request");
        return;
    }

    if (transferEncoding !== undefined) { // If the client uses Transfer-Encoding, reject the request because ForgeHTTP doesn't support it yet
        handled = true;
        sendResponse(socket,501,"Transfer Encoding Not Implemented");
        return;
    }

    let contentLength = 0; // No Content-Length is needed here.If the header is missing:no for get reqs

    if (rawContentLength !== undefined) {
        // Content-Length must contain decimal digits only.

        if (/^\d+$/.test(rawContentLength) == false) {//The entire string must contain one or more digits and nothing else.
            handled = true;
            sendResponse(socket, 400, "Invalid Content-Length");
            return;
        }

        contentLength = Number(rawContentLength);

        if (Number.isSafeInteger(contentLength) == false) {//checks that a value is an integer within JS safe integer range.
            handled = true;
            sendResponse(socket, 400, "Invalid Content-Length");
            return;
        }
    }

    // Reject bodies that exceed our configured limit.
    if (contentLength > MAX_BODY_SIZE) {
        handled = true;
        sendResponse(socket, 413, "Payload Too Large");
        return;
    }

    const bodyStart = headerEnd + 4;

    const availableBodyBytes =
      receivedData.length - bodyStart;

    if (availableBodyBytes < contentLength) {
      console.log("Body incomplete. Waiting...");
      return;
    }

    const bodyBuffer = receivedData.subarray(bodyStart,bodyStart + contentLength);

    request.body = bodyBuffer.toString("utf8");

    handled = true;

    console.log("Parsed request:", request);

    //i have a parsed req , run the middleware pipeline
    runMiddlewares(request,(error)=>{
        if(error){
            console.log("Middleware error")
            sendResponse(socket,500,"Internal server error")
            return;
        }
        if(request.response){
            sendResponse(socket,request.response.statusCode,request.response.body)
            return // this prevents router from running
        }
        
        const matchedRoute = findRoute(request.method,request.path);// Search the routes array inside router.js
        //Returns the matching route object, or undefined if no route matches.

        if (!matchedRoute) {sendResponse(socket, 404, "Not Found");return;}

        try {
        const responseBody = matchedRoute.handler(request);//now the func in the route executes
        const endTime = process.hrtime.bigint()
        const duration = Number(endTime - request.startTime)/1000000
        console.log(`${request.method} for ${request.path} completed in ${duration.toFixed(2)} ms`)
        sendResponse(socket, 200, responseBody);
        } 
        catch (error) {
        console.error(error);
        sendResponse(socket,500,"Internal Server Error");
        }
        })
  });

    socket.on("end", () => {
        console.log(`Client ${clientID} finished sending data`);
    });

    socket.on("close", () => {
        console.log(`Client ${clientID} connection closed`);
    });

    socket.on("error", (error) => {console.log(error.message);});
  });
  return server
}

function sendResponse(socket, statusCode, body) {
    if (socket.destroyed || socket.writableEnded) {//If this socket has already been destroyed OR its writable side has already been ended, exit sendResponse() without writing anything.
        return;
    }
    const statusMessages = {
        200: "OK",
        400: "Bad Request",
        404: "Not Found",
        408: "Request Timeout",
        413: "Payload Too Large",
        431: "Request Header Fields Too Large",
        500: "Internal Server Error",
        501: "Not Implemented",
        503: "Service Unavailiable"
    };

    const responseBody = String(body);

    const bodyLength = Buffer.byteLength(responseBody,"utf8");

    const response =
        `HTTP/1.1 ${statusCode} ${statusMessages[statusCode]}\r\n` +
        "Content-Type: text/plain; charset=utf-8\r\n" +
        `Content-Length: ${bodyLength}\r\n` +
        "Connection: close\r\n" +
        "\r\n" +
        responseBody;

    socket.end(response);
}

