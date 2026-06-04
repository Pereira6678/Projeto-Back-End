<?php
// api_auth.php - Sistema de Autenticação com 2FA por desafio pessoal
require_once __DIR__ . "/configconecta.php";
header("Content-Type: application/json; charset=UTF-8");
session_start();

$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;

function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

function cleanCep($cep) { return preg_replace('/\D/', '', $cep); }
function cleanPhone($phone) { return preg_replace('/\D/', '', $phone); }

function logAuthEvent($pdo, $user_id, $challenge_type, $result, $detail = null) {
    try {
        $stmt = $pdo->prepare("INSERT INTO auth_logs (user_id, challenge_type, result, detail) VALUES (?,?,?,?)");
        $stmt->execute([$user_id, $challenge_type, $result, $detail]);
    } catch (PDOException $e) {
        error_log('Falha ao registrar auth log: ' . $e->getMessage());
    }
}

function getChallenge($user) {
    $options = [];
    if (!empty($user['cep'])) $options['CEP'] = cleanCep($user['cep']);
    if (!empty($user['telefone'])) $options['Telefone'] = cleanPhone($user['telefone']);
    if (!empty($user['nome_mae'])) $options['Nome da mãe'] = $user['nome_mae'];
    if (!empty($user['data_nascimento'])) $options['Data de nascimento'] = $user['data_nascimento'];
    if (!$options) return null;
    $keys = array_keys($options);
    $choice = $keys[array_rand($keys)];
    $label = $choice === 'CEP' ? 'Qual o CEP cadastrado?' :
             ($choice === 'Telefone' ? 'Qual o telefone cadastrado?' :
             ($choice === 'Nome da mãe' ? 'Qual o nome da sua mãe?' : 'Qual a sua data de nascimento?'));
    return ['label' => $label, 'value' => $options[$choice], 'type' => $choice];
}

function isAdmin() {
    return isset($_SESSION['logged_in'], $_SESSION['user_tipo']) && $_SESSION['logged_in'] === true && in_array($_SESSION['user_tipo'], ['admin', 'master'], true);
}

function isAuthenticated() {
    return isset($_SESSION['logged_in']) && $_SESSION['logged_in'] === true;
}

// LOGIN - Etapa 1: validar credenciais e preparar desafio 2FA
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'login') {
    $email = trim($body['email'] ?? '');
    $senha = $body['senha'] ?? '';

    if (!$email || !$senha) respond(['error'=>'Email e senha obrigatórios'],400);

    try {
        $stmt = $pdo->prepare("SELECT id,nome,email,senha,tipo,cep,telefone,nome_mae,data_nascimento FROM usuarios WHERE email=?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if (!$user || !password_verify($senha, $user['senha'])) {
            if ($user) logAuthEvent($pdo, $user['id'], 'login', 'falha', 'senha ou email inválido');
            respond(['error'=>'Credenciais inválidas'],401);
        }

        $challenge = getChallenge($user);
        if (!$challenge) {
            respond(['error'=>'Dados de segurança insuficientes. Contate o administrador.'],500);
        }

        $_SESSION['2fa_user_id'] = $user['id'];
        $_SESSION['2fa_expected'] = $challenge['value'];
        $_SESSION['2fa_type'] = $challenge['type'];
        $_SESSION['2fa_attempts'] = 0;
        $_SESSION['2fa_expires'] = time() + 600;

        logAuthEvent($pdo, $user['id'], $challenge['type'], 'desafio enviado');

        respond([
            'success'=>'Desafio 2FA criado',
            'requires_2fa'=>true,
            'user_id'=>$user['id'],
            'challenge'=>$challenge['label']
        ]);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// VERIFY 2FA - Etapa 2: verificar resposta do desafio
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'verify_2fa') {
    $answer = trim($body['answer'] ?? '');
    $user_id = (int)($body['user_id'] ?? 0);

    if (!$answer) respond(['error'=>'Resposta obrigatória'],400);
    if (!isset($_SESSION['2fa_user_id'], $_SESSION['2fa_expected'], $_SESSION['2fa_type'])) {
        respond(['error'=>'Sessão expirada. Faça login novamente.'],401);
    }
    if ($_SESSION['2fa_user_id'] !== $user_id) {
        respond(['error'=>'Usuário inválido'],401);
    }
    if (time() > $_SESSION['2fa_expires']) {
        unset($_SESSION['2fa_user_id'], $_SESSION['2fa_expected'], $_SESSION['2fa_type'], $_SESSION['2fa_expires'], $_SESSION['2fa_attempts']);
        respond(['error'=>'Desafio expirado. Faça login novamente.'],401);
    }

    $normalizedAnswer = preg_replace('/\D/', '', $answer);
    $normalizedExpected = preg_replace('/\D/', '', $_SESSION['2fa_expected']);

    if ($normalizedAnswer !== $normalizedExpected) {
        $_SESSION['2fa_attempts'] = ($_SESSION['2fa_attempts'] ?? 0) + 1;
        $remaining = max(0, 3 - $_SESSION['2fa_attempts']);
        logAuthEvent($pdo, $user_id, $_SESSION['2fa_type'], 'falha', 'tentativa #' . $_SESSION['2fa_attempts']);
        if ($_SESSION['2fa_attempts'] >= 3) {
            unset($_SESSION['2fa_user_id'], $_SESSION['2fa_expected'], $_SESSION['2fa_type'], $_SESSION['2fa_expires'], $_SESSION['2fa_attempts']);
            respond(['error'=>'Máximo de tentativas atingido. Refazer o login.','blocked'=>true],401);
        }
        respond(['error'=>'Resposta incorreta. Restam ' . $remaining . ' tentativas.'],401);
    }

    try {
        $stmt = $pdo->prepare("SELECT id,nome,email,tipo FROM usuarios WHERE id=?");
        $stmt->execute([$user_id]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        $_SESSION['user_id'] = $user['id'];
        $_SESSION['user_nome'] = $user['nome'];
        $_SESSION['user_email'] = $user['email'];
        $_SESSION['user_tipo'] = $user['tipo'];
        $_SESSION['logged_in'] = true;

        logAuthEvent($pdo, $user_id, $_SESSION['2fa_type'], 'sucesso');

        unset($_SESSION['2fa_user_id'], $_SESSION['2fa_expected'], $_SESSION['2fa_type'], $_SESSION['2fa_expires'], $_SESSION['2fa_attempts']);

        respond(['success'=>'Login realizado com sucesso','user'=>$user]);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// CHANGE PASSWORD
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'change_password') {
    if (!isAuthenticated()) respond(['error'=>'Autenticação obrigatória'],401);
    if ($_SESSION['user_tipo'] !== 'cliente') respond(['error'=>'Somente usuários comuns podem alterar a senha'],403);
    $oldPassword = $body['old_password'] ?? '';
    $newPassword = $body['new_password'] ?? '';

    if (!$oldPassword || !$newPassword) respond(['error'=>'Senha atual e nova senha são obrigatórias'],400);
    if (strlen($newPassword) < 8) respond(['error'=>'A nova senha deve ter pelo menos 8 caracteres'],400);

    try {
        $stmt = $pdo->prepare("SELECT senha FROM usuarios WHERE id=?");
        $stmt->execute([$_SESSION['user_id']]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        if (!$user || !password_verify($oldPassword, $user['senha'])) {
            respond(['error'=>'Senha atual incorreta'],401);
        }

        $hash = password_hash($newPassword, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("UPDATE usuarios SET senha=? WHERE id=?");
        $stmt->execute([$hash, $_SESSION['user_id']]);
        respond(['success'=>'Senha alterada com sucesso']);
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// AUTH LOGS
if ($method === 'GET' && isset($_GET['action']) && $_GET['action'] === 'auth_logs') {
    if (!isAdmin()) respond(['error'=>'Acesso não autorizado'],401);
    $stmt = $pdo->query("SELECT l.id, l.user_id, u.nome AS usuario_nome, u.email AS usuario_email, l.challenge_type, l.result, l.detail, l.created_at FROM auth_logs l LEFT JOIN usuarios u ON u.id = l.user_id ORDER BY l.created_at DESC");
    $rows = $stmt->fetchAll(PDO::FETCH_ASSOC);
    respond(['success'=>true,'logs'=>$rows]);
}

// LOGOUT
if ($method === 'POST' && isset($_GET['action']) && $_GET['action'] === 'logout') {
    session_destroy();
    respond(['success'=>'Logout realizado com sucesso']);
}

// CHECK SESSION
if ($method === 'GET' && isset($_GET['action']) && $_GET['action'] === 'check_session') {
    if (isAuthenticated()) {
        respond(['logged_in'=>true,'user'=>[
            'id'=>$_SESSION['user_id'],
            'nome'=>$_SESSION['user_nome'],
            'email'=>$_SESSION['user_email'],
            'tipo'=>$_SESSION['user_tipo']
        ]]);
    }
    respond(['logged_in'=>false]);
}

respond(['error'=>'Rota inválida'],404);
