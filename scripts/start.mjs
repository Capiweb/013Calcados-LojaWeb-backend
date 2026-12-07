/**
 * Start do Web Service: backend (Express) + frontend (Next.js) juntos.
 *
 * - Se o frontend foi buildado (frontend/.next existe), sobe:
 *     backend  -> 127.0.0.1:BACKEND_PORT (4000)
 *     Next.js  -> 127.0.0.1:FRONTEND_PORT (3001)
 *     gateway  -> 0.0.0.0:$PORT (porta pública do Render)
 * - Se NÃO foi buildado, roda só o backend na porta pública, como sempre foi.
 *
 * Regras do gateway (quem atende cada requisição):
 *   /webhooks/*, /api-docs*, /debug*        -> backend
 *   /api/* no domínio da API (.onrender.com
 *     ou hosts em BACKEND_HOSTS)            -> backend  (dash, integrações: nada muda)
 *   /api/* no domínio do site               -> Next.js  (rotas /api do site)
 *   resto                                    -> Next.js  (páginas do site)
 */
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import http from "node:http";
import net from "node:net";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const frontendDir = path.join(root, "frontend");
const PORT = Number(process.env.PORT || 3000);
const hasFrontend = existsSync(path.join(frontendDir, ".next", "BUILD_ID"));

const children = [];
let shuttingDown = false;
function run(name, args, opts) {
  const child = spawn(process.execPath, args, { stdio: "inherit", ...opts });
  children.push(child);
  child.on("exit", (code, signal) => {
    if (shuttingDown) return;
    console.error(`[${name}] saiu (code=${code}, signal=${signal}). Encerrando serviço.`);
    shutdown(code ?? 1);
  });
  return child;
}
function shutdown(code = 0) {
  shuttingDown = true;
  for (const c of children) if (!c.killed) c.kill("SIGTERM");
  setTimeout(() => process.exit(code), 5000).unref();
}
process.on("SIGTERM", () => shutdown(0));
process.on("SIGINT", () => shutdown(0));

if (!hasFrontend) {
  console.log("[start] frontend não buildado: rodando só o backend.");
  run("backend", ["index.js"], { cwd: root, env: process.env });
} else {
  const BACKEND_PORT = Number(process.env.BACKEND_PORT || 4000);
  const FRONTEND_PORT = Number(process.env.FRONTEND_PORT || 3001);
  const BACKEND_INTERNAL_URL = `http://127.0.0.1:${BACKEND_PORT}`;

  run("backend", ["index.js"], {
    cwd: root,
    env: { ...process.env, PORT: String(BACKEND_PORT) },
  });
  run(
    "frontend",
    [path.join(frontendDir, "node_modules/next/dist/bin/next"), "start", "-p", String(FRONTEND_PORT), "-H", "127.0.0.1"],
    {
      cwd: frontendDir,
      env: {
        ...process.env,
        PORT: String(FRONTEND_PORT),
        KEP_API: process.env.FRONTEND_KEP_API || BACKEND_INTERNAL_URL,
        NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || BACKEND_INTERNAL_URL,
        NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || BACKEND_INTERNAL_URL,
        NEXT_PUBLIC_BACKEND_API: process.env.NEXT_PUBLIC_BACKEND_API || BACKEND_INTERNAL_URL,
      },
    },
  );

  const backendHosts = (process.env.BACKEND_HOSTS || "")
    .split(",").map((h) => h.trim().toLowerCase()).filter(Boolean);
  const isBackendHost = (host) =>
    host.endsWith(".onrender.com") || host === "localhost" || host === "127.0.0.1" || backendHosts.includes(host);

  const pickPort = (req) => {
    const url = req.url || "/";
    const host = String(req.headers.host || "").split(":")[0].toLowerCase();
    if (/^\/(webhooks|api-docs|debug)(\/|\?|$)/.test(url)) return BACKEND_PORT;
    if (/^\/api(\/|\?|$)/.test(url) && isBackendHost(host)) return BACKEND_PORT;
    return FRONTEND_PORT;
  };

  const server = http.createServer((req, res) => {
    const port = pickPort(req);
    const proxyReq = http.request(
      { host: "127.0.0.1", port, method: req.method, path: req.url, headers: req.headers },
      (proxyRes) => {
        res.writeHead(proxyRes.statusCode || 502, proxyRes.rawHeaders);
        proxyRes.pipe(res);
      },
    );
    proxyReq.on("error", (err) => {
      console.error(`[gateway] erro -> :${port}${req.url}:`, err.message);
      if (!res.headersSent) res.writeHead(502, { "Content-Type": "application/json" });
      res.end(JSON.stringify({ error: "Serviço iniciando, tente novamente em instantes." }));
    });
    req.pipe(proxyReq);
  });

  // WebSocket (socket.io etc.)
  server.on("upgrade", (req, socket, head) => {
    const port = pickPort(req);
    const upstream = net.connect(port, "127.0.0.1", () => {
      let raw = `${req.method} ${req.url} HTTP/${req.httpVersion}\r\n`;
      for (let i = 0; i < req.rawHeaders.length; i += 2) raw += `${req.rawHeaders[i]}: ${req.rawHeaders[i + 1]}\r\n`;
      upstream.write(raw + "\r\n");
      if (head?.length) upstream.write(head);
      upstream.pipe(socket).pipe(upstream);
    });
    upstream.on("error", () => socket.destroy());
    socket.on("error", () => upstream.destroy());
  });

  server.keepAliveTimeout = 65000;
  server.listen(PORT, "0.0.0.0", () => {
    console.log(`[gateway] ouvindo em :${PORT} (backend :${BACKEND_PORT}, frontend :${FRONTEND_PORT})`);
  });
}
