<?php
require_once __DIR__ . "/configconecta.php";
header("Content-Type: application/json; charset=UTF-8");
$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;
function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

if ($method==='POST' && isset($_GET['action']) && $_GET['action']==='create') {
    $solicitacao_id = (int)($body['solicitacao_id'] ?? 0);
    $doador_id = (int)($body['doador_id'] ?? 0);
    $quantidade = (int)($body['quantidade'] ?? 1);
    
    if (!$solicitacao_id || !$doador_id || $quantidade <= 0) respond(['error'=>'Campos obrigatórios'],400);
    try {
        $stmt = $pdo->prepare("INSERT INTO doacoes (solicitacao_id,doador_id,quantidade) VALUES (?,?,?)");
        $stmt->execute([$solicitacao_id,$doador_id,$quantidade]);
        respond(['success'=>'Doação registrada','id'=>$pdo->lastInsertId()],201);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

if ($method==='GET') {
    $stmt = $pdo->query("SELECT d.id, d.solicitacao_id, d.doador_id, d.quantidade, d.criado_em, 
                         u.nome as doador_nome 
                         FROM doacoes d 
                         LEFT JOIN usuarios u ON d.doador_id = u.id 
                         ORDER BY d.criado_em DESC");
    respond(['success'=>true,'doacoes'=>$stmt->fetchAll(PDO::FETCH_ASSOC)]);
}

respond(['error'=>'Rota inválida'],404);
