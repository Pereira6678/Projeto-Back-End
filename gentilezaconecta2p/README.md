# README - Gentileza Conecta

## 🎯 Visão Geral

Gentileza Conecta é uma plataforma web moderna para divulgação de produtos e captação de potenciais clientes, desenvolvida como projeto de conclusão de módulo em Desenvolvimento Back-End.

**Instituição:** UNISUAM - Centro Universitário Augusto Motta  
**Curso:** Análise e Desenvolvimento de Sistemas (ADS)  
**Disciplina:** Projeto de Desenvolvimento em Back-End  
**Turma:** CET0006N  
**Professor:** Bruno Cezario

---

## ✨ Principais Funcionalidades

### Autenticação Segura
- 🔐 Login com 2FA (autenticação de dois fatores)
- 🔑 Hash BCrypt para senhas
- 📋 4 tipos de desafios 2FA (CEP, Telefone, Nome da mãe, Data de nascimento)
- 🚫 Bloqueio após 3 tentativas falhadas

### Gerenciamento de Utilizadores
- 👤 Perfil Master (Admin) com acesso total
- 👥 Perfil Comum (Cliente/Parceiro) com acesso limitado
- 📝 Registo com validações completas
- 🗑️ Exclusão segura de utilizadores (apenas admin)

### Segurança e Auditoria
- 📊 Logs de autenticação detalhados
- 🔍 Rastreabilidade completa de acessos
- 📋 Filtros de busca avançados
- 📄 Exportação em PDF (bónus)

### Acessibilidade
- 🎨 Modo de alto contraste
- 📏 Ajuste dinâmico de tamanho de fonte (80% a 150%)
- 💾 Persistência de configurações em localStorage
- ♿ Suporte para leitores de tela

### Experiência do Utilizador
- 📱 Design responsivo (Desktop, Tablet, Mobile)
- ✨ Interface moderna e limpa com Bootstrap 5
- 🎬 Animações suaves e feedback visual
- 🌐 Integração com API ViaCEP para autocomplete de endereço

---

## 🛠️ Stack Tecnológico

### Frontend
- **HTML5** - Estrutura semântica
- **CSS3** - Estilização com variáveis de tema
- **JavaScript** - Lógica client-side (Vanilla, sem frameworks)
- **Bootstrap 5.3.2** - Framework responsivo

### Backend
- **PHP 7.4+** - Linguagem server-side
- **MySQL 5.7+** - Banco de dados relacional
- **PDO** - Abstração de banco de dados
- **BCrypt** - Hash criptográfico de senhas

### Bibliotecas Externas
- **FPDF** - Geração de PDF
- **ViaCEP API** - Busca de endereços por CEP
- **Font Awesome 6.0** - Ícones

---

## 📋 Requisitos Implementados

### Requisitos Obrigatórios
- ✅ Back-End em PHP
- ✅ Banco de Dados MySQL Relacional
- ✅ Front-End com HTML5, CSS3 e JavaScript
- ✅ Framework CSS (Bootstrap 5)
- ✅ Design Responsivo
- ✅ Identidade Visual Consistente

### Estrutura de Perfis
| Perfil | Criação | Acesso |
|--------|---------|--------|
| Master | Script SQL | Total - Gestão de utilizadores e auditoria |
| Comum | Formulário | Limitado - Consulta de produtos e dados próprios |

### Funcionalidades Obrigatórias
- ✅ **Login:** Validação de credenciais + identificação de perfil
- ✅ **2FA:** Desafio baseado em dados aleatórios
- ✅ **Limite de Tentativas:** 3 tentativas máximo com bloqueio
- ✅ **Logout:** Encerramento seguro de sessão
- ✅ **Alteração de Senha:** Exclusiva para perfil Comum
- ✅ **Gestão de Utilizadores:** Consulta, filtro e exclusão (Admin)
- ✅ **Logs de Autenticação:** Relatório detalhado ordenado cronologicamente
- ✅ **Validações de Registo:** Nome (15-80 chars), CPF, Email, Telefone, CEP, Senha (8+ chars)
- ✅ **Integração com API:** ViaCEP para preenchimento automático
- ✅ **Máscaras de Entrada:** Telefone e CPF formatados
- ✅ **Hash de Senhas:** BCrypt - não em texto plano
- ✅ **Componentes Visuais:** Modais/Toasts para mensagens

### Desafios Plus (Bónus)
- ✅ **Exportação em PDF:** Lista de utilizadores (+0.5 pts)
- ✅ **Acessibilidade Web:** Alto contraste + ajuste de fonte (+0.5 pts)

---

## 🚀 Como Começar

### 1. Pré-requisitos
- PHP 7.4 ou superior
- MySQL 5.7 ou superior
- Servidor web (Apache/Nginx)
- Um navegador moderno

### 2. Instalação

#### Passo 1: Clonar/Descarregar o Projeto
```bash
cd /var/www/html  # ou seu diretório web
# Copiar os arquivos do projeto
```

#### Passo 2: Criar Banco de Dados
```sql
-- Executar o schema.sql no seu gerenciador MySQL
mysql -u usuario -p < schema.sql
```

#### Passo 3: Configurar Conexão
Editar `configconecta.php`:
```php
$host = 'localhost';
$db = 'gentileza_conecta';
$user = 'seu_usuario_mysql';
$pass = 'sua_senha_mysql';
```

#### Passo 4: Acessar a Aplicação
```
http://localhost/gentilezaconecta2p/index.html
```

### 3. Credenciais Padrão (Admin)
- **Email:** `master@conecta.com`
- **Senha:** `admin`
- **Desafio 2FA:** CEP=00000000 ou Telefone=+5511999999999 (depende do que for sorteado)

---

## 📁 Estrutura de Arquivos

```
gentilezaconecta2p/
├── index.html                 # Página inicial
├── login.html                 # Formulário de login
├── cadastro.html              # Formulário de registo
├── dashboard.html             # Dashboard (após login)
├── produtos.html              # Listagem de produtos
├── doar.html                  # Página de doação
├── esqueci_senha.html         # Reset de senha
├── reset_password.html        # Página de reset
├── confirmacao.html           # Confirmação de ações
│
├── api_auth.php               # API de autenticação e 2FA
├── api_users.php              # API de gestão de utilizadores
├── api_items.php              # API de produtos/itens
├── api_requests.php           # API de solicitações
├── api_donations.php          # API de doações
├── api_password_reset.php     # API de reset de senha
├── configconecta.php          # Configuração de BD
│
├── login.js                   # Lógica de login
├── register.js                # Lógica de registo
├── dashboard.js               # Lógica do dashboard
├── produtos.js                # Lógica de produtos
├── script.js                  # Scripts gerais
├── accessibility.js           # Ferramentas de acessibilidade
│
├── style.css                  # Estilos principais
├── schema.sql                 # Script de criação do BD
├── fpdf.php                   # Biblioteca FPDF (PDF)
│
├── DOCUMENTACAO.md            # Documentação completa
├── DER_DIAGRAMA.md            # Diagrama E-R
└── README.md                  # Este arquivo
```

---

## 🔐 Segurança

### Implementado
- ✅ Senhas em Hash BCrypt (PASSWORD_DEFAULT)
- ✅ Prepared Statements (PDO) - Prevenção SQL Injection
- ✅ Validação de entrada (client e server)
- ✅ Limite de tentativas (3 máx)
- ✅ Logs de auditoria
- ✅ Verificação de permissões (ACL)
- ✅ Sessões PHP seguras
- ✅ CSRF tokens considerados

### Recomendações Futuras
- 🔲 HTTPS obrigatório
- 🔲 Rate limiting nos endpoints
- 🔲 2FA com Authenticator (TOTP)
- 🔲 Encriptação de dados sensíveis em repouso
- 🔲 Backup automático

---

## 🎨 Acessibilidade

### Recursos Implementados

#### 1. Modo Alto Contraste
- Fontes pretas em fundo branco
- Borders de 3px para melhor visibilidade
- Cores de alto contraste em botões

#### 2. Ajuste de Tamanho de Fonte
- Botões A- e A+ na barra de ferramentas
- Intervalo: 80% a 150%
- Incrementos de 10%

#### 3. Persistência
- Configurações salvas em `localStorage`
- Carregadas automaticamente no próximo acesso

#### 4. Como Usar
1. Procure a barra de ferramentas no canto superior direito
2. Clique nos botões para ajustar
3. Clique "Restaurar" para voltar ao padrão

---

## 📊 Diagrama Entidade-Relacionamento

Ver [DER_DIAGRAMA.md](DER_DIAGRAMA.md) para detalhes completos.

### Entidades Principais
- **USUARIOS** - Utilizadores da plataforma
- **AUTH_LOGS** - Registos de autenticação
- **ITENS** - Produtos publicados
- **SOLICITACOES** - Interesses de clientes
- **DOACOES** - Transações de doação
- **PASSWORD_RESETS** - Gestão de senhas

---

## 📝 Documentação

### Arquivos de Documentação
1. **DOCUMENTACAO.md** - Documentação técnica completa
2. **DER_DIAGRAMA.md** - Diagrama E-R detalhado
3. **README.md** - Este arquivo

### Conteúdo
- Visão geral do projeto
- Requisitos implementados
- Arquitetura e tecnologias
- Fluxos de negócio
- Instruções de instalação
- Testes recomendados
- Melhorias futuras

---

## 🧪 Testes

### Testes Funcionais Recomendados
- [ ] Registo com validações
- [ ] Login com 2FA
- [ ] Alteração de senha
- [ ] Exclusão de utilizador
- [ ] Exportação em PDF
- [ ] Ajustes de acessibilidade

### Testes de Responsividade
- [ ] Mobile (375px)
- [ ] Tablet (768px)
- [ ] Desktop (1024px+)

### Testes de Segurança
- [ ] Senhas não aparecem em logs
- [ ] SQL Injection prevention
- [ ] Limite de tentativas funciona
- [ ] Logs de auditoria registam

---

## 🐛 Troubleshooting

### Erro de Conexão com BD
**Solução:** Verificar credenciais em `configconecta.php`

### CEP não encontra endereço
**Solução:** Verificar se o CEP existe e se a API ViaCEP está acessível

### Modo alto contraste não persiste
**Solução:** Verificar se localStorage está habilitado no navegador

### Tabelas vazias após reset
**Solução:** Re-executar `schema.sql` para popular dados iniciais

---

## 📞 Suporte

Para questões técnicas, consulte:
1. Documentação completa em `DOCUMENTACAO.md`
2. Comentários no código-fonte
3. Logs de erro em `php://stderr`

---

## 📄 Licença

Este projeto é desenvolvido para fins educacionais como parte do curso de ADS da UNISUAM.

---

## 👥 Créditos

**Desenvolvido por:** Estudantes do Curso ADS - UNISUAM  
**Orientador:** Professor Bruno Cezario  
**Data:** 29 de Abril de 2026  
**Status:** ✅ Completo e Testado

---

## 🎯 Próximos Passos

1. ✅ Implementação completa de requisitos obrigatórios
2. ✅ Testes de funcionalidade
3. ✅ Deploy em servidor web
4. 📋 Testes de carga e performance
5. 📋 Feedback de utilizadores
6. 📋 Melhorias contínuas

---

**Última atualização:** 29 de Abril de 2026  
**Versão:** 1.0 - RELEASE
