// Formulário de Login
const formLogin = document.getElementById("formLogin");
const email = document.getElementById("email");
const senha = document.getElementById("senha");
const mensagem = document.getElementById("mensagem");

const dadosPerfil = document.getElementById("dadosPerfil");
const btnSair = document.getElementById("btnSair");
const secaoPerfil = document.getElementById("secaoPerfil");

// Formulário de Cadastro
const formCadastro = document.getElementById("formCadastro");
const nomeCadastro = document.getElementById("cadastro-nome");
const emailCadastro = document.getElementById("cadastro-email");
const senhaCadastro = document.getElementById("cadastro-senha");
const cadastroMensagem = document.getElementById("cadastro-mensagem");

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


const btnCancelar = document.getElementById("btnCancelar");
const btnDeletar = document.getElementById("btnDeletar");

let usuarioId = null;
let dadosOriginais = {};

secaoPerfil.style.display = "none";

voltarLogin.addEventListener("click", () => {
    secaoLogin.style.display = "block";
    secaoCadastro.style.display = "none";
});

voltarCadastro.addEventListener("click", () => {
    cadastroMensagem.textContent = "";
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

// Deletar conta do Usuário
btnDeletar.addEventListener("click", () => {
    let excluirConta = confirm("Tem certeza de que deseja excluir sua conta? Essa ação não poderá ser desfeita.");

    if (!excluirConta) {
        return;
    }

    const token = localStorage.getItem("token");

    fetch(`http://localhost:3000/usuarios/${usuarioId}`, {
        method: "DELETE",
        headers: {
            Authorization: `Bearer ${token}`
        }
    })
    .then((resposta) => {
        if(!resposta.ok) {
            throw new Error("Erro ao deletar Usuário.");
        }

        return resposta.json();
    })
    .then(() => {
        localStorage.removeItem("token");
        secaoPerfil.style.display = "none";
        usuarioId = null;
        dadosOriginais = {};
        secaoEdicao.style.display = "none";
        secaoLogin.style.display = "block";
        dadosPerfil.textContent = "";
    })
    .catch((error) => {
        console.log(error);
        dadosPerfil.textContent = "Não foi possível excluir a conta. Tente novamente."
    })

});

// Formulário Login
formLogin.addEventListener("submit", (event) => {
    event.preventDefault();

    mensagem.textContent = "";

    const emailDigitado = email.value
    const senhaDigitada = senha.value

    fetch("http://localhost:3000/login", {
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
                    if(!resposta.ok) {

                        if(resposta.status === 401 || resposta.status === 403) {
                            localStorage.removeItem("token");
                        }
                        throw new Error("Erro ao acessar o perfil.");
                    }

                    return resposta.json();
                })
                .then((dados) => {
                    usuarioId = dados.id;
                    dadosOriginais = { nome: dados.nome, email: dados.email, idade: dados.idade };

                    edicaoNome.value = dados.nome;
                    edicaoEmail.value = dados.email;
                    edicaoIdade.value = dados.idade;

                    dadosPerfil.textContent = `
                    ID: ${dados.id} 
                    Nome: ${dados.nome} 
                    E-mail: ${dados.email} 
                    Idade: ${dados.idade}
                    `;
                    secaoPerfil.style.display = "block";

                    secaoLogin.style.display = "none";
                    secaoCadastro.style.display = "none";
                })
                .catch((error) => {
                    console.log(error);
                    mensagem.textContent = "Não foi possível carregar seu perfil. Tente novamente.";
                })
        })
        .catch((error) => {
            console.log(error);
            mensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
});

btnSair.addEventListener("click", () => {

    let confirmarSaida = confirm("Deseja realmente sair da sua conta?");

    if (!confirmarSaida) {
        return;
    }

    localStorage.removeItem("token");
    secaoPerfil.style.display = "none";
    dadosPerfil.textContent = ""
    formLogin.reset();
    secaoLogin.style.display = "block";
    usuarioId = null;
    dadosOriginais = {};
    secaoEdicao.style.display = "none";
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
                    localStorage.removeItem("token");
                    throw new Error("Erro ao acessar perfil.");
                }

                return resposta.json();

            })
            .then((dados) => {

                if (dados && dados.id) {

                    usuarioId = dados.id;
                    dadosOriginais = { nome: dados.nome, email: dados.email, idade: dados.idade };

                    edicaoNome.value = dados.nome;
                    edicaoEmail.value = dados.email;
                    edicaoIdade.value = dados.idade;

                    dadosPerfil.textContent = `
                    ID: ${dados.id} 
                    Nome: ${dados.nome} 
                    E-mail: ${dados.email} 
                    Idade: ${dados.idade}
                    `;
                    secaoPerfil.style.display = "block";

                    secaoLogin.style.display = "none";
                    secaoCadastro.style.display = "none";
                }
            })
            .catch((error) => {
                console.log(error);
                dadosPerfil.textContent = "Não foi possível carregar seu perfil. Tente novamente.";
            })
    }
});

formCadastro.addEventListener("submit", (event) => {
    event.preventDefault();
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
            cadastroMensagem.textContent = "Usuário cadastrado com sucesso!";
            formCadastro.reset();

            secaoLogin.style.display = "block";
            secaoCadastro.style.display = "none";
        })
        .catch((error) => {
            console.log(error);
            cadastroMensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
});

formEdicao.addEventListener("submit", (event) => {
    event.preventDefault();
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

                if(resultado.status === 401) {
                    localStorage.removeItem("token");
                }
                edicaoMensagem.textContent = resultado.dados.Error;
                return;
            }

            dadosOriginais = { nome: resultado.dados.nome, email: resultado.dados.email, idade: resultado.dados.idade };

            dadosPerfil.textContent = `
            Usuário atualizado com sucesso!
            ID: ${resultado.dados._id} 
            Nome:${resultado.dados.nome} 
            E-mail:${resultado.dados.email} 
            Idade:${resultado.dados.idade}
            `;

            secaoEdicao.style.display = "none";
            secaoPerfil.style.display = "block";
        })
        .catch((error) => {
            console.log(error);
            edicaoMensagem.textContent = "Não foi possível conectar ao servidor. Tente novamente.";
        })
});