<?php
class Router {
    private $routes = [];

    public function add($method, $path, $handler) {
        $this->routes[] = compact('method','path','handler');
    }

    public function dispatch($method, $uri) {
        foreach ($this->routes as $route) {
            $pattern = "@^" . preg_replace('/\{id\}/', '(\d+)', $route['path']) . "$@";
            if ($method === $route['method'] && preg_match($pattern, $uri, $matches)) {
                return call_user_func_array($route['handler'], array_slice($matches,1));
            }
        }
        http_response_code(404);
        echo json_encode(["error"=>"Not Found"]);
    }
}