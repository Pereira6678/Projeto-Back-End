<?php
require_once __DIR__ . "/configconecta.php";
session_start();
header("Content-Type: application/json; charset=UTF-8");
$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;
function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

// Create request
if ($method==='POST' && isset($_GET['action']) && $_GET['action']==='create') {
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        respond(['error'=>'Autenticação obrigatória'],401);
    }

    $item_id = (int)($body['item_id'] ?? 0);
    $titulo = trim($body['titulo'] ?? '');
    $descricao = trim($body['descricao'] ?? '');
    $usuario_id = $_SESSION['user_id'];

    if (!$item_id || !$descricao) respond(['error'=>'Campos obrigatórios'],400);
    if (!$titulo) {
        $titulo = 'Interesse no item #' . $item_id;
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM itens WHERE id=?");
        $stmt->execute([$item_id]);
        if (!$stmt->fetch(PDO::FETCH_ASSOC)) {
            respond(['error'=>'Item não encontrado'],404);
        }
        $stmt = $pdo->prepare("INSERT INTO solicitacoes (usuario_id,item_id,titulo,descricao,status) VALUES (?,?,?,?, 'pendente')");
        $stmt->execute([$usuario_id,$item_id,$titulo,$descricao]);
        respond(['success'=>'Solicitação criada','id'=>$pdo->lastInsertId()],201);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// List requests (all or by usuario_id)
if ($method==='GET') {
    if (isset($_GET['usuario_id'])) {
        $uid = (int)$_GET['usuario_id'];
        $stmt = $pdo->prepare("SELECT s.id,s.usuario_id,s.item_id,s.titulo,s.descricao,s.status,s.criado_em,u.nome as usuario_nome,i.nome as item_nome FROM solicitacoes s LEFT JOIN usuarios u ON u.id=s.usuario_id LEFT JOIN itens i ON i.id=s.item_id WHERE s.usuario_id=? ORDER BY s.criado_em DESC");
        $stmt->execute([$uid]);
        respond(['success'=>true,'solicitacoes'=>$stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    if (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true && $_SESSION['user_tipo'] === 'parceiro') {
        $stmt = $pdo->prepare("SELECT s.id,s.usuario_id,s.item_id,s.titulo,s.descricao,s.status,s.criado_em,u.nome as usuario_nome,i.nome as item_nome FROM solicitacoes s LEFT JOIN usuarios u ON u.id=s.usuario_id LEFT JOIN itens i ON i.id=s.item_id WHERE i.doador_id=? ORDER BY s.criado_em DESC");
        $stmt->execute([$_SESSION['user_id']]);
        respond(['success'=>true,'solicitacoes'=>$stmt->fetchAll(PDO::FETCH_ASSOC)]);
    }

    // all (admin or public fallback)
    $stmt = $pdo->query("SELECT s.id,s.usuario_id,s.item_id,s.titulo,s.descricao,s.status,s.criado_em,u.nome as usuario_nome,i.nome as item_nome FROM solicitacoes s LEFT JOIN usuarios u ON u.id=s.usuario_id LEFT JOIN itens i ON i.id=s.item_id ORDER BY s.criado_em DESC");
    respond(['success'=>true,'solicitacoes'=>$stmt->fetchAll(PDO::FETCH_ASSOC)]);
}

// Update status
if (($method==='PUT' || $method==='POST') && isset($_GET['action']) && $_GET['action']==='update') {
    if (!isset($_SESSION['logged_in']) || $_SESSION['logged_in'] !== true) {
        respond(['error'=>'Autenticação obrigatória'],401);
    }
    if (!in_array($_SESSION['user_tipo'], ['parceiro','admin'])) {
        respond(['error'=>'Acesso negado'],403);
    }

    $id = (int)($body['id'] ?? 0);
    $status = $body['status'] ?? '';
    if (!$id || !$status) respond(['error'=>'Campos obrigatórios'],400);
    if (!in_array($status, ['pendente','em_andamento','concluida'])) respond(['error'=>'Status inválido'],400);
    try {
        $stmt = $pdo->prepare("SELECT id,status FROM solicitacoes WHERE id=?");
        $stmt->execute([$id]); $row = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$row) respond(['error'=>'Solicitação não encontrada'],404);
        $u = $pdo->prepare("UPDATE solicitacoes SET status=? WHERE id=?");
        $u->execute([$status,$id]);
        respond(['success'=>'Status atualizado']);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

respond(['error'=>'Rota inválida'],404);
