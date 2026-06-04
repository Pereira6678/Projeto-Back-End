<?php
// configconecta.php
header("Content-Type: application/json; charset=UTF-8");
$host = "127.0.0.1";
$port = "3306"; // ajuste para 3306 se seu MySQL usar 3306
$dbname = "gentileza_conecta";
$user = "root";
$pass = "";

// Tenta primeiro conectar ao MySQL. Se falhar, faz fallback para SQLite local.
try {
    $pdo = new PDO("mysql:host={$host};port={$port};dbname={$dbname};charset=utf8mb4", $user, $pass);
    $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
} catch (PDOException $e) {
    // Fallback para SQLite
    $sqliteDir = realpath(__DIR__ . '/../') ?: __DIR__;
    $dataDir = $sqliteDir . DIRECTORY_SEPARATOR . 'data';
    if (!is_dir($dataDir)) @mkdir($dataDir, 0755, true);
    $sqliteFile = $dataDir . DIRECTORY_SEPARATOR . 'database.sqlite';

    try {
        $pdo = new PDO('sqlite:' . $sqliteFile);
        $pdo->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        // Enable foreign keys in SQLite
        $pdo->exec('PRAGMA foreign_keys = ON');

        // Criar tabelas caso não existam (schema adaptado para SQLite)
        $schema = <<<'SQL'
CREATE TABLE IF NOT EXISTS usuarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cpf TEXT NOT NULL UNIQUE,
    email TEXT NOT NULL UNIQUE,
    telefone TEXT NOT NULL,
    tipo TEXT NOT NULL DEFAULT 'cliente',
    senha TEXT NOT NULL,
    cep TEXT NOT NULL,
    logradouro TEXT NOT NULL,
    bairro TEXT NOT NULL,
    cidade TEXT NOT NULL,
    uf TEXT NOT NULL,
    numero TEXT NOT NULL,
    complemento TEXT DEFAULT NULL,
    nome_mae TEXT DEFAULT NULL,
    data_nascimento TEXT DEFAULT NULL,
    criado_em DATETIME DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS auth_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER DEFAULT NULL,
    challenge_type TEXT NOT NULL,
    result TEXT NOT NULL,
    detail TEXT DEFAULT NULL,
    created_at DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS itens (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    doador_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    descricao TEXT,
    categoria TEXT,
    status TEXT NOT NULL DEFAULT 'ativo',
    criado_em DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (doador_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS solicitacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    usuario_id INTEGER NOT NULL,
    item_id INTEGER NOT NULL,
    titulo TEXT NOT NULL,
    descricao TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pendente',
    criado_em DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
    FOREIGN KEY (item_id) REFERENCES itens(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS doacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    solicitacao_id INTEGER NOT NULL,
    doador_id INTEGER NOT NULL,
    quantidade INTEGER NOT NULL DEFAULT 1,
    criado_em DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (solicitacao_id) REFERENCES solicitacoes(id) ON DELETE CASCADE,
    FOREIGN KEY (doador_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS password_resets (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id INTEGER NOT NULL,
    token TEXT NOT NULL,
    expires_at DATETIME NOT NULL,
    used INTEGER NOT NULL DEFAULT 0,
    criado_em DATETIME DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES usuarios(id) ON DELETE CASCADE
);

INSERT OR IGNORE INTO usuarios (id,nome,cpf,email,telefone,tipo,senha,cep,logradouro,bairro,cidade,uf,numero,complemento,nome_mae,data_nascimento) VALUES (
    1,
    'Administrador Master',
    '00000000000',
    'master@conecta.com',
    '+5511999999999',
    'master',
    '$2y$12$GVPM2DAJ8MR5xeRYQlYUUORKnxuIi8ZswbflF/Badh1MNI6wJVnIW',
    '00000000',
    'Av. Central',
    'Centro',
    'Cidade',
    'RJ',
    '1000',
    'Usuário administrador',
    'Maria Silva',
    '1980-01-01'
);
SQL;

        // Executa statements (separando por ponto e vírgula)
        $stmts = array_filter(array_map('trim', explode(';', $schema)));
        foreach ($stmts as $s) {
            if ($s) $pdo->exec($s);
        }
    } catch (PDOException $ex) {
        echo json_encode(["error" => "Erro de conexão SQLite: " . $ex->getMessage()]);
        exit;
    }
}
