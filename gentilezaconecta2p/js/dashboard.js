const authApi = 'php/api_auth.php';
const apiItems = 'php/api_items.php';
const apiRequests = 'php/api_requests.php';
const apiUsers = 'php/api_users.php';

function showMessage(text, isError = false) {
  const message = document.getElementById('message');
  message.textContent = text;
  message.className = 'message' + (isError ? ' error' : ' success');
}

function showPasswordMessage(text, isError = false) {
  const message = document.getElementById('passwordMessage');
  if (!message) return;
  message.textContent = text;
  message.className = 'message' + (isError ? ' error' : ' success');
}

function filterUsers() {
  const query = document.getElementById('userSearch').value.toLowerCase();
  const rows = document.querySelectorAll('#adminUsersTable tbody tr');
  rows.forEach(row => {
    const text = row.textContent.toLowerCase();
    row.style.display = text.includes(query) ? '' : 'none';
  });
}

async function loadProfile() {
  try {
    const response = await fetch(`${authApi}?action=check_session`);
    const data = await response.json();
    if (!response.ok || !data.logged_in) {
      window.location.href = 'login.html';
      return;
    }

    document.getElementById('userLogin').textContent = data.user.nome;
    document.getElementById('userEmail').textContent = data.user.email;
    document.getElementById('userType').textContent = data.user.tipo;

    const passwordSection = document.getElementById('passwordSection');
    if (data.user.tipo === 'cliente') {
      passwordSection?.classList.remove('d-none');
      document.getElementById('clientSection').classList.remove('d-none');
      loadClientRequests(data.user.id);
    } else {
      passwordSection?.classList.add('d-none');
    }

    if (data.user.tipo === 'admin' || data.user.tipo === 'master') {
      document.getElementById('adminSection').classList.remove('d-none');
      loadAdminUsers();
      loadAuthLogs();
    } else if (data.user.tipo === 'parceiro') {
      document.getElementById('partnerSection').classList.remove('d-none');
      loadPartnerItems();
      loadPartnerRequests();
    }
  } catch (error) {
    showMessage('Erro ao carregar perfil.', true);
    window.location.href = 'login.html';
  }
}

async function createProduct(event) {
  event.preventDefault();
  const nome = document.getElementById('productName').value.trim();
  const categoria = document.getElementById('productCategory').value.trim();
  const descricao = document.getElementById('productDescription').value.trim();

  if (!nome) {
    showMessage('Por favor, informe o nome do produto.', true);
    return;
  }

  try {
    const response = await fetch(`${apiItems}?action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ nome, categoria, descricao })
    });
    const data = await response.json();
    if (!response.ok) {
      showMessage(data.error || 'Não foi possível criar o produto.', true);
      return;
    }

    showMessage('Produto cadastrado com sucesso.');
    document.getElementById('createProductForm').reset();
    loadPartnerItems();
  } catch (error) {
    showMessage('Erro ao cadastrar produto.', true);
  }
}

async function loadPartnerItems() {
  try {
    const res = await fetch(apiItems);
    const data = await res.json();
    const tbody = document.querySelector('#partnerItemsTable tbody');
    tbody.innerHTML = '';
    data.itens.forEach(item => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${item.id}</td>
        <td>${item.nome}</td>
        <td>${item.categoria || '-'}</td>
        <td>${item.status}</td>
        <td>${new Date(item.criado_em).toLocaleString('pt-BR')}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Erro ao carregar produtos:', error);
  }
}

async function loadPartnerRequests() {
  try {
    const res = await fetch(apiRequests);
    const data = await res.json();
    const tbody = document.querySelector('#partnerRequestsTable tbody');
    tbody.innerHTML = '';
    data.solicitacoes.forEach(req => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${req.id}</td>
        <td>${req.usuario_nome}</td>
        <td>${req.item_nome || 'Produto indisponível'}</td>
        <td>${req.descricao}</td>
        <td>${req.status}</td>
        <td>
          <button class="btn btn-sm btn-outline-primary me-1" onclick="updateRequestStatus(${req.id}, 'em_andamento')">Em andamento</button>
          <button class="btn btn-sm btn-outline-success" onclick="updateRequestStatus(${req.id}, 'concluida')">Concluída</button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Erro ao carregar solicitações:', error);
  }
}

async function loadClientRequests(userId) {
  try {
    const res = await fetch(`${apiRequests}?usuario_id=${userId}`);
    const data = await res.json();
    const tbody = document.querySelector('#clientRequestsTable tbody');
    tbody.innerHTML = '';
    data.solicitacoes.forEach(req => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${req.id}</td>
        <td>${req.item_nome || 'Produto indisponível'}</td>
        <td>${req.descricao}</td>
        <td>${req.status}</td>
        <td>${new Date(req.criado_em).toLocaleString('pt-BR')}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Erro ao carregar suas solicitações:', error);
  }
}

async function loadAdminUsers() {
  try {
    const res = await fetch(`${apiUsers}?action=list`);
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || 'Não foi possível carregar usuários.', true);
      return;
    }
    const tbody = document.querySelector('#adminUsersTable tbody');
    tbody.innerHTML = '';
    data.usuarios.forEach(user => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${user.id}</td>
        <td>${user.nome}</td>
        <td>${user.email}</td>
        <td>${user.tipo}</td>
        <td>
          <button class="btn btn-sm btn-outline-danger" onclick="deleteUser(${user.id})"><i class="fas fa-trash-alt"></i></button>
        </td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Erro ao carregar usuários:', error);
  }
}

async function loadAuthLogs() {
  try {
    const res = await fetch(`${authApi}?action=auth_logs`);
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || 'Não foi possível carregar os logs.', true);
      return;
    }
    const tbody = document.querySelector('#authLogsTable tbody');
    tbody.innerHTML = '';
    data.logs.forEach(log => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${log.id}</td>
        <td>${log.usuario_nome || log.usuario_email || 'Desconhecido'}</td>
        <td>${log.challenge_type}</td>
        <td>${log.result}</td>
        <td>${log.detail || '-'}</td>
        <td>${new Date(log.created_at).toLocaleString('pt-BR')}</td>
      `;
      tbody.appendChild(tr);
    });
  } catch (error) {
    console.error('Erro ao carregar logs:', error);
  }
}

async function deleteUser(id) {
  if (!confirm('Deseja realmente excluir este usuário?')) return;
  try {
    const res = await fetch(`${apiUsers}?id=${id}`, { method: 'DELETE' });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || 'Não foi possível excluir o usuário.', true);
      return;
    }
    showMessage('Usuário excluído com sucesso.');
    loadAdminUsers();
  } catch (error) {
    showMessage('Erro ao excluir usuário.', true);
  }
}

function exportUsersPDF() {
  window.open(`${apiUsers}?action=export_pdf`, '_blank');
}

async function changePassword(event) {
  event.preventDefault();
  const oldPassword = document.getElementById('oldPassword').value.trim();
  const newPassword = document.getElementById('newPassword').value.trim();

  if (!oldPassword || !newPassword) {
    showPasswordMessage('Informe a senha atual e a nova senha.', true);
    return;
  }

  try {
    const res = await fetch(`${authApi}?action=change_password`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ old_password: oldPassword, new_password: newPassword })
    });
    const data = await res.json();
    if (!res.ok) {
      showPasswordMessage(data.error || 'Não foi possível alterar a senha.', true);
      return;
    }
    showPasswordMessage('Senha alterada com sucesso.');
    document.getElementById('changePasswordForm').reset();
  } catch (error) {
    showPasswordMessage('Erro ao alterar senha.', true);
  }
}

async function updateRequestStatus(id, status) {
  try {
    const res = await fetch(`${apiRequests}?action=update`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, status })
    });
    const data = await res.json();
    if (!res.ok) {
      showMessage(data.error || 'Não foi possível atualizar o status.', true);
      return;
    }
    showMessage('Status atualizado com sucesso.');
    loadPartnerRequests();
  } catch (error) {
    showMessage('Erro ao atualizar status.', true);
  }
}

async function logout() {
  try {
    await fetch(`${authApi}?action=logout`, { method: 'POST' });
  } catch (error) {
    // ignore
  }
  window.location.href = 'login.html';
}

const logoutBtn = document.getElementById('logoutBtn');
if (logoutBtn) logoutBtn.addEventListener('click', logout);
const createProductForm = document.getElementById('createProductForm');
if (createProductForm) createProductForm.addEventListener('submit', createProduct);
const changePasswordForm = document.getElementById('changePasswordForm');
if (changePasswordForm) changePasswordForm.addEventListener('submit', changePassword);
loadProfile();
