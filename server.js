const express = require('express');
const path = require('path');
const PDFDocument = require('pdfkit');

const PORT = process.env.PORT || 3000;
const app = express();
const PUBLIC_DIR = path.join(__dirname, 'gentilezaconecta2p');

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(PUBLIC_DIR));

const usuarios = [];
let isAutenticado = false;
let currentUserEmail = null;
let usuario2FAEmail = null;
let usuario2FAAttempts = 0;

function ensureAuthenticated(req, res, next) {
  if (!isAutenticado) {
    return res.redirect('/login');
  }
  next();
}

app.get('/', (req, res) => {
  return res.redirect('/login');
});

app.get('/login', (req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'login.html'));
});

app.post('/login', (req, res) => {
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');

  if (!email || !senha) {
    return res.status(400).send('<p>Email e senha são obrigatórios.</p><a href="/login">Voltar</a>');
  }

  const usuario = usuarios.find((u) => u.email.toLowerCase() === email && u.senha === senha);
  if (!usuario) {
    return res.status(401).send('<p>Usuário ou senha inválidos.</p><a href="/login">Voltar</a>');
  }

  // Redirecionar para 2FA em vez de autenticar diretamente
  usuario2FAEmail = usuario.email;
  usuario2FAAttempts = 0;
  return res.redirect('/2fa.html');
});

app.get('/cadastro', (req, res) => {
  return res.sendFile(path.join(PUBLIC_DIR, 'cadastro.html'));
});

app.post('/cadastro', (req, res) => {
  const nome = String(req.body.nome || '').trim();
  const email = String(req.body.email || '').trim().toLowerCase();
  const senha = String(req.body.senha || '');
  const nomeMae = String(req.body.nomeMae || '').trim();
  const cpf = String(req.body.cpf || '').trim();
  const telefone = String(req.body.telefone || '').trim();
  const dataNascimento = String(req.body.dataNascimento || '').trim();
  const cep = String(req.body.cep || '').trim();
  const numero = String(req.body.numero || '').trim();
  const complemento = String(req.body.complemento || '').trim();
  const logradouro = String(req.body.logradouro || '').trim();
  const bairro = String(req.body.bairro || '').trim();
  const cidade = String(req.body.cidade || '').trim();
  const uf = String(req.body.uf || '').trim();

  if (!nome || !email || !senha) {
    return res.status(400).send('<p>Nome, email e senha são obrigatórios.</p><a href="/cadastro">Voltar</a>');
  }

  const existing = usuarios.some((u) => u.email.toLowerCase() === email);
  if (existing) {
    return res.status(409).send('<p>Este email já está cadastrado.</p><a href="/cadastro">Voltar</a>');
  }

  usuarios.push({
    id: Date.now(),
    nome,
    email,
    senha,
    nomeMae,
    cpf,
    telefone,
    dataNascimento,
    cep,
    numero,
    complemento,
    logradouro,
    bairro,
    cidade,
    uf,
  });

  return res.redirect('/login');
});

// API para obter pergunta de segurança do 2FA
app.get('/api/get-security-question', (req, res) => {
  if (!usuario2FAEmail) {
    return res.status(401).json({ error: 'Sem sessão 2FA ativa' });
  }

  const usuario = usuarios.find((u) => u.email.toLowerCase() === usuario2FAEmail);
  if (!usuario) {
    return res.status(404).json({ error: 'Usuário não encontrado' });
  }

  const question = `Qual é o nome da mãe de ${usuario.nome}?`;
  return res.json({ question });
});

// API para verificar resposta do 2FA
app.post('/api/verify-2fa', (req, res) => {
  if (!usuario2FAEmail) {
    return res.status(401).json({ success: false, message: 'Nenhuma sessão 2FA ativa' });
  }

  const usuario = usuarios.find((u) => u.email.toLowerCase() === usuario2FAEmail);
  if (!usuario) {
    return res.status(404).json({ success: false, message: 'Usuário não encontrado' });
  }

  usuario2FAAttempts++;

  if (usuario2FAAttempts > 3) {
    usuario2FAEmail = null;
    usuario2FAAttempts = 0;
    return res.json({ 
      success: false, 
      message: 'Limite de tentativas excedido. Faça login novamente.' 
    });
  }

  const respostaCorreta = usuario.nomeMae.trim().toLowerCase();
  const respostaUsuario = req.body.answer.trim().toLowerCase();

  if (respostaUsuario === respostaCorreta) {
    isAutenticado = true;
    currentUserEmail = usuario.email;
    usuario2FAEmail = null;
    usuario2FAAttempts = 0;
    return res.json({ success: true, message: 'Autenticação bem-sucedida!' });
  } else {
    const tentativasRestantes = 3 - usuario2FAAttempts;
    return res.json({ 
      success: false, 
      message: `Resposta incorreta. Tentativas restantes: ${tentativasRestantes}` 
    });
  }
});

// API para exportar dados em PDF
app.get('/api/export-pdf', ensureAuthenticated, (req, res) => {
  const usuario = usuarios.find((u) => u.email.toLowerCase() === currentUserEmail);
  if (!usuario) {
    return res.status(404).send('Usuário não encontrado');
  }

  const doc = new PDFDocument({ margin: 50 });
  
  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', 'attachment; filename="perfil_usuario.pdf"');
  
  doc.pipe(res);

  // Título
  doc.fontSize(24).font('Helvetica-Bold').text('Gentileza Conecta', { align: 'center' });
  doc.fontSize(14).font('Helvetica').text('Dados do Perfil', { align: 'center' });
  doc.moveDown();

  // Linha divisória
  doc.strokeColor('#667eea').lineWidth(2).moveTo(50, doc.y).lineTo(550, doc.y).stroke();
  doc.moveDown();

  // Dados pessoais
  doc.fontSize(12).font('Helvetica-Bold').text('INFORMAÇÕES PESSOAIS', { underline: false });
  doc.fontSize(10).font('Helvetica');
  doc.text(`Nome: ${usuario.nome}`);
  doc.text(`E-mail: ${usuario.email}`);
  doc.text(`CPF: ${usuario.cpf || 'N/A'}`);
  doc.text(`Telefone: ${usuario.telefone || 'N/A'}`);
  doc.text(`Data de Nascimento: ${usuario.dataNascimento || 'N/A'}`);
  doc.text(`Nome da Mãe: ${usuario.nomeMae || 'N/A'}`);
  doc.moveDown();

  // Dados de endereço
  doc.fontSize(12).font('Helvetica-Bold').text('ENDEREÇO');
  doc.fontSize(10).font('Helvetica');
  doc.text(`CEP: ${usuario.cep || 'N/A'}`);
  doc.text(`Logradouro: ${usuario.logradouro || 'N/A'}`);
  doc.text(`Número: ${usuario.numero || 'N/A'}`);
  doc.text(`Complemento: ${usuario.complemento || 'N/A'}`);
  doc.text(`Bairro: ${usuario.bairro || 'N/A'}`);
  doc.text(`Cidade: ${usuario.cidade || 'N/A'}`);
  doc.text(`UF: ${usuario.uf || 'N/A'}`);
  doc.moveDown(2);

  // Rodapé
  doc.fontSize(9).fillColor('#999').text('Documento gerado automaticamente pela plataforma Gentileza Conecta', { align: 'center' });
  doc.text(`Data: ${new Date().toLocaleDateString('pt-BR')}`, { align: 'center' });

  doc.end();
});

app.get('/usuarios', ensureAuthenticated, (req, res) => {
  const rows = usuarios
    .map(
      (usuario, index) => `
        <tr>
          <td>${index + 1}</td>
          <td>${usuario.nome}</td>
          <td>${usuario.email}</td>
        </tr>`
    )
    .join('');

  const html = `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Usuários Cadastrados</title>
  <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.2/dist/css/bootstrap.min.css" rel="stylesheet" integrity="sha384-T3c6CoIi6uLrA9TneNEoa7RxnatzjcDSCmG1MXxSR1GAsXEV/Dwwykc2MPK8M2HN" crossorigin="anonymous">
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.0.0/css/all.min.css">
</head>
<body>
  <div class="container py-5">
    <div class="d-flex justify-content-between align-items-center mb-4">
      <div>
        <h1>Usuários Cadastrados</h1>
        <p class="text-muted mb-0">Acesso autorizado para <strong>${currentUserEmail}</strong>.</p>
      </div>
      <div>
        <a href="/api/export-pdf" class="btn btn-success me-2" target="_blank">
          <i class="fas fa-file-pdf"></i> Exportar PDF
        </a>
        <a href="/logout" class="btn btn-outline-danger">Sair</a>
      </div>
    </div>
    <div class="card shadow-sm">
      <div class="card-body">
        <div class="table-responsive">
          <table class="table table-bordered table-hover">
            <thead>
              <tr>
                <th>#</th>
                <th>Nome</th>
                <th>Email</th>
              </tr>
            </thead>
            <tbody>
              ${rows || '<tr><td colspan="3" class="text-center">Nenhum usuário cadastrado ainda.</td></tr>'}
            </tbody>
          </table>
        </div>
        <a href="/cadastro" class="btn btn-primary">Cadastrar novo usuário</a>
      </div>
    </div>
  </div>
</body>
</html>`;

  return res.send(html);
});

app.get('/logout', (req, res) => {
  isAutenticado = false;
  currentUserEmail = null;
  return res.redirect('/login');
});

app.use((req, res) => {
  res.status(404).send('<p>Página não encontrada.</p><a href="/login">Login</a>');
});

app.listen(PORT, () => {
  console.log(`Servidor Express iniciado em http://localhost:${PORT}`);
});
