const authApi = 'php/api_auth.php';
const apiItems = 'php/api_items.php';
const apiRequests = 'php/api_requests.php';
let sessionUser = null;

function showMessage(text, isError = false) {
  const el = document.getElementById('message');
  el.textContent = text;
  el.className = 'alert ' + (isError ? 'alert-danger' : 'alert-success');
}

function formatDate(dateString) {
  try {
    return new Date(dateString).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric' });
  } catch {
    return '-';
  }
}

async function loadSession() {
  try {
    const res = await fetch(`${authApi}?action=check_session`);
    const data = await res.json();
    const sessionLinks = document.getElementById('sessionLinks');

    if (data.logged_in) {
      sessionUser = data.user;
      sessionLinks.innerHTML = `
        <p class="mb-1">Olá, <strong>${sessionUser.nome}</strong> (<span class="text-capitalize">${sessionUser.tipo}</span>)</p>
        <a href="dashboard.html" class="btn btn-light btn-sm me-2"><i class="fas fa-tachometer-alt"></i> Ir ao painel</a>
        <button class="btn btn-outline-light btn-sm" onclick="window.location.href='login.html'">Trocar usuário</button>
      `;
    } else {
      sessionLinks.innerHTML = `
        <a href="login.html" class="btn btn-light btn-sm me-2"><i class="fas fa-sign-in-alt"></i> Fazer login</a>
        <a href="cadastro.html" class="btn btn-outline-light btn-sm">Cadastrar</a>
      `;
    }
  } catch (error) {
    console.error('Erro ao verificar sessão:', error);
  }
}

async function loadProducts() {
  try {
    const res = await fetch(apiItems);
    const data = await res.json();
    const container = document.getElementById('productsContainer');
    container.innerHTML = '';

    if (!data.itens || data.itens.length === 0) {
      container.innerHTML = '<div class="col-12"><div class="alert alert-info">Nenhum produto cadastrado ainda.</div></div>';
      return;
    }

    data.itens.forEach(item => {
      const card = document.createElement('div');
      card.className = 'col-md-6 col-lg-4 mb-4';
      card.innerHTML = `
        <div class="card product-card bg-white">
          <div class="card-body d-flex flex-column">
            <div class="d-flex justify-content-between align-items-start mb-3">
              <h5 class="product-card-title mb-1">${item.nome}</h5>
              <span class="badge bg-secondary product-badge">${item.categoria || 'Sem categoria'}</span>
            </div>
            <p class="card-text text-muted flex-grow-1">${item.descricao || 'Descrição não informada.'}</p>
            <div class="product-card-footer mt-4 pt-3 border-top">
              <small>Parceiro: ${item.doador_nome || 'Indisponível'}</small>
              <small>Criado em ${formatDate(item.criado_em)}</small>
            </div>
            ${sessionUser && sessionUser.tipo === 'cliente' ? `
              <div class="mt-4">
                <button class="btn btn-primary w-100" onclick="toggleInterest(${item.id})">Tenho interesse</button>
                <div class="interest-form mt-3 d-none" id="interest-form-${item.id}">
                  <div class="mb-3">
                    <textarea id="interest-message-${item.id}" class="form-control" rows="3" placeholder="Digite sua mensagem para o parceiro"></textarea>
                  </div>
                  <button class="btn btn-success w-100 btn-sm" onclick="sendInterest(${item.id})">Enviar interesse</button>
                </div>
              </div>
            ` : `
              <div class="alert alert-secondary p-3 mt-4 mb-0">Faça login como cliente para enviar seu interesse.</div>
            `}
          </div>
        </div>
      `;
      container.appendChild(card);
    });
  } catch (error) {
    console.error('Erro ao carregar produtos:', error);
    document.getElementById('productsContainer').innerHTML = '<div class="col-12"><div class="alert alert-danger">Erro ao carregar produtos. Tente novamente mais tarde.</div></div>';
  }
}

function toggleInterest(itemId) {
  const form = document.getElementById(`interest-form-${itemId}`);
  if (!form) return;
  form.classList.toggle('d-none');
}

async function sendInterest(itemId) {
  if (!sessionUser) {
    showMessage('Você precisa estar logado para enviar interesse.', true);
    return;
  }
  if (sessionUser.tipo !== 'cliente') {
    showMessage('Somente clientes podem enviar pedidos de interesse.', true);
    return;
  }
  const messageEl = document.getElementById(`interest-message-${itemId}`);
  const descricao = messageEl?.value.trim() || '';
  if (!descricao) {
    showMessage('Digite uma mensagem para manifestar interesse.', true);
    return;
  }

  try {
    const response = await fetch(`${apiRequests}?action=create`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ item_id: itemId, titulo: `Interesse no produto #${itemId}`, descricao })
    });
    const data = await response.json();
    if (!response.ok) {
      showMessage(data.error || 'Não foi possível enviar seu interesse.', true);
      return;
    }
    showMessage('Interesse enviado com sucesso. O parceiro irá analisar.', false);
    messageEl.value = '';
    toggleInterest(itemId);
  } catch (error) {
    console.error('Erro ao enviar interesse:', error);
    showMessage('Erro ao enviar interesse. Tente novamente.', true);
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  await loadSession();
  await loadProducts();
});