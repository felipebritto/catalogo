<?php
require_once 'ProductModel.php';
require_once 'Cache.php';

class ProductController {
    private $model;
    private $cache;

    public function __construct($db) {
        $this->model = new ProductModel($db);
        $this->cache = new Cache();
    }

    public function index() {
        $cached = $this->cache->get();
        if ($cached) {
            echo json_encode($cached);
            return;
        }
        $products = $this->model->all(['page' => 1, 'pageSize' => -1]);
        $total = $this->model->count([]); // sem os filtros de paginação
        $totalPages = ceil($total / 9);
        $this->cache->set($products);
        echo json_encode($products);
    }

    public function show($id) {
        $product = $this->model->find($id);
        if ($product) echo json_encode($product);
        else { http_response_code(404); echo json_encode(["error"=>"Not found"]); }
    }

    public function store() {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!$this->validate($data)) return;
        $product = $this->model->create($data);
        http_response_code(201);
        echo json_encode($product);
    }

    public function update($id) {
        $data = json_decode(file_get_contents("php://input"), true);
        if (!$this->validate($data)) return;
        $product = $this->model->update($id,$data);
        echo json_encode($product);
    }

    public function destroy($id) {
        $this->model->delete($id);
        http_response_code(204);
    }

    private function validate($data) {
        $errors = [];
        if (empty($data['name']) || strlen($data['name'])<3 || strlen($data['name'])>80) $errors['name']="Invalid name";
        if (empty($data['price']) || $data['price']<=0) $errors['price']="Price must be > 0";
        if (empty($data['category'])) $errors['category']="Category required";
        if (!in_array($data['status'],['active','inactive'])) $errors['status']="Invalid status";

        if ($errors) {
            http_response_code(422);
            echo json_encode(["errors"=>$errors]);
            return false;
        }
        return true;
    }
}