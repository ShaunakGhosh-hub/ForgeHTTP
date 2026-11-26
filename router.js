
const routes = [];

export function addRoute(method, path, handler) {
  routes.push({method,path,handler});
}

export function findRoute(method, path) {
  return routes.find((route) => {
    return (route.method === method && route.path === path);
  });
}
