<?php
require_once __DIR__ . "/configconecta.php";
session_start();
header("Content-Type: application/json; charset=UTF-8");
$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;
function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

// Create item
if ($method==='POST' && isset($_GET['action']) && $_GET['action']==='create') {
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        respond(['error'=>'Autenticação obrigatória'],401);
    }
    if (!in_array($_SESSION['user_tipo'], ['parceiro','admin'])) {
        respond(['error'=>'Acesso negado'],403);
    }

    $nome = trim($body['nome'] ?? '');
    $descricao = trim($body['descricao'] ?? '');
    $categoria = trim($body['categoria'] ?? '');
    $doador_id = $_SESSION['user_id'];

    if (!$nome) respond(['error'=>'Nome do produto obrigatório'],400);
    try {
        $stmt = $pdo->prepare("INSERT INTO itens (doador_id,nome,descricao,categoria) VALUES (?,?,?,?)");
        $stmt->execute([$doador_id,$nome,$descricao,$categoria]);
        respond(['success'=>'Item criado','id'=>$pdo->lastInsertId()],201);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// List items
if ($method==='GET') {
    $stmt = $pdo->query("SELECT i.id,i.doador_id,i.nome,i.descricao,i.categoria,i.status,i.criado_em,u.nome as doador_nome FROM itens i LEFT JOIN usuarios u ON u.id=i.doador_id ORDER BY i.id DESC");
    respond(['success'=>true,'itens'=>$stmt->fetchAll(PDO::FETCH_ASSOC)]);
}
respond(['error'=>'Rota inválida'],404);
