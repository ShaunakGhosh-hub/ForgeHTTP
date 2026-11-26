import { createForgeServer } from "./server.js";

const PORT = 8080;

const server = createForgeServer();

server.listen(PORT, () => {
  console.log(`ForgeHTTP running on port ${PORT}`);
});