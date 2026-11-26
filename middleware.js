//What functions are available?

export function loggerMiddleware(request,next) {
  console.log(`[${request.method}] ${request.path}`);
  next()
}

export function timerMiddleware(request,next) {
    request.startTime = process.hrtime.bigint()
    next()
}

export function stopMiddleware(request,next) {
   if(request.path==="/stop"){
    console.log("Requst stooped by middleware")
    return;
   }
   next();
}

export function maintainenceMiddleware(request,next) {
   if(request.path==="/maintainance"){
    console.log("Requst stopped by middleware")
    request.response = {
        statusCode:503,body:"Service Unavailiable"
    }
   }
   next();//continues the middleware chain
}