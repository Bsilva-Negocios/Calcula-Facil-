const a = require("../lib/auth");
const H = { "Content-Type": "application/json", "Cache-Control": "no-store" };
const esperar = ms => new Promise(r => setTimeout(r, ms));

exports.handler = async (event) => {
  if (event.httpMethod !== "POST") return { statusCode: 405, headers: H, body: "{}" };
  let d = {};
  try { d = JSON.parse(event.body || "{}"); } catch (e) {}
  const usuario = String(d.usuario || "").trim().toLowerCase();
  const senha = String(d.senha || "");
  const lista = a.usuarios();
  const guardado = Object.prototype.hasOwnProperty.call(lista, usuario) ? lista[usuario] : "";
  // confere sempre (mesmo usuário inexistente) para não revelar quem existe
  const ok = a.conferirSenha(senha, guardado || "pbkdf2$00$00") && !!guardado;
  if (!ok) {
    await esperar(800); // freia tentativas em sequência
    return { statusCode: 401, headers: H, body: JSON.stringify({ erro: "Usuário ou senha incorretos." }) };
  }
  return {
    statusCode: 200,
    headers: { ...H, "Set-Cookie": a.cookieSessao(a.criarToken(usuario)) },
    body: JSON.stringify({ ok: true })
  };
};
