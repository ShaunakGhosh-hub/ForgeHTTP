
import { use } from "./application.js"; 
import { timerMiddleware,loggerMiddleware, stopMiddleware, maintainenceMiddleware } from "./middleware.js";
import { registerRoutes } from "./routes.js";

export function setUpApp(){
    use(loggerMiddleware)// registered loggerMiddleware into the empty array
    use(timerMiddleware)
    use(stopMiddleware)
    use(maintainenceMiddleware)
    registerRoutes()
}

