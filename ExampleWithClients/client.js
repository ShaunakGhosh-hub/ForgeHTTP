import net from "node:net";

const client = net.connect(8080, "127.0.0.1", () => {
  console.log("Connected to Server");

  const body = JSON.stringify({name: "Shaunak",age: 19});

  const contentLength = Buffer.byteLength(body, "utf8");

  const request =
    `POST /hello HTTP/1.1\r\n` +
    `Host: localhost:8080\r\n` +
    `User-Agent: ForgeClient\r\n` +
    `Content-Type: application/json\r\n` +
    `Content-Length: ${contentLength}\r\n` +
    `\r\n` +
    body;

  client.write(request);
});

client.on("data", (chunk) => {
  console.log("Server response:", chunk.toString());
});

client.on("error", (error) => {
  console.error("Connection error:", error.message);
});

client.on("end", () => {
  console.log("Server closed the connection.");
});
// import net from "node:net"
// function connectClient(clientNumber) {
//   const client = net.connect(8080, "127.0.0.1", () => {
//     console.log(`Client ${clientNumber} connected`);

//     client.write(`Hello from client ${clientNumber}`);
//   });

//   client.on("data", (data) => {
//     console.log(
//       `Client ${clientNumber} received:`,
//       data.toString()
//     );

//     client.end();
//   });

//   client.on("error", (error) => {
//     console.error(`Client ${clientNumber}:`, error.message);
//   });
// }

// connectClient(1);
// connectClient(2);
// connectClient(3);
