/* =========================================================
   CONFIGURAÇÃO
   Troque pelo e-mail que vai receber as mensagens do formulário.
   ========================================================= */
const EMAIL_DESTINO = "seu@email.com";

/* =========================================================
   1. Menu do celular (abre e fecha)
   ========================================================= */
const menuBotao = document.querySelector(".menu-botao");
const menu = document.getElementById("menu-principal");

function fecharMenu() {
  menu.classList.remove("aberto");
  menuBotao.setAttribute("aria-expanded", "false");
  menuBotao.setAttribute("aria-label", "Abrir menu");
}

menuBotao.addEventListener("click", () => {
  const abrindo = !menu.classList.contains("aberto");
  menu.classList.toggle("aberto", abrindo);
  menuBotao.setAttribute("aria-expanded", String(abrindo));
  menuBotao.setAttribute("aria-label", abrindo ? "Fechar menu" : "Abrir menu");
});

// Fecha o menu ao clicar em um link ou ao apertar Esc
menu.addEventListener("click", (evento) => {
  if (evento.target.closest("a")) fecharMenu();
});

document.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") fecharMenu();
});

/* =========================================================
   2. Destaca no menu a seção que está na tela
   ========================================================= */
const linksMenu = document.querySelectorAll(".menu-link");
const secoes = document.querySelectorAll("main section[id]");

const observador = new IntersectionObserver(
  (entradas) => {
    entradas.forEach((entrada) => {
      if (!entrada.isIntersecting) return;
      linksMenu.forEach((link) => {
        const ativo = link.getAttribute("href") === "#" + entrada.target.id;
        link.classList.toggle("ativo", ativo);
        if (ativo) link.setAttribute("aria-current", "true");
        else link.removeAttribute("aria-current");
      });
    });
  },
  // Considera "na tela" a seção que cruza o meio da janela
  { rootMargin: "-45% 0px -50% 0px" }
);

secoes.forEach((secao) => observador.observe(secao));

/* =========================================================
   3. Espaços de imagem vazios
   Se o arquivo ainda não existe na pasta images/, o espaço
   mostra o nome do arquivo que deve ser adicionado.
   ========================================================= */
document.querySelectorAll("[data-arquivo] img").forEach((img) => {
  const marcarSemImagem = () => img.parentElement.classList.add("sem-imagem");

  img.addEventListener("error", marcarSemImagem);

  // Caso o erro tenha acontecido antes do script carregar
  if (img.complete && img.naturalWidth === 0) marcarSemImagem();
});

/* =========================================================
   4. Formulário de contato
   ========================================================= */
const formulario = document.getElementById("form-contato");
const campoEmail = document.getElementById("email");
const campoTelefone = document.getElementById("telefone");
const campoMensagem = document.getElementById("mensagem");
const statusForm = document.getElementById("status-form");

// Máscara do telefone: (61) 91234-5678
campoTelefone.addEventListener("input", () => {
  const digitos = campoTelefone.value.replace(/\D/g, "").slice(0, 11);
  let texto = digitos;

  if (digitos.length > 10) {
    texto = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 7)}-${digitos.slice(7)}`;
  } else if (digitos.length > 6) {
    texto = `(${digitos.slice(0, 2)}) ${digitos.slice(2, 6)}-${digitos.slice(6)}`;
  } else if (digitos.length > 2) {
    texto = `(${digitos.slice(0, 2)}) ${digitos.slice(2)}`;
  } else if (digitos.length > 0) {
    texto = `(${digitos}`;
  }

  campoTelefone.value = texto;
});

function mostrarErro(campo, mensagem) {
  const erro = document.getElementById("erro-" + campo.id);
  erro.textContent = mensagem;
  campo.setAttribute("aria-invalid", mensagem ? "true" : "false");
}

function validarCampos() {
  let valido = true;

  const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(campoEmail.value.trim());
  mostrarErro(campoEmail, emailOk ? "" : "Digite um e-mail válido, como voce@exemplo.com.");
  if (!emailOk) valido = false;

  const digitos = campoTelefone.value.replace(/\D/g, "");
  const telefoneOk = digitos.length === 10 || digitos.length === 11;
  mostrarErro(campoTelefone, telefoneOk ? "" : "Digite o telefone com DDD, por exemplo (61) 91234-5678.");
  if (!telefoneOk) valido = false;

  const mensagemOk = campoMensagem.value.trim().length >= 10;
  mostrarErro(campoMensagem, mensagemOk ? "" : "Escreva uma mensagem com pelo menos 10 caracteres.");
  if (!mensagemOk) valido = false;

  return valido;
}

// Limpa o erro de um campo assim que a pessoa volta a digitar nele
[campoEmail, campoTelefone, campoMensagem].forEach((campo) => {
  campo.addEventListener("input", () => {
    if (campo.getAttribute("aria-invalid") === "true") mostrarErro(campo, "");
  });
});

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault();
  statusForm.textContent = "";

  if (!validarCampos()) {
    // Leva o foco para o primeiro campo com problema
    formulario.querySelector('[aria-invalid="true"]').focus();
    return;
  }

  /* Este envio abre o aplicativo de e-mail do visitante com a mensagem pronta,
     e funciona sem servidor. Para receber as mensagens direto na sua caixa de
     entrada, use um serviço como Formspree ou EmailJS no lugar deste trecho. */
  const corpo =
    `E-mail: ${campoEmail.value.trim()}\n` +
    `Telefone: ${campoTelefone.value}\n\n` +
    campoMensagem.value.trim();

  const link =
    `mailto:${EMAIL_DESTINO}` +
    `?subject=${encodeURIComponent("Contato pelo portfólio")}` +
    `&body=${encodeURIComponent(corpo)}`;

  window.location.href = link;
  statusForm.textContent =
    "Abrimos o seu aplicativo de e-mail com a mensagem pronta. Basta enviar por lá.";
});

/* =========================================================
   5. Ano atual no rodapé
   ========================================================= */
document.getElementById("ano-atual").textContent = new Date().getFullYear();
