import net from "node:net";

const client = net.connect(8080, "127.0.0.1", () => {

    console.log("Connected to ForgeHTTP");

    // Claim that we're sending a 100-byte body.
    // But intentionally send only 5 bytes.
    const request =
        "POST /products HTTP/1.1\r\n" +
        "Host: localhost:8080\r\n" +
        "Content-Length: 100\r\n" +
        "\r\n" +
        "Hello";

    client.write(request);

    console.log("Sent incomplete request.");
});

// Observe the server response.
client.on("data", (chunk) => {
    console.log("Server response:");
    console.log(chunk.toString());
});

client.on("end", () => {
    console.log("Server ended the connection.");
});

client.on("error", (error) => {
    console.error(error.message);
});