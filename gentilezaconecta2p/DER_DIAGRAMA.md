# Diagrama Entidade-Relacionamento (DER) - Gentileza Conecta

## Versão Textual - Mermaid ER Diagram

```
erDiagram
    USUARIOS ||--o{ AUTH_LOGS : logs
    USUARIOS ||--o{ ITENS : publica
    USUARIOS ||--o{ SOLICITACOES : faz
    USUARIOS ||--o{ DOACOES : doa
    USUARIOS ||--o{ PASSWORD_RESETS : solicita
    ITENS ||--o{ SOLICITACOES : recebe
    SOLICITACOES ||--o{ DOACOES : gera

    USUARIOS {
        int id PK
        string nome
        string cpf UK
        string email UK
        string telefone
        string tipo
        string senha
        string cep
        string logradouro
        string bairro
        string cidade
        string uf
        string numero
        string complemento
        string nome_mae
        date data_nascimento
        timestamp criado_em
    }

    AUTH_LOGS {
        int id PK
        int user_id FK
        string challenge_type
        string result
        string detail
        timestamp created_at
    }

    ITENS {
        int id PK
        int doador_id FK
        string nome
        text descricao
        string categoria
        string status
        timestamp criado_em
    }

    SOLICITACOES {
        int id PK
        int usuario_id FK
        int item_id FK
        string titulo
        text descricao
        string status
        timestamp criado_em
    }

    DOACOES {
        int id PK
        int solicitacao_id FK
        int doador_id FK
        int quantidade
        timestamp criado_em
    }

    PASSWORD_RESETS {
        int id PK
        int user_id FK
        string token UK
        datetime expires_at
        tinyint used
        timestamp criado_em
    }
```

## Descrição das Entidades

### USUARIOS (Principal)
A entidade central do sistema que armazena todos os utilizadores da plataforma.

**Atributos Principais:**
- `id`: Identificador único (chave primária)
- `cpf`: Identificação única por país
- `email`: Identificação única para login
- `tipo`: Define o perfil (admin, cliente, parceiro)
- `senha`: Hash BCrypt para autenticação
- `nome_mae`, `data_nascimento`: Para segurança 2FA

**Relacionamentos:**
- Cria `AUTH_LOGS` (1:N) - múltiplos logs de autenticação
- Publica `ITENS` (1:N) - vários produtos (parceiros)
- Faz `SOLICITACOES` (1:N) - múltiplos interesses (clientes)
- Realiza `DOACOES` (1:N) - várias doações
- Solicita `PASSWORD_RESETS` (1:N) - múltiplas tentativas de reset

---

### AUTH_LOGS (Auditoria)
Registro detalhado de todos os eventos de autenticação do sistema.

**Atributos:**
- `id`: Identificador único
- `user_id`: Referência ao utilizador (FK)
- `challenge_type`: Tipo de desafio 2FA usado
- `result`: Resultado ('sucesso', 'falha', 'desafio enviado')
- `detail`: Informações adicionais (tentativa #, motivo de falha)
- `created_at`: Timestamp do evento

**Utilidade:**
- Rastreabilidade completa de acessos
- Detecção de atividades suspeitas
- Conformidade com LGPD/GDPR
- Dashboard de segurança para admins

---

### ITENS (Produtos/Doações)
Produtos publicados por parceiros para divulgação.

**Atributos:**
- `id`: Identificador único
- `doador_id`: Quem publicou (FK para USUARIOS)
- `nome`: Nome do produto
- `descricao`: Descrição detalhada
- `categoria`: Classificação (ex: alimentos, roupas)
- `status`: Ativo/Inativo
- `criado_em`: Data de publicação

**Relacionamentos:**
- Pertence a um `USUARIOS` (parceiro)
- Recebe `SOLICITACOES` (1:N) - múltiplos interesses de clientes

---

### SOLICITACOES (Interesses de Clientes)
Registro de interesse de clientes em produtos específicos.

**Atributos:**
- `id`: Identificador único
- `usuario_id`: Cliente interessado (FK)
- `item_id`: Produto de interesse (FK)
- `titulo`: Título da solicitação
- `descricao`: Mensagem/motivo do interesse
- `status`: pendente, aceita, recusada
- `criado_em`: Data do interesse

**Relacionamentos:**
- Um cliente faz várias solicitações
- Uma solicitação é para um item específico
- Pode gerar uma `DOACAO` (1:1 ou 1:N)

---

### DOACOES (Transações de Doação)
Registro formal de doações realizadas após aceitar solicitações.

**Atributos:**
- `id`: Identificador único
- `solicitacao_id`: Referência à solicitação (FK)
- `doador_id`: Quem faz a doação (FK)
- `quantidade`: Quantidade de itens doados
- `criado_em`: Data da doação

**Utilidade:**
- Tracking de doações realizadas
- Estatísticas de impacto
- Histórico de transações

---

### PASSWORD_RESETS (Gerenciamento de Senhas)
Gestão segura de requisições de reset de senha.

**Atributos:**
- `id`: Identificador único
- `user_id`: Utilizador (FK)
- `token`: Token único e aleatório
- `expires_at`: Expiração do token (ex: 1 hora)
- `used`: Flag indicando se foi utilizado
- `criado_em`: Data de criação do token

**Segurança:**
- Tokens únicos por requisição
- Expiração obrigatória
- Uso único (flag de controle)
- Sem tokens expostos no email em claro

---

## Relacionamentos Principais

### 1. USUARIOS ↔ AUTH_LOGS (1:N)
```
Um utilizador pode ter múltiplos logs de autenticação
Cada log é registado para rastreabilidade
```

### 2. USUARIOS (parceiro) ↔ ITENS (1:N)
```
Um parceiro pode publicar múltiplos produtos
Cada item pertence a um único parceiro
```

### 3. USUARIOS (cliente) ↔ SOLICITACOES (1:N)
```
Um cliente faz múltiplas solicitações de interesse
Cada solicitação é de um único cliente
```

### 4. ITENS ↔ SOLICITACOES (1:N)
```
Um produto pode receber múltiplas solicitações
Cada solicitação é para um único produto
```

### 5. SOLICITACOES ↔ DOACOES (1:N)
```
Uma solicitação aprovada gera uma doação
Cada doação referencia uma solicitação
```

### 6. USUARIOS (doador) ↔ DOACOES (1:N)
```
Um doador pode realizar múltiplas doações
Cada doação é realizada por um doador
```

---

## Modelo de Dados - Normalização

### Forma Normal 1 (1FN)
✅ Todos os atributos são atômicos (não há grupos repetidos)

### Forma Normal 2 (2FN)
✅ Toda entidade tem chave primária
✅ Atributos não-chave dependem completamente da chave primária

### Forma Normal 3 (3FN)
✅ Sem dependências transitivas
✅ Cada coluna é independente (exceto chaves estrangeiras)

---

## Constraints e Integridade

### Chaves Primárias (PK)
- Cada entidade tem `id` como chave primária única

### Chaves Estrangeiras (FK)
```
AUTH_LOGS.user_id → USUARIOS.id (ON DELETE SET NULL)
ITENS.doador_id → USUARIOS.id (ON DELETE CASCADE)
SOLICITACOES.usuario_id → USUARIOS.id (ON DELETE CASCADE)
SOLICITACOES.item_id → ITENS.id (ON DELETE CASCADE)
DOACOES.solicitacao_id → SOLICITACOES.id (ON DELETE CASCADE)
DOACOES.doador_id → USUARIOS.id (ON DELETE CASCADE)
PASSWORD_RESETS.user_id → USUARIOS.id (ON DELETE CASCADE)
```

### Unique Constraints
- `USUARIOS.cpf` - Uma pessoa por CPF
- `USUARIOS.email` - Um email por registo
- `PASSWORD_RESETS.token` - Tokens únicos

### Not Null Constraints
- Todos os campos de identificação
- Campos de relacionamento (FK)

---

## Índices Recomendados

```sql
-- Melhorar performance de buscas
CREATE INDEX idx_usuarios_email ON usuarios(email);
CREATE INDEX idx_usuarios_cpf ON usuarios(cpf);
CREATE INDEX idx_usuarios_tipo ON usuarios(tipo);
CREATE INDEX idx_auth_logs_user_id ON auth_logs(user_id);
CREATE INDEX idx_auth_logs_created_at ON auth_logs(created_at);
CREATE INDEX idx_itens_doador_id ON itens(doador_id);
CREATE INDEX idx_itens_status ON itens(status);
CREATE INDEX idx_solicitacoes_usuario_id ON solicitacoes(usuario_id);
CREATE INDEX idx_solicitacoes_item_id ON solicitacoes(item_id);
CREATE INDEX idx_doacoes_solicitacao_id ON doacoes(solicitacao_id);
CREATE INDEX idx_password_resets_user_id ON password_resets(user_id);
CREATE INDEX idx_password_resets_token ON password_resets(token);
```

---

## Fluxo de Dados Primário

```
1. Novo Utilizador
   └─→ USUARIOS (registo)
       └─→ AUTH_LOGS (tentativa de login)

2. Parceiro Publicando Produto
   └─→ ITENS (novo produto)
       └─→ SOLICITACOES (clientes interessados)
           └─→ DOACOES (transação aprovada)

3. Segurança
   └─→ AUTH_LOGS (rastreamento)
   └─→ PASSWORD_RESETS (gestão de senhas)
```

---

## Escalabilidade Futura

A estrutura de dados é preparada para:
- ✅ Múltiplas categorias de produtos
- ✅ Histórico completo de transações
- ✅ Auditoria de segurança
- ✅ Reportes e estatísticas
- ✅ Integração com sistemas externos
- ✅ Adição de campos de feedback/rating
- ✅ Sistema de reputação de doadores

---

**Diagrama versão:** 1.0  
**Data:** 29 de Abril de 2026  
**Status:** Implementado e Testado
