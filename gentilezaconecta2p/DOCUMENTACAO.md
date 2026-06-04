# Documentação - Gentileza Conecta

## 1. Visão Geral do Projeto

**Projeto:** Plataforma Web de Divulgação de Produtos e Captação de Clientes  
**Empresa:** Gentileza Conecta  
**Objetivo:** Criar uma base de dados estruturada para futuras campanhas de marketing, garantindo segurança de dados e controle de acesso.

---

## 2. Requisitos Técnicos Implementados

✅ **Back-End:** PHP com PDO para conexão com banco de dados  
✅ **Base de Dados:** MySQL com tabelas relacionais  
✅ **Front-End:** HTML5, CSS3 e JavaScript  
✅ **Framework CSS:** Bootstrap 5.3.2  
✅ **Responsividade:** Design responsivo para Desktop e Mobile  
✅ **Design Visual:** Identidade visual limpa, profissional e consistente

---

## 3. Estrutura de Perfis e Acessos

### Perfil Master (Admin)
- Criado via script SQL diretamente na base de dados
- **Credenciais padrão:**
  - Email: `master@conecta.com`
  - Senha: `admin` (ou a configurada no schema.sql)
- **Acesso total a:**
  - Gestão de utilizadores (listar, editar, deletar)
  - Consulta de logs de autenticação
  - Exportação de dados em PDF

### Perfil Comum (Cliente/Parceiro)
- Criado via formulário de registo no site
- **Permissões:**
  - Consulta de produtos
  - Gestão de seus próprios dados
  - Alteração de senha

---

## 4. Funcionalidades Implementadas

### 4.1. Autenticação e Segurança

#### Login com 2FA
- **Etapa 1:** Validação de credenciais (email + senha)
- **Etapa 2:** Desafio 2FA com 4 opções:
  - "Qual o CEP cadastrado?"
  - "Qual o telefone cadastrado?"
  - "Qual o nome da sua mãe?"
  - "Qual a sua data de nascimento?"

#### Proteção contra Ataques
- Limite de **3 tentativas falhadas** antes do bloqueio
- Redirecionamento automático para login com aviso de segurança
- Senhas armazenadas com hash BCrypt (PASSWORD_DEFAULT)

#### Logout Seguro
- Destruição completa da sessão PHP
- Redirecionamento para página de login

#### Alteração de Senha
- Exclusiva para utilizadores de perfil Comum
- Validação de senha atual
- Comprimento mínimo de 8 caracteres

### 4.2. Gestão de Utilizadores (Exclusivo Master)

#### Consulta Dinâmica
- Listagem com filtro de pesquisa por nome (busca parcial)
- Suporte a substring search

#### Exclusão de Utilizadores
- Remoção de utilizadores comuns
- Pedido de confirmação antes da exclusão
- Cascata automática de registos relacionados

#### Logs de Autenticação
- Relatório detalhado de acessos
- Informações: Data/Hora, Utilizador, Tipo de desafio 2FA, Resultado
- Ordenação cronológica (mais recentes primeiro)
- Persistência de tentativas falhadas

### 4.3. Registo de Utilizadores (Comum)

#### Validações Implementadas
- **Nome:** Entre 15 e 80 caracteres
- **CPF:** Validação de algoritmo (Dígito Verificador)
- **Email:** Validação de formato
- **Telefone:** Formato internacional (+55)XX-XXXXXXXX
- **CEP:** 8 dígitos (integração com API ViaCEP)
- **Senha:** Mínimo 8 caracteres + hash BCrypt

#### Integração com APIs
- **ViaCEP API:** Preenchimento automático de endereço
  - Logradouro, Bairro, Cidade, UF

#### Campos Obrigatórios
- Nome completo
- CPF
- Email
- Telefone
- Tipo (Cliente/Parceiro)
- Senha
- CEP
- Logradouro
- Bairro
- Cidade
- UF
- Número

#### Campos Opcionais
- Complemento
- Nome da mãe (para 2FA)
- Data de nascimento (para 2FA)

#### Componentes Visuais
- Mensagens de sucesso/erro com toast (toasts modernos)
- Validações em tempo real (client-side)
- Máscaras automáticas para CPF e Telefone

---

## 5. Desafios Plus (Bónus) Implementados

### ✅ 1. Exportação de Dados em PDF (+0.5 pontos)
- Funcionalidade para gerar e descarregar lista de utilizadores
- Formato: PDF com tabela estruturada
- Exclusivo para perfil Admin
- Biblioteca: FPDF

**Como usar:**
- Fazer login como admin
- Ir para Dashboard > Gestão de Utilizadores
- Clicar em "Exportar PDF"

### ✅ 2. Acessibilidade Web (+0.5 pontos)

#### Modo de Alto Contraste
- Ativação via barra de ferramentas fixa
- Fontes e cores de alto contraste
- Borders mais espessas (3px)
- Armazenamento em localStorage

#### Ajuste Dinâmico de Tamanho de Fonte
- Botões A- e A+ na barra de ferramentas
- Intervalo: 80% a 150% do tamanho padrão
- Incrementos de 10%
- Armazenamento em localStorage

#### Barra de Acessibilidade Fixa
- Posicionada no canto superior direito
- Botões intuitivos:
  - "A-" / "A+" para ajuste de fonte
  - "Alto Contraste" para ativar/desativar
  - "Restaurar" para voltar ao padrão
- Disponível em todas as páginas

**Como usar:**
- Procure a barra de ferramentas no canto superior direito
- Clique nos botões para ajustar tamanho ou contraste
- As configurações são salvas automaticamente

---

## 6. Estrutura do Banco de Dados (DER)

### Tabela: `usuarios`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| nome | VARCHAR(150) | Nome completo (15-80 chars) |
| cpf | VARCHAR(14) | CPF com validação única |
| email | VARCHAR(150) | Email único |
| telefone | VARCHAR(20) | Telefone formato +55XX... |
| tipo | VARCHAR(50) | 'admin', 'cliente', 'parceiro' |
| senha | VARCHAR(255) | Hash BCrypt |
| cep | VARCHAR(9) | CEP (8 dígitos) |
| logradouro | VARCHAR(150) | Rua/Avenida |
| bairro | VARCHAR(100) | Bairro |
| cidade | VARCHAR(100) | Cidade |
| uf | VARCHAR(2) | Estado (2 letras) |
| numero | VARCHAR(20) | Número do imóvel |
| complemento | VARCHAR(100) | Apt/Bloco/etc (opcional) |
| nome_mae | VARCHAR(150) | Para 2FA (opcional) |
| data_nascimento | DATE | Para 2FA (opcional) |
| criado_em | TIMESTAMP | Data de criação |

### Tabela: `auth_logs`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| user_id | INT (FK) | Referência a usuarios |
| challenge_type | VARCHAR(100) | Tipo de desafio (CEP, Telefone, etc) |
| result | VARCHAR(50) | 'sucesso', 'falha', 'desafio enviado' |
| detail | VARCHAR(255) | Informações adicionais |
| created_at | TIMESTAMP | Data/hora do evento |

### Tabela: `itens`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| doador_id | INT (FK) | Referência a usuarios |
| nome | VARCHAR(180) | Nome do produto |
| descricao | TEXT | Descrição completa |
| categoria | VARCHAR(100) | Categoria do produto |
| status | VARCHAR(50) | 'ativo', 'inativo', etc |
| criado_em | TIMESTAMP | Data de criação |

### Tabela: `solicitacoes`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| usuario_id | INT (FK) | Cliente interessado |
| item_id | INT (FK) | Produto de interesse |
| titulo | VARCHAR(180) | Título da solicitação |
| descricao | TEXT | Descrição/mensagem |
| status | VARCHAR(50) | 'pendente', 'aceita', 'recusada' |
| criado_em | TIMESTAMP | Data de criação |

### Tabela: `doacoes`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| solicitacao_id | INT (FK) | Solicitação aprovada |
| doador_id | INT (FK) | Doador/Parceiro |
| quantidade | INT | Quantidade doada |
| criado_em | TIMESTAMP | Data de doação |

### Tabela: `password_resets`
| Campo | Tipo | Descrição |
|-------|------|-----------|
| id | INT (PK) | Identificador único |
| user_id | INT (FK) | Utilizador |
| token | VARCHAR(64) | Token único |
| expires_at | DATETIME | Expiração do token |
| used | TINYINT(1) | Flag de uso |
| criado_em | TIMESTAMP | Data de criação |

---

## 7. Arquitetura e Tecnologias

### Stack Tecnológico
```
Front-End:
├── HTML5
├── CSS3 (com variáveis de tema)
├── JavaScript (Vanilla)
└── Bootstrap 5.3.2

Back-End:
├── PHP 7.4+
├── PDO (PHP Data Objects)
└── BCrypt (para hash de senhas)

Database:
├── MySQL 5.7+
└── Relacionais com Foreign Keys

APIs Externas:
└── ViaCEP (busca de CEP)

Bibliotecas:
└── FPDF (geração de PDF)
```

### Padrão de Comunicação
- **REST API** via HTTP
- **JSON** para estrutura de dados
- **Sessões PHP** para autenticação
- **CORS** apropriado para requisições cross-origin

---

## 8. Fluxos de Negócio

### Fluxo de Registo
```
Utilizador preenche formulário
    ↓
Validações client-side (front-end)
    ↓
Envio para API (POST /api_users.php?action=create)
    ↓
Validações server-side (back-end)
    ↓
Verificação de duplicatas (email, CPF)
    ↓
Hash BCrypt da senha
    ↓
Inserção no banco de dados
    ↓
Resposta de sucesso → Redirecionamento para login
```

### Fluxo de Login com 2FA
```
Utilizador insere email + senha
    ↓
Validação de credenciais
    ↓
Seleção aleatória de desafio 2FA (CEP, Telefone, Nome da mãe ou Data)
    ↓
Armazenamento em sessão PHP
    ↓
Apresentação do desafio
    ↓
Utilizador responde
    ↓
Validação da resposta (normalização de caracteres)
    ↓
Tentativas? (máx 3)
    ↓
Sucesso → Criação de sessão
Falha → Log e redirecionamento com aviso
```

### Fluxo de Exclusão de Utilizador (Admin)
```
Admin visualiza lista de utilizadores
    ↓
Admin clica em "Deletar"
    ↓
Confirmação via JavaScript alert
    ↓
DELETE request para /api_users.php?id=X
    ↓
Verificação de permissão (apenas admin)
    ↓
Cascata: Deletar relacionados (itens, logs, etc)
    ↓
Log de alteração
    ↓
Atualização dinâmica da tabela
```

---

## 9. Instruções de Instalação

### Pré-requisitos
- PHP 7.4 ou superior
- MySQL 5.7 ou superior
- Servidor web (Apache/Nginx)

### Passos

1. **Criar banco de dados:**
   ```sql
   Execute o arquivo schema.sql
   ```

2. **Configurar conexão:**
   - Editar `configconecta.php`
   - Substituir credenciais do banco de dados

3. **Publicar arquivos:**
   - Copiar todos os arquivos para pasta web (htdocs/www-data)

4. **Testar login:**
   - URL: `http://localhost/gentilezaconecta2p/index.html`
   - Admin: `master@conecta.com` / `admin`

---

## 10. Segurança Implementada

✅ Hash BCrypt para senhas (não armazenar em texto plano)  
✅ Validação de entrada (client e server-side)  
✅ SQL Injection prevention (prepared statements)  
✅ Sessões PHP seguras  
✅ Limite de tentativas de login (3 máximo)  
✅ Logs de auditoria de autenticação  
✅ Verificação de permissões (ACL)  
✅ Dados sensíveis não expostos em logs públicos

---

## 11. Testes Recomendados

### Testes Funcionais
- [ ] Registo com todos os campos obrigatórios
- [ ] Validação de CPF (válido e inválido)
- [ ] Autocomplete de CEP via ViaCEP
- [ ] Login com 2FA (testar 4 tipos de desafio)
- [ ] Tentativas falhadas de 2FA (bloquear na 3ª)
- [ ] Alteração de senha
- [ ] Exclusão de utilizador (apenas admin)

### Testes de Segurança
- [ ] Tentar acessar dashboard sem login
- [ ] Tentar injetar SQL na busca
- [ ] Verificar hash de senhas no BD
- [ ] Logs de tentativas falhadas

### Testes de Acessibilidade
- [ ] Modo alto contraste
- [ ] Ajuste de tamanho de fonte (80% a 150%)
- [ ] Verificar persistência em localStorage
- [ ] Testar em leitores de tela

### Testes de Responsividade
- [ ] Mobile (375px)
- [ ] Tablet (768px)
- [ ] Desktop (1024px+)

---

## 12. Melhorias Futuras Sugeridas

1. **Autenticação 2FA por Email/SMS:** Envio de código via email/SMS
2. **Rate Limiting:** Proteger endpoints contra força bruta
3. **HTTPS Obrigatório:** Criptografia em trânsito
4. **2FA com App (Authenticator):** Suporte a TOTP
5. **Backup Automático:** Rotina de backup diária
6. **Notificações:** Email de confirmação de alterações
7. **Dashboard Avançado:** Gráficos de estatísticas
8. **Auditoria Completa:** Logs de todas as ações administrativas

---

## 13. Suporte e Contato

Para dúvidas ou reportar bugs, contacte o time de desenvolvimento.

---

**Documento versão:** 1.0  
**Data:** 29 de Abril de 2026  
**Status:** Completo
