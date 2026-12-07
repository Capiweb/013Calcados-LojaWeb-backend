/**
 * Instala e builda o frontend (pasta frontend/) para rodar no mesmo Web Service.
 *
 * Roda automaticamente no `npm install` (postinstall) SOMENTE dentro do Render
 * (variável RENDER=true, definida pelo próprio Render) ou com BUILD_FRONTEND=true.
 * Localmente não faz nada, para não deixar o `npm install` do backend lento.
 */
import { execSync } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const frontend = path.join(root, "frontend");

const enabled = process.env.BUILD_FRONTEND
  ? process.env.BUILD_FRONTEND === "true"
  : process.env.RENDER === "true";

if (!enabled) {
  console.log("[frontend] build ignorado (fora do Render). Use BUILD_FRONTEND=true para forçar.");
  process.exit(0);
}
if (!existsSync(path.join(frontend, "package.json"))) {
  console.log("[frontend] pasta frontend/ não encontrada, seguindo só com o backend.");
  process.exit(0);
}

const BACKEND_INTERNAL_URL = `http://127.0.0.1:${process.env.BACKEND_PORT || "4000"}`;
const env = {
  ...process.env,
  NODE_ENV: "production",
  // O frontend fala com o backend pela rede interna do próprio serviço.
  KEP_API: process.env.FRONTEND_KEP_API || BACKEND_INTERNAL_URL,
  NEXT_PUBLIC_BACKEND_URL: process.env.NEXT_PUBLIC_BACKEND_URL || BACKEND_INTERNAL_URL,
  NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || BACKEND_INTERNAL_URL,
  NEXT_PUBLIC_BACKEND_API: process.env.NEXT_PUBLIC_BACKEND_API || BACKEND_INTERNAL_URL,
};

const run = (cmd) => execSync(cmd, { cwd: frontend, stdio: "inherit", env });

console.log("[frontend] instalando dependências...");
run("npm ci --include=dev");
console.log("[frontend] next build...");
run("npx next build");
console.log("[frontend] build concluído.");
