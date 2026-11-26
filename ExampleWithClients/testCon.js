import net from "node:net";

function fireRequest(id) {
  return new Promise((resolve) => {
    const client = net.connect(8080, "127.0.0.1", () => {
      // Send a valid HTTP GET request
      client.write(`GET /hello HTTP/1.1\r\nHost: 127.0.0.1:8080\r\n\r\n`);
    });

    let response = "";

    client.on("data", (data) => {
      response += data.toString();
    });

    client.on("end", () => {
      console.log(`✅ Request ${id} finished: ${response.split("\r\n")[0]}`);
      resolve();
    });
  });
}

async function main() {
  console.log("Firing 5 concurrent requests...\n");
  
  // Promise.all fires them all at the exact same time
  await Promise.all([
    fireRequest(1),
    fireRequest(2),
    fireRequest(3),
    fireRequest(4),
    fireRequest(5)
  ]);

  console.log("\nAll 5 finished independently!");
}

main();