const a = require("../lib/auth");
exports.handler = async () => ({
  statusCode: 200,
  headers: { "Content-Type": "application/json", "Cache-Control": "no-store", "Set-Cookie": a.cookieLimpo() },
  body: JSON.stringify({ ok: true })
});
