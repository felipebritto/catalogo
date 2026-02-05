<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, X-API-KEY");
header("Content-Type: application/json");
require_once 'config.php';
require_once 'Router.php';
require_once 'ProductController.php';

function requireApiKey() {
    $headers = getallheaders();
    if (!isset($headers['X-API-KEY']) || $headers['X-API-KEY'] !== API_KEY) {
        http_response_code(401);
        echo json_encode(["error" => "Unauthorized"]);
        exit;
    }
}

$router = new Router();
$controller = new ProductController($db);

// Se for uma requisição OPTIONS, apenas responder 200 e sair
if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

// Rotas de leitura (sem autenticação)
$router->add('GET','/products',[$controller,'index']);
$router->add('GET','/products/{id}',[$controller,'show']);

// Rotas de escrita (com autenticação)
$router->add('POST','/products', function() use ($controller) {
    requireApiKey();
    $controller->store();
});

$router->add('PUT','/products/{id}', function($id) use ($controller) {
    requireApiKey();
    $controller->update($id);
});

$router->add('DELETE','/products/{id}', function($id) use ($controller) {
    requireApiKey();
    $controller->destroy($id);
});

// Dispatcher
$method = $_SERVER['REQUEST_METHOD'];
$uri = strtok($_SERVER['REQUEST_URI'],'?');
$router->dispatch($method,$uri);