import { addRoute } from "./router.js";

export function registerRoutes() {//when your server start register routes the middleware is stored
    
    addRoute("GET", "/", () => {
        return "Hello from ForgeHTTP!";
    });

    addRoute("GET", "/products", () => {
        return JSON.stringify([
        { id: 1, name: "Laptop" },
        { id: 2, name: "Keyboard" }
        ]);
    });

    addRoute("POST", "/products", (request) => {
        return `Creating product with body: ${request.body}`;
    });
}