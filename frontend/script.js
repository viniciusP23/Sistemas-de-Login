// Formulário de Login
const formLogin = document.getElementById("formLogin");
const email = document.getElementById("email");
const senha = document.getElementById("senha");
const mensagem = document.getElementById("mensagem");
const btnLogin = document.getElementById("btnLogin");

const dadosPerfil = document.getElementById("dadosPerfil");
const btnSair = document.getElementById("btnSair");
const secaoPerfil = document.getElementById("secaoPerfil");
const perfilNome = document.getElementById("perfilNome");
const perfilEmail = document.getElementById("perfilEmail");
const perfilIdade = document.getElementById("perfilIdade");
const perfilAvatar = document.getElementById("perfilAvatar");

// Formulário de Cadastro
const formCadastro = document.getElementById("formCadastro");
const nomeCadastro = document.getElementById("cadastro-nome");
const emailCadastro = document.getElementById("cadastro-email");
const senhaCadastro = document.getElementById("cadastro-senha");
const cadastroMensagem = document.getElementById("cadastro-mensagem");
const btnCadastro = document.getElementById("btnCadastro");

// Links para voltar do Cadastro/Login
const secaoLogin = document.getElementById("secaoLogin");
const secaoCadastro = document.getElementById("secaoCadastro");
const voltarLogin = document.getElementById("voltarLogin");
const voltarCadastro = document.getElementById("voltarCadastro");

// Formulário de alterações do usuário
const formEdicao = document.getElementById("formEdicao");
const edicaoNome = document.getElementById("edicaoNome");
const edicaoEmail = document.getElementById("edicaoEmail");
const edicaoIdade = document.getElementById("edicaoIdade");
const edicaoMensagem = document.getElementById("edicaoMensagem");

const btnEditar = document.getElementById("btnEditar");
const secaoEdicao = document.getElementById("secaoEdicao");
const btnSalvar = document.getElementById("btnSalvar");

const btnCancelar = document.getElementById("btnCancelar");
const btnDeletar = document.getElementById("btnDeletar");



let usuarioId = null;
let dadosOriginais = {};

secaoPerfil.style.display = "none";

voltarLogin.addEventListener("click", () => {
    cadastroMensagem.textContent = ""
    secaoLogin.style.display = "block";
    secaoCadastro.style.display = "none";
});

voltarCadastro.addEventListener("click", () => {
    cadastroMensagem.textContent = "";
    mensagem.textContent = "";
    secaoLogin.style.display = "none";
    secaoCadastro.style.display = "block";
});

// Botão de editar 
btnEditar.addEventListener("click", (event) => {
    event.preventDefault();

    edicaoMensagem.textContent = "";
    secaoPerfil.style.display = "none";
    secaoEdicao.style.display = "block";
});

// Botão cancelar aterações 
btnCancelar.addEventListener("click", () => {

    edicaoNome.value = dadosOriginais.nome;
    edicaoEmail.value = dadosOriginais.email;
    edicaoIdade.value = dadosOriginais.idade;
    secaoEdicao.style.display = "none";
    secaoPerfil.style.display = "block";
    edicaoMensagem.textContent = "";
});

function exibirDadosPerfil(dados) {
    perfilNome.textContent = dados.nome;
    perfilEmail.textContent = dados.email;
    perfilIdade.textContent = dados.idade ?? "Não informado";

    const iniciais = dados.nome
        .trim()
        .split(/\s+/)
        .slice(0, 2)
        .map(nome => nome[0])
        .join("")
        .toUpperCase();

    perfilAvatar.textContent = iniciais;
}

// Deletar conta do Usuário
btnDeletar.addEventListener("click", () => {
    let excluirConta = confirm("Tem certeza de que deseja excluir sua conta? Essa ação não poderá ser desfeita.");

    if (!excluirConta) {
        return;
    }

    if(btnDeletar.disabled) {
        return;
    }

    const textoOriginal = btnDeletar.textContent;

    btnDeletar.disabled = true;
    btnSalvar.disabled = true;
    
    btnDeletar.textContent = "Excluindo...";

    const token = localStorage.getItem("token");
    
    fetch(`http://localhost:3000/usuarios/${usuarioId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
        .then((resposta) => {
            return resposta.json().then((dados) => {
                return {
                    ok: resposta.ok,
                    dados: dados,
                    status: resposta.status
                }
            })

        })
        .then((resultado) => {

            if (!resultado.ok) {
                if (resultado.status === 401) {
                    limparSessao();
                    dadosPerfil.textContent = "";
                }

                throw new Error(resultado.status);
            }

            limparSessao();
        })
        .catch((error) => {
            console.log(error);

            if (error.message === "401") {
                mensagem.textContent = "Sua sessão expirou. Faça login novamente.";

            } else if (error.message === "403") {
                dadosPerfil.textContent = "Você não tem permissão para excluir esta conta.";
            } else if (error.message === "404") {
                dadosPerfil.textContent = "Usuário não encontrado. Talvez já tenha sido excluído.";
            } else {
                dadosPerfil.textContent = "Não foi possível excluir sua conta. Tente novamente.";
            }
        })
        .finally(() => {
            btnDeletar.textContent = textoOriginal;
            btnDeletar.disabled = false;
            btnSalvar.disabled = false;
        })
});

function carregarPerfil(dados) {
    usuarioId = dados.id;
    dadosOriginais = { nome: dados.nome, email: dados.email, idade: dados.idade };

    edicaoNome.value = dados.nome;
    edicaoEmail.value = dados.email;
    edicaoIdade.value = dados.idade;

    exibirDadosPerfil(dados);
    secaoPerfil.style.display = "block";

    secaoLogin.style.display = "none";
    secaoCadastro.style.display = "none";
}

function limparSessao() {
    localStorage.removeItem("token");
    secaoPerfil.style.display = "none";
    usuarioId = null;
    dadosOriginais = {};
    secaoEdicao.style.display = "none";
    secaoLogin.style.display = "block";
    dadosPerfil.textContent = "";
    mensagem.textContent = "";
    edicaoMensagem.textContent = "";
    formLogin.reset();
}

// Formulário Login
formLogin.addEventListener("submit", (event) => {
    event.preventDefault();

    if(btnLogin.disabled) {
        return;
    }

    const textoOriginal = btnLogin.textContent;

    btnLogin.disabled = true;
    btnLogin.textContent = "Entrando...";
    mensagem.textContent = "";

    const emailDigitado = email.value
    const senhaDigitada = senha.value
    
    fetch("http://localhost:3000/auth/login", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },

        body: JSON.stringify({ email: emailDigitado, senha: senhaDigitada })
    })
        .then((resposta) => {
            return resposta.json().then((dados) => {
                return {
                    ok: resposta.ok,
                    dados: dados,
                }
            });
        })
        .then((resultado) => {
            if (!resultado.ok) {
                console.log("Erro no login!");
                mensagem.textContent = resultado.dados.Error;
                return;
            }

            console.log("Login realizado com sucesso!");
            localStorage.setItem("token", resultado.dados.token);

            const token = localStorage.getItem("token");

            fetch("http://localhost:3000/perfil", {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${token}`
                }
            })
                .then((resposta) => {
                    if (!resposta.ok) {

                        if (resposta.status === 401) {
                            limparSessao();
                            mensagem.textContent = "Sua sessão expirou. Faça login novamente.";
                            throw new Error("Sessão expirada");
                        }
                        throw new Error("Erro ao acessar o perfil.");
                    }

                    return resposta.json();
                })
                .then((dados) => {
                    carregarPerfil(dados);
                    formLogin.reset();
                })
                .catch((error) => {

                    if (error.message === "Sessão expirada") {
                        return;
                    }

                    mensagem.textContent = "Não foi possível carregar seu perfil. Tente novamente.";
                })
        })
        .catch((error) => {
            console.log(error);
            mensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
        .finally(() => {
            btnLogin.textContent = textoOriginal;
            btnLogin.disabled = false;
        })
});

btnSair.addEventListener("click", () => {

    let confirmarSaida = confirm("Deseja realmente sair da sua conta?");

    if (!confirmarSaida) {
        return;
    }

    dadosPerfil.textContent = "";
    mensagem.textContent = "";
    edicaoMensagem.textContent = "";
    limparSessao();
});

document.addEventListener("DOMContentLoaded", () => {
    const token = localStorage.getItem("token");
    if (token) {
        fetch("http://localhost:3000/perfil", {
            method: "GET",
            headers: {
                Authorization: `Bearer ${token}`
            }
        })
            .then((resposta) => {

                if (!resposta.ok) {

                    if (resposta.status === 401) {
                        limparSessao();
                        mensagem.textContent = "Sua sessão expirou. Faça login novamente.";
                        throw new Error("Sessão expirada");
                    }

                    throw new Error("Erro ao acessar perfil.");
                }

                return resposta.json();

            })
            .then((dados) => {

                if (dados && dados.id) {

                    carregarPerfil(dados)
                }
            })
            .catch((error) => {
                console.log(error);

                if (error.message === "Sessão expirada") {
                    return;
                }

                dadosPerfil.textContent = "Não foi possível carregar seu perfil. Tente novamente.";
            })
    }
});

formCadastro.addEventListener("submit", (event) => {
    event.preventDefault();

    if(btnCadastro.disabled) {
        return;
    }

    const textoOriginal = btnCadastro.textContent;

    btnCadastro.disabled = true;
    btnCadastro.textContent = "Cadastrando...";
    cadastroMensagem.textContent = "";

    const cadastroNome = nomeCadastro.value;
    const cadastroEmail = emailCadastro.value;
    const cadastroSenha = senhaCadastro.value;

    const dadosCadastro = {
        nome: cadastroNome,
        email: cadastroEmail,
        senha: cadastroSenha
    }

    fetch("http://localhost:3000/usuarios", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify(dadosCadastro)
    })
        .then((resposta) => {
            return resposta.json().then((dados) => {
                return {
                    ok: resposta.ok,
                    dados: dados
                }
            })
        })
        .then((resultado) => {

            if (!resultado.ok) {
                cadastroMensagem.textContent = resultado.dados.Error;
                return;
            }
            mensagem.textContent = "Usuário cadastrado com sucesso!";
            formCadastro.reset();

            secaoLogin.style.display = "block";
            secaoCadastro.style.display = "none";
        })
        .catch((error) => {
            console.log(error);
            cadastroMensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
        .finally(() => {
            btnCadastro.textContent = textoOriginal;
            btnCadastro.disabled = false;
        })
});

formEdicao.addEventListener("submit", (event) => {
    event.preventDefault();

    if(btnSalvar.disabled) {
        return;
    }

    const textoOriginal = btnSalvar.textContent;

    btnSalvar.disabled = true;
    btnDeletar.disabled = true;

    btnSalvar.textContent = "Salvando...";
    edicaoMensagem.textContent = "";

    const nomeAtualizado = edicaoNome.value;
    const emailAtualizado = edicaoEmail.value;
    const idadeAtualizado = edicaoIdade.value;

    const dadosAtualizados = {
        nome: nomeAtualizado,
        email: emailAtualizado,
        idade: Number(idadeAtualizado)
    };

    const token = localStorage.getItem("token");
    
    fetch(`http://localhost:3000/usuarios/${usuarioId}`, {
        method: "PUT",
        headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(dadosAtualizados)
    })
        .then((resposta) => {
            return resposta.json().then((dados) => {
                return {
                    ok: resposta.ok,
                    dados: dados,
                    status: resposta.status
                }
            })
        })
        .then((resultado) => {
            if (!resultado.ok) {

                if (resultado.status === 401) {
                    limparSessao();
                    mensagem.textContent = "Sua sessão expirou. Faça login novamente.";
                    return
                }
                edicaoMensagem.textContent = resultado.dados.Error;
                return;
            }

            dadosOriginais = { nome: resultado.dados.nome, email: resultado.dados.email, idade: resultado.dados.idade };

            edicaoNome.value = resultado.dados.nome;
            edicaoEmail.value = resultado.dados.email;
            edicaoIdade.value = resultado.dados.idade;

            exibirDadosPerfil({
                nome: resultado.dados.nome,
                email: resultado.dados.email,
                idade: resultado.dados.idade
            });

            secaoEdicao.style.display = "none";
            secaoPerfil.style.display = "block";
        })
        .catch((error) => {
            console.log(error);
            edicaoMensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
        .finally(() => {
            btnSalvar.textContent = textoOriginal;
            btnSalvar.disabled = false;
            btnDeletar.disabled = false;
        })
});