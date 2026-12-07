# Frontend + backend no mesmo Web Service do Render

Este repo agora tem o backend (raiz) e o frontend Next.js (`frontend/`). O **mesmo**
Web Service de hoje (`zero13calcados-lojaweb-backend`) builda e roda os dois.

## Como funciona
- `npm install` no Render (`RENDER=true`): o `postinstall` gera o Prisma e builda o frontend
  (`scripts/build-frontend.mjs`). Localmente o build do front é pulado.
- `npm start` / `npm run render-start`: `scripts/start.mjs` sobe o backend (:4000) e o
  Next (:3001) internamente, mais um gateway na porta pública ($PORT).
- Gateway:
  - `/webhooks/*`, `/api-docs`, `/debug` → backend
  - `/api/*` pelo domínio `*.onrender.com` (dash, integrações) → backend, igual a antes
  - `/api/*` pelo domínio do site → rotas `/api` do Next (que chamam o backend interno)
  - todo o resto → páginas do Next
- Se o frontend não estiver buildado, roda só o backend, como antes.

## Configuração no Render
Build e Start continuam os mesmos. Recomendado:
- Variáveis do front que não existem no backend (ex.: `API_SECRET_KEY`, `NEXT_PUBLIC_AD_PIXEL`,
  `NEXT_PUBLIC_SITE_URL`) → adicionar no Environment.
- Para servir o site pelo domínio: Settings → Custom Domains → `www.013calcados.com.br`
  e `013calcados.com.br`, e apontar o DNS para o Render.
- Outro domínio que deva se comportar como API: `BACKEND_HOSTS=api.exemplo.com`.

## Atualizar o frontend
Daqui pra frente, faça os commits do site direto em `frontend/` deste repo.
O conteúdo inicial veio do commit 1956c73 de DgDevHub/013calcados (main).

## Local
    npm install && npm run build:frontend && npm start   # tudo junto
    npm run start:backend                                 # só backend
