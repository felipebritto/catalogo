<?php
class ProductModel {
    private $db;
    public function __construct($db) { $this->db = $db; }

    public function all($filters=[]) {
        $sql = "SELECT * FROM products WHERE 1=1";
        $params = [];

        if (!empty($filters['q'])) {
            $sql .= " AND name LIKE ?";
            $params[] = "%".$filters['q']."%";
        }
        if (!empty($filters['status'])) {
            $sql .= " AND status = ?";
            $params[] = $filters['status'];
        }
        if (!empty($filters['sort'])) {
            switch($filters['sort']) {
                case 'price_asc': $sql .= " ORDER BY price ASC"; break;
                case 'price_desc': $sql .= " ORDER BY price DESC"; break;
                case 'created_desc': $sql .= " ORDER BY createdAt DESC"; break;
            }
        }
        // if (!empty($filters['page']) && !empty($filters['pageSize'])) {
        //     $offset = ($filters['page']-1)*$filters['pageSize'];
        //     $sql .= " LIMIT ? OFFSET ?";
        //     $params[] = (int)$filters['pageSize'];
        //     $params[] = (int)$offset;
        // }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        return $stmt->fetchAll(PDO::FETCH_ASSOC);
    }

    public function count($filters=[]) {
        $sql = "SELECT COUNT(*) as total FROM products WHERE 1=1";
        $params = [];

        if (!empty($filters['q'])) {
            $sql .= " AND name LIKE ?";
            $params[] = "%".$filters['q']."%";
        }
        if (!empty($filters['status'])) {
            $sql .= " AND status = ?";
            $params[] = $filters['status'];
        }

        $stmt = $this->db->prepare($sql);
        $stmt->execute($params);
        $result = $stmt->fetch(PDO::FETCH_ASSOC);
        return $result['total'] ?? 0;
    }

    public function find($id) {
        $stmt = $this->db->prepare("SELECT * FROM products WHERE id=?");
        $stmt->execute([$id]);
        return $stmt->fetch(PDO::FETCH_ASSOC);
    }

    public function create($data) {
        $stmt = $this->db->prepare("INSERT INTO products (name,price,category,status) VALUES (?,?,?,?)");
        $stmt->execute([$data['name'],$data['price'],$data['category'],$data['status']]);
        return $this->find($this->db->lastInsertId());
    }

    public function update($id,$data) {
        $stmt = $this->db->prepare("UPDATE products SET name=?, price=?, category=?, status=? WHERE id=?");
        $stmt->execute([$data['name'],$data['price'],$data['category'],$data['status'],$id]);
        return $this->find($id);
    }

    public function delete($id) {
        $stmt = $this->db->prepare("DELETE FROM products WHERE id=?");
        return $stmt->execute([$id]);
    }
}