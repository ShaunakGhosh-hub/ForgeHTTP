

const middlewares = []

export function use(middleware){
    middlewares.push(middleware)
}

export function runMiddlewares(request, onComplete) {
    let index = 0;

    function next(error) {       
        if (error) {return onComplete(error);}// 1. Something went wrong? Stop.

        if(request.response){return onComplete();}
        
        if (index === middlewares.length) {
            return onComplete();//// 2. No middleware left? Finish.
        }
        
        const currentMiddleware = middlewares[index];//// 3. Take the next middleware.
        index++;

        try{
            currentMiddleware(request, next);// 4. Execute it.
        }
        catch(error){onComplete(error)}
    }
  
    next();// 5. Start with the first middleware.
}