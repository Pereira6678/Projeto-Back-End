
        // Garante que o script roda apenas após o HTML carregar
        window.addEventListener('DOMContentLoaded', () => {
            const form = document.getElementById('auth-form');
            const formTitle = document.getElementById('form-title');
            const formSubtitle = document.getElementById('form-subtitle');
            const nameField = document.getElementById('name-field');
            const submitBtn = document.getElementById('submit-btn');
            const toggleBtn = document.getElementById('toggle-btn');
            const toggleText = document.getElementById('toggle-text');
            const messageBox = document.getElementById('message-box');

            let isLogin = true;

            // Função para alternar a "tela"
            toggleBtn.addEventListener('click', () => {
                isLogin = !isLogin;
                
                if (isLogin) {
                    formTitle.innerText = 'Bem-vindo';
                    formSubtitle.innerText = 'Faça login para continuar';
                    nameField.classList.add('hidden');
                    submitBtn.innerText = 'Entrar';
                    toggleText.innerText = 'Não tem uma conta?';
                    toggleBtn.innerText = 'Cadastre-se';
                    document.getElementById('name').required = false;
                } else {
                    formTitle.innerText = 'Criar Conta';
                    formSubtitle.innerText = 'Preencha os dados abaixo';
                    nameField.classList.remove('hidden');
                    submitBtn.innerText = 'Cadastrar';
                    toggleText.innerText = 'Já possui uma conta?';
                    toggleBtn.innerText = 'Fazer Login';
                    document.getElementById('name').required = true;
                }
                messageBox.classList.add('hidden');
            });

            form.addEventListener('submit', async (e) => {
                e.preventDefault();
                
                const userData = {
                    email: document.getElementById('email').value,
                    password: document.getElementById('password').value
                };

                if (!isLogin) {
                    userData.name = document.getElementById('name').value;
                }

                const endpoint = isLogin ? '/api/login' : '/api/register';

                submitBtn.innerText = 'Processando...';
                submitBtn.disabled = true;

                try {
                    const response = await fetch(endpoint, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify(userData)
                    });

                    const result = await response.json();

                    if (response.ok) {
                        showMessage(result.message, 'bg-green-100 text-green-700');
                        if (!isLogin) {
                            // Se cadastrou com sucesso, volta para o login após 2 segundos
                            setTimeout(() => toggleBtn.click(), 2000);
                        }
                    } else {
                        showMessage(result.message || 'Erro na operação.', 'bg-red-100 text-red-700');
                    }
                } catch (error) {
                    showMessage('Erro ao conectar com o servidor.', 'bg-red-100 text-red-700');
                } finally {
                    submitBtn.innerText = isLogin ? 'Entrar' : 'Cadastrar';
                    submitBtn.disabled = false;
                }
            });

            function showMessage(text, classes) {
                messageBox.innerText = text;
                messageBox.className = `mb-4 p-3 rounded-lg text-sm text-center ${classes}`;
                messageBox.classList.remove('hidden');
            }
        });
