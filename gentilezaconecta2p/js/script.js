// script.js - shared for user/item/request operations
const API_USERS = 'php/api_users.php';
const API_ITEMS = 'php/api_items.php';
const API_REQUESTS = 'php/api_requests.php';

async function refreshUsersTable() {
  const res = await fetch(API_USERS);
  const j = await res.json();
  const tbody = document.querySelector('#tblUsers tbody');
  if(!tbody) return;
  tbody.innerHTML = '';
  j.usuarios.forEach(u=>{
    const tr=document.createElement('tr');
    tr.innerHTML = `<td>${u.id}</td><td>${u.nome}</td><td>${u.email}</td><td>${u.tipo}</td><td>
      <button onclick="editUser(${u.id})">Editar</button>
      <button onclick="delUser(${u.id})">Excluir</button>
      </td>`;
    tbody.appendChild(tr);
  });
}

async function createUser(e){
  e.preventDefault();
  const nome=document.getElementById('nome').value.trim();
  const email=document.getElementById('email').value.trim();
  const senha=document.getElementById('senha').value;
  const tipo=document.getElementById('tipo').value;
  
  if(!nome || !email || !senha){
    alert('❌ Por favor, preencha todos os campos');
    return;
  }
  
  if(senha.length < 8){
    alert('❌ A senha deve ter no mínimo 8 caracteres');
    return;
  }
  
  const res = await fetch(API_USERS+'?action=create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nome,email,senha,tipo})});
  const j = await res.json();
  alert(j.success || j.error);
  document.getElementById('formCreate')?.reset();
  refreshUsersTable();
}

async function editUser(id){
  const nome = prompt('Novo nome:');
  const email = prompt('Novo email:');
  const res = await fetch(API_USERS+'?action=update',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({id,nome,email})});
  const j = await res.json();
  alert(j.success || j.error);
  refreshUsersTable();
}

async function delUser(id){
  if(!confirm('Excluir?')) return;
  const res = await fetch(API_USERS+'?id='+id,{method:'DELETE'});
  const j = await res.json();
  alert(j.success || j.error);
  refreshUsersTable();
}

// Items / Requests
async function createItem(e){
  e.preventDefault();
  const doador_id = document.getElementById('i_doador').value;
  const nome = document.getElementById('i_nome').value;
  const categoria = document.getElementById('i_categoria').value;
  const descricao = document.getElementById('i_desc').value;
  const res = await fetch(API_ITEMS+'?action=create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({doador_id,nome,descricao,categoria})});
  const j = await res.json();
  alert(j.success || j.error);
  loadItens();
}

async function loadItens(){
  const res = await fetch(API_ITEMS);
  const j = await res.json();
  const tbody = document.querySelector('#tblItens tbody');
  if(!tbody) return;
  tbody.innerHTML = '';
  (j.itens||[]).forEach(it=>{
    const tr = document.createElement('tr');
    tr.innerHTML = `<td>${it.id}</td><td>${it.nome}</td><td>${it.categoria}</td><td>${it.status}</td>`;
    tbody.appendChild(tr);
  });
}

async function createRequest(e){
  e.preventDefault();
  const item_id = document.getElementById('s_item').value;
  const usuario_id = document.getElementById('s_user').value;
  const res = await fetch(API_REQUESTS+'?action=create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({item_id,usuario_id})});
  const j = await res.json();
  alert(j.success || j.error);
  loadRequests();
}

async function loadRequests(){
  const res = await fetch(API_REQUESTS);
  const j = await res.json();
  const container = document.getElementById('listRequests');
  if(!container) return;
  container.innerHTML = '';
  (j.solicitacoes||[]).forEach(s=>{
    const div = document.createElement('div');
    div.innerText = `#${s.id} - ${s.item_nome || s.item_id} — solicitante: ${s.usuario_nome || s.usuario_id} — ${s.status}`;
    container.appendChild(div);
  });
}

// Init on pages
document.addEventListener('DOMContentLoaded', ()=>{
  refreshUsersTable().catch(()=>{});
  loadItens().catch(()=>{});
  loadRequests().catch(()=>{});
});
