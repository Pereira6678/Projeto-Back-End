<?php
// api_users.php
require_once __DIR__ . "/configconecta.php";
header("Content-Type: application/json; charset=UTF-8");
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;

function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

function cleanCpf($cpf){ return preg_replace('/\D/', '', $cpf); }
function cleanPhone($phone){ return preg_replace('/\D/', '', $phone); }
function validateCpf($cpf) {
    $cpf = cleanCpf($cpf);
    if (strlen($cpf) !== 11 || preg_match('/^(\d)\1{10}$/', $cpf)) return false;
    for ($t = 9; $t < 11; $t++) {
        $sum = 0;
        for ($c = 0; $c < $t; $c++) {
            $sum += intval($cpf[$c]) * (($t + 1) - $c);
        }
        $digit = ($sum * 10) % 11;
        if ($digit === 10) $digit = 0;
        if ($cpf[$t] != $digit) return false;
    }
    return true;
}

function validateTelefone($telefone) {
    return preg_match('/^\+55\(?\d{2}\)?[\s-]?\d{4,5}[\s-]?\d{4}$/', $telefone);
}

function validateCep($cep) {
    return preg_match('/^\d{8}$/', preg_replace('/\D/', '', $cep));
}

function validateDate($date) {
    $d = DateTime::createFromFormat('Y-m-d', $date);
    return $d && $d->format('Y-m-d') === $date;
}

function isAdmin() {
    return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true && $_SESSION['user_tipo'] === 'admin';
}

function isSelfOrAdmin($id) {
    return isAdmin() || (isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true && $_SESSION['user_id'] === $id);
}

// CREATE user
if ($method === 'POST' && isset($_GET['action']) && $_GET['action']==='create') {
    $nome = trim($body['nome'] ?? '');
    $cpf = cleanCpf($body['cpf'] ?? '');
    $email = trim($body['email'] ?? '');
    $telefone = trim($body['telefone'] ?? '');
    $senha = $body['senha'] ?? '';
    $tipo = trim($body['tipo'] ?? 'cliente');
    if (!isAdmin()) {
        $tipo = 'cliente';
    }
    $tipo = in_array($tipo, ['cliente', 'parceiro', 'admin', 'master'], true) ? $tipo : 'cliente';
    $cep = preg_replace('/\D/', '', $body['cep'] ?? '');
    $logradouro = trim($body['logradouro'] ?? '');
    $bairro = trim($body['bairro'] ?? '');
    $cidade = trim($body['cidade'] ?? '');
    $uf = strtoupper(trim($body['uf'] ?? ''));
    $numero = trim($body['numero'] ?? '');
    $complemento = trim($body['complemento'] ?? '');
    $nome_mae = trim($body['nome_mae'] ?? '');
    $data_nascimento = trim($body['data_nascimento'] ?? '');

    if (!$nome || !$cpf || !$email || !$telefone || !$senha || !$cep || !$logradouro || !$bairro || !$cidade || !$uf || !$numero) {
        respond(['error'=>'Todos os campos obrigatórios devem ser preenchidos.'],400);
    }

    if (strlen($nome) < 15 || strlen($nome) > 80) {
        respond(['error'=>'O nome deve ter entre 15 e 80 caracteres.'],400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(['error'=>'E-mail inválido.'],400);
    }

    if (!validateCpf($cpf)) {
        respond(['error'=>'CPF inválido.'],400);
    }

    if (!validateTelefone($telefone)) {
        respond(['error'=>'Telefone deve ser informado no formato +55XXXXXXXXXX.'],400);
    }

    if (strlen($senha) < 8) {
        respond(['error'=>'A senha deve ter pelo menos 8 caracteres.'],400);
    }

    if (!validateCep($cep)) {
        respond(['error'=>'CEP inválido.'],400);
    }

    if (!preg_match('/^[A-Z]{2}$/', $uf)) {
        respond(['error'=>'UF inválido.'],400);
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE email=? OR cpf=?");
        $stmt->execute([$email, $cpf]);
        if ($stmt->fetch()) {
            respond(['error'=>'E-mail ou CPF já cadastrado.'],409);
        }

        $hash = password_hash($senha, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("INSERT INTO usuarios (nome,cpf,email,telefone,tipo,senha,cep,logradouro,bairro,cidade,uf,numero,complemento,nome_mae,data_nascimento) VALUES (?,?,?,?,?,?,?,?,?,?,?,?,?,?,?)");
        $stmt->execute([$nome,$cpf,$email,$telefone,$tipo,$hash,$cep,$logradouro,$bairro,$cidade,$uf,$numero,$complemento ?: null,$nome_mae ?: null,$data_nascimento ?: null]);
        respond(['success'=>'Usuário criado','id'=>$pdo->lastInsertId()],201);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// LIST users
if ($method === 'GET' && isset($_GET['action']) && $_GET['action']==='list') {
    if (!isAdmin()) respond(['error'=>'Acesso não autorizado'],401);
    $stmt = $pdo->query("SELECT id,nome,email,cpf,telefone,tipo,criado_em FROM usuarios ORDER BY id DESC");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    respond(['success'=>true,'usuarios'=>$rows]);
}

// GET single
if ($method === 'GET' && isset($_GET['id'])) {
    $id = (int)$_GET['id'];
    if (!isSelfOrAdmin($id)) respond(['error'=>'Acesso não autorizado'],403);
    $stmt = $pdo->prepare("SELECT id,nome,email,cpf,telefone,tipo,cep,logradouro,bairro,cidade,uf,numero,complemento,nome_mae,data_nascimento,criado_em FROM usuarios WHERE id=?");
    $stmt->execute([$id]);
    $u = $stmt->fetch(PDO::FETCH_ASSOC);
    if (!$u) respond(['error'=>'Usuário não encontrado'],404);
    respond(['success'=>true,'usuario'=>$u]);
}

// UPDATE
if (($method === 'PUT' || $method === 'POST') && isset($_GET['action']) && $_GET['action']==='update') {
    $id = (int)($body['id'] ?? 0);
    if (!$id) respond(['error'=>'ID do usuário obrigatório'],400);
    if (!isSelfOrAdmin($id)) respond(['error'=>'Acesso não autorizado'],403);

    $nome = trim($body['nome'] ?? '');
    $cpf = cleanCpf($body['cpf'] ?? '');
    $email = trim($body['email'] ?? '');
    $telefone = trim($body['telefone'] ?? '');
    $tipo = trim($body['tipo'] ?? 'cliente');
    $senha = $body['senha'] ?? null;
    $cep = preg_replace('/\D/', '', $body['cep'] ?? '');
    $logradouro = trim($body['logradouro'] ?? '');
    $bairro = trim($body['bairro'] ?? '');
    $cidade = trim($body['cidade'] ?? '');
    $uf = strtoupper(trim($body['uf'] ?? ''));
    $numero = trim($body['numero'] ?? '');
    $complemento = trim($body['complemento'] ?? '');
    $nome_mae = trim($body['nome_mae'] ?? '');
    $data_nascimento = trim($body['data_nascimento'] ?? '');

    if (!$nome || !$cpf || !$email || !$telefone || !$cep || !$logradouro || !$bairro || !$cidade || !$uf || !$numero) {
        respond(['error'=>'Todos os campos obrigatórios devem ser preenchidos.'],400);
    }

    if (strlen($nome) < 15 || strlen($nome) > 80) {
        respond(['error'=>'O nome deve ter entre 15 e 80 caracteres.'],400);
    }

    if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
        respond(['error'=>'E-mail inválido.'],400);
    }

    if (!validateCpf($cpf)) {
        respond(['error'=>'CPF inválido.'],400);
    }

    if (!validateTelefone($telefone)) {
        respond(['error'=>'Telefone deve ser informado no formato +55XXXXXXXXXX.'],400);
    }

    if (!validateCep($cep)) {
        respond(['error'=>'CEP inválido.'],400);
    }

    if (!preg_match('/^[A-Z]{2}$/', $uf)) {
        respond(['error'=>'UF inválido.'],400);
    }

    try {
        $stmt = $pdo->prepare("SELECT id FROM usuarios WHERE (email=? OR cpf=?) AND id<>?");
        $stmt->execute([$email,$cpf,$id]);
        if ($stmt->fetch()) {
            respond(['error'=>'E-mail ou CPF já cadastrado para outro usuário.'],409);
        }

        if ($senha) {
            if (strlen($senha) < 8) respond(['error'=>'A senha deve ter pelo menos 8 caracteres.'],400);
            $hash = password_hash($senha, PASSWORD_DEFAULT);
            $stmt = $pdo->prepare("UPDATE usuarios SET nome=?,cpf=?,email=?,telefone=?,tipo=?,senha=?,cep=?,logradouro=?,bairro=?,cidade=?,uf=?,numero=?,complemento=?,nome_mae=?,data_nascimento=? WHERE id=?");
            $stmt->execute([$nome,$cpf,$email,$telefone,$tipo,$hash,$cep,$logradouro,$bairro,$cidade,$uf,$numero,$complemento ?: null,$nome_mae ?: null,$data_nascimento ?: null,$id]);
        } else {
            $stmt = $pdo->prepare("UPDATE usuarios SET nome=?,cpf=?,email=?,telefone=?,tipo=?,cep=?,logradouro=?,bairro=?,cidade=?,uf=?,numero=?,complemento=?,nome_mae=?,data_nascimento=? WHERE id=?");
            $stmt->execute([$nome,$cpf,$email,$telefone,$tipo,$cep,$logradouro,$bairro,$cidade,$uf,$numero,$complemento ?: null,$nome_mae ?: null,$data_nascimento ?: null,$id]);
        }

        respond(['success'=>'Atualizado']);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// DELETE
if ($method === 'DELETE' && isset($_GET['id'])) {
    if (!isAdmin()) respond(['error'=>'Acesso não autorizado'],401);
    $id = (int)$_GET['id'];
    if ($id === $_SESSION['user_id']) respond(['error'=>'O usuário administrador não pode excluir a si mesmo'],400);
    $stmt = $pdo->prepare("DELETE FROM usuarios WHERE id=?");
    $stmt->execute([$id]);
    respond(['success'=>'Deletado']);
}

// EXPORT PDF
if ($method === 'GET' && isset($_GET['action']) && $_GET['action']==='export_pdf') {
    if (!isAdmin()) respond(['error'=>'Acesso não autorizado'],401);

    require_once 'fpdf.php'; // Assumindo que FPDF está na mesma pasta

    $stmt = $pdo->query("SELECT id,nome,email,cpf,telefone,tipo,criado_em FROM usuarios ORDER BY id DESC");
    $users = $stmt->fetchAll(PDO::FETCH_ASSOC);

    $pdf = new FPDF();
    $pdf->AddPage();
    $pdf->SetFont('Arial','B',16);
    $pdf->Cell(0,10,'Lista de Usuarios - Gentileza Conecta',0,1,'C');
    $pdf->Ln(10);

    $pdf->SetFont('Arial','B',12);
    $pdf->Cell(10,10,'ID',1);
    $pdf->Cell(50,10,'Nome',1);
    $pdf->Cell(50,10,'Email',1);
    $pdf->Cell(30,10,'CPF',1);
    $pdf->Cell(30,10,'Telefone',1);
    $pdf->Cell(20,10,'Tipo',1);
    $pdf->Ln();

    $pdf->SetFont('Arial','',10);
    foreach ($users as $user) {
        $pdf->Cell(10,10,$user['id'],1);
        $pdf->Cell(50,10,substr($user['nome'],0,20),1);
        $pdf->Cell(50,10,substr($user['email'],0,25),1);
        $pdf->Cell(30,10,$user['cpf'],1);
        $pdf->Cell(30,10,$user['telefone'],1);
        $pdf->Cell(20,10,$user['tipo'],1);
        $pdf->Ln();
    }

    $pdf->Output('D', 'usuarios.pdf');
    exit;
}
