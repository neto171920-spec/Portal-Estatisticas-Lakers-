const http = require("node:http");
const fs = require("node:fs");

function ler(arquivo) {
    return fs.readFileSync(__dirname + "/" + arquivo, "utf8");
}

function enviar(res, arquivo, tipo, status = 200) {
    res.writeHead(status, { "Content-Type": tipo + "; charset=utf-8", "Cache-Control": "no-store" });
    res.end(ler(arquivo));
}

const servidor = http.createServer(async (req, res) => {
    try {
        if (req.method === "GET" && (req.url === "/" || req.url === "/index.html")) {
            enviar(res, "index.html", "text/html");
        } else if (req.method === "GET" && req.url === "/estilo.css") {
            enviar(res, "estilo.css", "text/css");
        } else if (req.method === "GET" && req.url === "/app.js") {
            enviar(res, "app.js", "text/javascript");
        } else if (req.method === "POST" && req.url === "/login") {
            let corpo = "";
            for await (const parte of req) {
                corpo += parte;
                if (corpo.length > 10000) {
                    res.writeHead(413);
                    res.end("Formulario muito longo.");
                    return;
                }
            }

            const dados = new URLSearchParams(corpo);
            const jogadores = JSON.parse(ler("dados/jogadores.json"));
            const jogador = jogadores.find(j =>
                j.login === (dados.get("login") || "").trim().toLowerCase() &&
                j.senha === dados.get("senha")
            );

            if (!jogador) {
                enviar(res, "paginas/erro.html", "text/html", 401);
                return;
            }

            let html = ler("paginas/portal.html");
            for (const campo of Object.keys(jogador)) {
                if (campo === "senha" || campo === "login") continue;
                html = html.replace("{{" + campo + "}}", () =>
                    (typeof jogador[campo] === "number" ? jogador[campo].toLocaleString("pt-BR") : String(jogador[campo])).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
                );
            }
            res.writeHead(200, { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" });
            res.end(html);
        } else {
            res.writeHead(404);
            res.end("Pagina nao encontrada.");
        }
    } catch (erro) {
        console.log(erro.message);
        if (!res.headersSent) res.writeHead(500);
        res.end("Erro no servidor.");
    }
});

servidor.listen(3000, "0.0.0.0", () => {
    console.log("Servidor iniciado em http://localhost:3000");
});
