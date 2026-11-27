// Uso: node tools/criar-usuarios.js maria:SenhaForte1 joao:OutraSenha2
// Imprime a linha para colar na variável USERS do Netlify.
const a = require("../netlify/lib/auth");
const args = process.argv.slice(2);
if (!args.length) { console.log("Uso: node tools/criar-usuarios.js usuario:senha usuario2:senha2"); process.exit(1); }
const out = {};
for (const par of args) {
  const i = par.indexOf(":");
  if (i < 1) { console.log("Formato inválido: " + par); process.exit(1); }
  const u = par.slice(0, i).trim().toLowerCase(), s = par.slice(i + 1);
  if (s.length < 8) { console.log("Senha de " + u + " muito curta (mínimo 8 caracteres)."); process.exit(1); }
  out[u] = a.hashSenha(s);
}
console.log("\nCole isto como valor da variável USERS:\n");
console.log(JSON.stringify(out));
console.log("\nSe quiser gerar o AUTH_SECRET, use este:\n");
console.log(require("crypto").randomBytes(32).toString("hex") + "\n");
