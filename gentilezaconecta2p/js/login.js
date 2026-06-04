const authApi = 'php/api_auth.php';
let pendingUserId = null;
let challengeText = '';

function showMessage(text, isError = false) {
  const message = document.getElementById('message');
  message.textContent = text;
  message.className = 'message' + (isError ? ' error' : ' success');
}

function show2FA(required, challenge = '') {
  const twoFactorGroup = document.getElementById('twoFactorGroup');
  const challengeLabel = document.getElementById('challengeLabel');
  if (!twoFactorGroup || !challengeLabel) return;
  twoFactorGroup.classList.toggle('d-none', !required);
  if (required && challenge) {
    challengeText = challenge;
    challengeLabel.textContent = `🔒 ${challenge}`;
    document.getElementById('code').placeholder = 'Resposta da pergunta';
    document.getElementById('code').value = '';
  }
}

async function verify2FA(answer, userId) {
  try {
    const response = await fetch(`${authApi}?action=verify_2fa`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ answer, user_id: userId })
    });
    const data = await response.json();
    if (!response.ok) {
      showMessage(data.error || 'Resposta 2FA inválida.', true);
      if (data.blocked) {
        show2FA(false);
        pendingUserId = null;
      }
      return false;
    }
    return data;
  } catch (error) {
    showMessage('Erro de conexão com o servidor.', true);
    return false;
  }
}

document.getElementById('loginForm').addEventListener('submit', async (event) => {
  event.preventDefault();
  const email = document.getElementById('email').value.trim();
  const password = document.getElementById('password').value;
  const codeEl = document.getElementById('code');
  const answer = codeEl ? codeEl.value.trim() : '';

  if (!email || !password) {
    showMessage('Preencha email e senha.', true);
    return;
  }

  if (pendingUserId) {
    if (!answer) {
      showMessage('Informe a resposta da verificação 2FA.', true);
      return;
    }
    const result = await verify2FA(answer, pendingUserId);
    if (result && result.success) {
      showMessage('Login realizado com sucesso! Redirecionando...');
      setTimeout(() => window.location.href = 'dashboard.html', 1000);
    }
    return;
  }

  try {
    const response = await fetch(`${authApi}?action=login`, {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, senha: password })
    });

    const data = await response.json();
    if (!response.ok) {
      showMessage(data.error || 'Erro ao autenticar.', true);
      return;
    }

    if (data.requires_2fa) {
      pendingUserId = data.user_id;
      show2FA(true, data.challenge);
      showMessage('Responda a pergunta 2FA para concluir o login.', false);
      return;
    }

    showMessage('Login realizado com sucesso! Redirecionando...');
    setTimeout(() => window.location.href = 'dashboard.html', 1000);
  } catch (error) {
    showMessage('Erro de conexão com o servidor.', true);
  }
});
