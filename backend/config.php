<?php
// Caminho do arquivo SQLite
$dbFile = __DIR__ . "/database.sqlite";

// Criar arquivo se não existir
if (!file_exists($dbFile)) {
    touch($dbFile);
}

try {
    $db = new PDO("sqlite:" . $dbFile);
    $db->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);

    // Criar tabela se não existir
    $db->exec("CREATE TABLE IF NOT EXISTS products (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        name TEXT NOT NULL,
        price REAL NOT NULL CHECK(price > 0),
        category TEXT NOT NULL,
        status TEXT CHECK(status IN ('active','inactive')) DEFAULT 'active',
        createdAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )");
    
} catch (Exception $e) {
    die("Erro de conexão: " . $e->getMessage());
}

// Definição da chave de API

define("API_KEY", "ET2AN3E6s69o7tMGZ1j906rs"); // chave para escrita