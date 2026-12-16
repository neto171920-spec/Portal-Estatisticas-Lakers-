const formulario = document.querySelector("form");
const mensagem = document.querySelector("#mensagem");

formulario.addEventListener("submit", () => {
    mensagem.textContent = "Consultando o servidor...";
});
