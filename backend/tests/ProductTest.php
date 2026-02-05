<?php
use PHPUnit\Framework\TestCase;

require_once __DIR__."/../ProductModel.php";

class ProductTest extends TestCase {
    private $db;
    private $model;

    protected function setUp(): void {
        $this->db = new PDO("sqlite::memory:");
        $this->db->exec("CREATE TABLE products (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT, price REAL, category TEXT, status TEXT, createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
        )");
        $this->model = new ProductModel($this->db);
    }

    public function testCreateProduct() {
        $product = $this->model->create([
            'name'=>'Teclado',
            'price'=>100,
            'category'=>'Periféricos',
            'status'=>'active'
        ]);
        $this->assertEquals('Teclado',$product['name']);
    }

    public function testFindProduct() {
        $p = $this->model->create([
            'name'=>'Mouse',
            'price'=>50,
            'category'=>'Periféricos',
            'status'=>'active'
        ]);
        $found = $this->model->find($p['id']);
        $this->assertEquals('Mouse',$found['name']);
    }
}