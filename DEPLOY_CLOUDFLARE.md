# Deploy no Cloudflare Pages — JL Guitar Studio

O projeto já está pronto para publicação estática no **Cloudflare Pages**, com PWA offline, `_redirects` (SPA fallback), `_headers` (cache otimizado, MIME do WebAssembly/AudioWorklet e permissão de microfone) e `wrangler.toml`.

## Arquivos de configuração incluídos

- `dist/` — pasta final pronta para upload (gerada por `npm run build`).
- `public/_redirects` — redirecionamento SPA (`/* /index.html 200`), copiado automaticamente para `dist/_redirects`.
- `public/_headers` — cache longo para `/assets/*` e `.wasm`, `no-cache` para `index.html`/`sw.js`/Workbox e `Permissions-Policy: microphone=(self)`.
- `wrangler.toml` — configuração do projeto `jl-guitar-studio` apontando para `dist`.

> **Importante:** não ative cabeçalhos `COOP/COEP` (`Cross-Origin-Embedder-Policy`), pois o estúdio carrega SoundFonts MIDI e Google Fonts externos em tempo de execução.

---

## Opção 1 — Upload direto (sem terminal)

1. Gere ou baixe a pasta **`dist/`** (`npm run build`).
2. Acesse o painel do **Cloudflare** → **Workers & Pages** → **Create** → **Pages** → **Upload assets**.
3. Dê um nome ao projeto (ex.: `jl-guitar-studio`).
4. Arraste **o conteúdo** da pasta `dist/` (ou o arquivo zip `jl-guitar-studio-cloudflare.zip` gerado localmente).
5. Clique em **Deploy site**.

## Opção 2 — GitHub + Cloudflare Pages (recomendado para atualizações automáticas)

1. Envie o repositório para o GitHub.
2. No Cloudflare: **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
3. Selecione o repositório e configure:
   - **Framework preset:** `Vite`
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Variável de ambiente (opcional):** `NODE_VERSION = 22`
4. Clique em **Save and Deploy**.

## Opção 3 — Via Wrangler CLI

```bash
npm install
npm run build
npx wrangler pages deploy dist --project-name=jl-guitar-studio
```

---

## Checklist pós-deploy

- Teste em **HTTPS** (obrigatório para PWA, Service Worker, microfone do afinador e gravador MP3).
- Confira o carregamento de um modelo **TONE3000 (.nam)** e do **SoundFont** no player.
- Verifique a instalação como app (**Instalar JL Guitar Studio** no Chrome/Edge/Safari).
- Nenhuma variável secreta ou backend é necessária para o funcionamento completo do app.
