const apiUsers = 'php/api_users.php';

function showMessage(text, isError = false) {
  const message = document.getElementById('message');
  message.textContent = text;
  message.className = 'message' + (isError ? ' error' : ' success');
}

function formatCpf(value) {
  const digits = value.replace(/\D/g, '').slice(0, 11);
  return digits
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
}

function formatTelefone(value) {
  let digits = value.replace(/\D/g, '');
  if (digits.startsWith('55')) digits = digits.slice(2);
  digits = digits.slice(0, 11);
  let formatted = '+55';
  if (digits.length > 0) formatted += '(' + digits.substring(0, 2) + ')';
  if (digits.length > 2) formatted += digits.substring(2, 7) ? ' ' + digits.substring(2, 7) : '';
  if (digits.length > 7) formatted += '-' + digits.substring(7);
  return formatted;
}

function validateCpf(value) {
  const cpf = value.replace(/\D/g, '');
  if (cpf.length !== 11 || /^(\d)\1{10}$/.test(cpf)) return false;
  for (let t = 9; t < 11; t++) {
    let sum = 0;
    for (let i = 0; i < t; i++) {
      sum += parseInt(cpf.charAt(i)) * (t + 1 - i);
    }
    let check = (sum * 10) % 11;
    if (check === 10) check = 0;
    if (check !== parseInt(cpf.charAt(t))) return false;
  }
  return true;
}

function fetchCepData() {
  const cepInput = document.getElementById('cep');
  const cep = cepInput.value.replace(/\D/g, '');
  if (cep.length !== 8) return;

  fetch(`https://viacep.com.br/ws/${cep}/json/`)
    .then((response) => response.json())
    .then((data) => {
      if (data.erro) {
        showMessage('CEP não encontrado. Verifique e tente novamente.', true);
        return;
      }
      document.getElementById('logradouro').value = data.logradouro || '';
      document.getElementById('bairro').value = data.bairro || '';
      document.getElementById('cidade').value = data.localidade || '';
      document.getElementById('uf').value = data.uf || '';
      showMessage('Endereço preenchido automaticamente.', false);
    })
    .catch(() => {
      showMessage('Não foi possível consultar o CEP. Tente novamente.', true);
    });
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('cpf').addEventListener('input', (event) => {
    event.target.value = formatCpf(event.target.value);
  });

  document.getElementById('telefone').addEventListener('input', (event) => {
    event.target.value = formatTelefone(event.target.value);
  });

  document.getElementById('cep').addEventListener('blur', fetchCepData);

  document.getElementById('registerForm').addEventListener('submit', async (event) => {
    event.preventDefault();

    const nome = document.getElementById('nome').value.trim();
    const cpf = document.getElementById('cpf').value.trim();
    const email = document.getElementById('email').value.trim();
    const senha = document.getElementById('password').value;
    const telefone = document.getElementById('telefone').value.trim();
    const cep = document.getElementById('cep').value.replace(/\D/g, '');
    const logradouro = document.getElementById('logradouro').value.trim();
    const bairro = document.getElementById('bairro').value.trim();
    const cidade = document.getElementById('cidade').value.trim();
    const uf = document.getElementById('uf').value.trim().toUpperCase();
    const numero = document.getElementById('numero').value.trim();
    const complemento = document.getElementById('complemento').value.trim();
    const nome_mae = document.getElementById('nome_mae').value.trim();
    const data_nascimento = document.getElementById('data_nascimento').value;

    if (!nome || !cpf || !email || !senha || !telefone || !cep || !logradouro || !bairro || !cidade || !uf || !numero) {
      showMessage('Preencha todos os campos obrigatórios.', true);
      return;
    }

    if (nome.length < 15 || nome.length > 80) {
      showMessage('O nome deve ter entre 15 e 80 caracteres.', true);
      return;
    }

    if (!validateCpf(cpf)) {
      showMessage('CPF inválido. Verifique o número informado.', true);
      return;
    }

    if (senha.length < 8) {
      showMessage('A senha deve ter no mínimo 8 caracteres.', true);
      return;
    }

    if (!/^\+55\(?\d{2}\)?\s?\d{4,5}-\d{4}$/.test(telefone)) {
      showMessage('Telefone inválido. Use o formato +55(XX)XXXXX-XXXX.', true);
      return;
    }

    try {
      const response = await fetch(`${apiUsers}?action=create`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          nome,
          cpf,
          email,
          senha,
          telefone,
          cep,
          logradouro,
          bairro,
          cidade,
          uf,
          numero,
          complemento,
          nome_mae,
          data_nascimento
        })
      });

      const data = await response.json();
      if (!response.ok) {
        showMessage(data.error || 'Erro ao cadastrar.', true);
        return;
      }

      showMessage('Cadastro realizado! Redirecionando para login...', false);
      setTimeout(() => { window.location.href = 'login.html'; }, 1400);
    } catch (error) {
      showMessage('Erro de conexão com o servidor.', true);
    }
  });
});
