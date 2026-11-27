const crypto = require("crypto");
const COOKIE = "cf_sessao";
const DURACAO_S = 12 * 60 * 60;

function segredo() {
  const s = process.env.AUTH_SECRET;
  if (!s || s.length < 24) throw new Error("AUTH_SECRET não configurado (mínimo 24 caracteres)");
  return s;
}
function b64(b) { return Buffer.from(b).toString("base64url"); }
function assinar(texto) { return crypto.createHmac("sha256", segredo()).update(texto).digest("base64url"); }
function igual(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function criarToken(usuario) {
  const corpo = b64(JSON.stringify({ u: usuario, exp: Math.floor(Date.now() / 1000) + DURACAO_S }));
  return corpo + "." + assinar(corpo);
}
function lerToken(token) {
  if (!token || token.indexOf(".") < 0) return null;
  const [corpo, ass] = token.split(".");
  if (!igual(ass, assinar(corpo))) return null;
  try {
    const d = JSON.parse(Buffer.from(corpo, "base64url").toString());
    return d.exp > Date.now() / 1000 ? d : null;
  } catch (e) { return null; }
}
function lerCookie(headers) {
  const c = (headers && (headers.cookie || headers.Cookie)) || "";
  const m = c.split(";").map(s => s.trim()).find(s => s.startsWith(COOKIE + "="));
  return m ? m.slice(COOKIE.length + 1) : null;
}
function cookieSessao(token) {
  return `${COOKIE}=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${DURACAO_S}`;
}
function cookieLimpo() {
  return `${COOKIE}=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0`;
}
// Senha guardada como "pbkdf2$sal$hash" (nunca a senha em si). O sal entra como texto.
const IT = 150000;
function derivar(senha, sal) { return crypto.pbkdf2Sync(senha, sal, IT, 32, "sha256").toString("hex"); }
function hashSenha(senha) {
  const sal = crypto.randomBytes(16).toString("hex");
  return "pbkdf2$" + sal + "$" + derivar(senha, sal);
}
function conferirSenha(senha, guardado) {
  const p = String(guardado || "").split("$");
  if (p.length !== 3 || p[0] !== "pbkdf2") return false;
  return igual(derivar(senha, p[1]), p[2]);
}
function usuarios() {
  try { return JSON.parse(process.env.USERS || "{}"); } catch (e) { return {}; }
}
module.exports = { criarToken, lerToken, lerCookie, cookieSessao, cookieLimpo, hashSenha, conferirSenha, usuarios };
