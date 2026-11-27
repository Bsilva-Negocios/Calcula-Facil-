const fs = require("fs");
const path = require("path");
const a = require("../lib/auth");

const SAIR = `<div id="cf-sair" style="position:fixed;top:10px;right:12px;z-index:9999;font:600 13px system-ui,sans-serif"><span id="cf-u" style="margin-right:8px;opacity:.8"></span><button id="cf-b" style="border:0;border-radius:8px;padding:6px 12px;background:#1d4ed8;color:#fff;font:inherit;cursor:pointer">Sair</button></div><script>document.getElementById("cf-u").textContent=__USUARIO__;document.getElementById("cf-b").onclick=function(){fetch("/api/logout",{method:"POST"}).finally(function(){location.href="/"})}</script>`;

exports.handler = async (event) => {
  const sessao = a.lerToken(a.lerCookie(event.headers));
  if (!sessao) {
    return { statusCode: 302, headers: { Location: "/", "Cache-Control": "no-store" }, body: "" };
  }
  const arq = [path.join(__dirname, "../../private/simulador.html"), path.join(process.cwd(), "private/simulador.html")].find(p => fs.existsSync(p));
  let html = fs.readFileSync(arq, "utf8");
  const nome = JSON.stringify(String(sessao.u)).replace(/</g, "\\u003c");
  html = html.replace("</body>", SAIR.replace("__USUARIO__", nome) + "</body>");
  return {
    statusCode: 200,
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex, nofollow" },
    body: html
  };
};
