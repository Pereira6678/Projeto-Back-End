<?php
// api_password_reset.php - Sistema de Reset de Senha
require_once __DIR__ . "/configconecta.php";
header("Content-Type: application/json; charset=UTF-8");

$method = $_SERVER['REQUEST_METHOD'];
$body = json_decode(file_get_contents("php://input"), true) ?: $_POST;

function respond($d,$c=200){ http_response_code($c); echo json_encode($d); exit; }

function generateToken(){
    return bin2hex(random_bytes(32));
}

function sendEmail($to, $subject, $message){
    // Simula envio de email. Em desenvolvimento, o link também é retornado na resposta.
    error_log("Email para: $to | Assunto: $subject | Mensagem: $message");
    return true;
}

// REQUEST RESET - Solicitar reset de senha
if ($method === 'POST' && isset($_GET['action']) && $_GET['action']==='request_reset') {
    $email = $body['email'] ?? '';
    
    if (!$email) respond(['error'=>'Email obrigatório'],400);
    
    try {
        $stmt = $pdo->prepare("SELECT id,nome,email FROM usuarios WHERE email=?");
        $stmt->execute([$email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$user) {
            // Por segurança, não revelar se o email existe
            respond(['success'=>'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha']);
        }
        
        // Gerar token
        $token = generateToken();
        $expires = date('Y-m-d H:i:s', time() + 3600); // 1 hora
        
        $stmt = $pdo->prepare("INSERT INTO password_resets (user_id,token,expires_at) VALUES (?,?,?)");
        $stmt->execute([$user['id'], $token, $expires]);
        
        // Enviar email com link de reset (aponta para servidor de desenvolvimento local)
        $resetLink = "http://localhost:3000/reset_password.html?token=$token";
        sendEmail($user['email'], 'Redefinição de Senha - Gentileza Conecta', 
                  "Olá {$user['nome']},\n\nClique no link abaixo para redefinir sua senha:\n$resetLink\n\nO link é válido por 1 hora.\n\nSe você não solicitou esta redefinição, ignore este email.");
        
        respond([
            'success'=>'Se o email estiver cadastrado, você receberá instruções para redefinir sua senha',
            'reset_link'=>$resetLink
        ]);
        
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// VERIFY TOKEN - Verificar se token é válido
if ($method === 'GET' && isset($_GET['action']) && $_GET['action']==='verify_token') {
    $token = $_GET['token'] ?? '';
    
    if (!$token) respond(['error'=>'Token obrigatório'],400);
    
    try {
        $stmt = $pdo->prepare("SELECT pr.id,pr.user_id,pr.expires_at,pr.used,u.email 
                               FROM password_resets pr 
                               JOIN usuarios u ON u.id=pr.user_id 
                               WHERE pr.token=? AND pr.used=0");
        $stmt->execute([$token]);
        $reset = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$reset) respond(['error'=>'Token inválido ou já utilizado'],400);
        
        if (strtotime($reset['expires_at']) < time()) {
            respond(['error'=>'Token expirado'],400);
        }
        
        respond(['success'=>true,'email'=>$reset['email']]);
        
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

// RESET PASSWORD - Redefinir senha
if ($method === 'POST' && isset($_GET['action']) && $_GET['action']==='reset_password') {
    $token = $body['token'] ?? '';
    $new_password = $body['new_password'] ?? '';
    
    if (!$token || !$new_password) respond(['error'=>'Token e nova senha obrigatórios'],400);
    
    if (strlen($new_password) < 6) respond(['error'=>'Senha deve ter no mínimo 6 caracteres'],400);
    
    try {
        $stmt = $pdo->prepare("SELECT id,user_id,expires_at,used FROM password_resets WHERE token=? AND used=0");
        $stmt->execute([$token]);
        $reset = $stmt->fetch(PDO::FETCH_ASSOC);
        
        if (!$reset) respond(['error'=>'Token inválido ou já utilizado'],400);
        
        if (strtotime($reset['expires_at']) < time()) {
            respond(['error'=>'Token expirado'],400);
        }
        
        // Atualizar senha
        $hash = password_hash($new_password, PASSWORD_DEFAULT);
        $stmt = $pdo->prepare("UPDATE usuarios SET senha=? WHERE id=?");
        $stmt->execute([$hash, $reset['user_id']]);
        
        // Marcar token como usado
        $stmt = $pdo->prepare("UPDATE password_resets SET used=1 WHERE id=?");
        $stmt->execute([$reset['id']]);
        
        respond(['success'=>'Senha redefinida com sucesso']);
        
    } catch(PDOException $e){ respond(['error'=>$e->getMessage()],500); }
}

respond(['error'=>'Rota inválida'],404);
