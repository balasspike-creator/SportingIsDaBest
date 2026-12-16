# Museu Sporting AR · Lendas de Alvalade

Experiência interativa em **WebAR** (sem instalação de aplicação) que transforma as placas de metal junto ao **Estádio José Alvalade** e ao **Pavilhão João Rocha** numa extensão ao ar livre do **Museu Sporting**.

## O que esta versão já inclui

### V1 · Descoberta dinâmica, visual & preparação de terreno
- **25 figuras reais do Sporting CP** mapeadas em **3 zonas** do complexo de Alvalade em [legends.json](src/data/legends.json) (Passeio da Fama / Pavilhão João Rocha, Portas do Estádio José Alvalade e Cinco Violinos / Fundadores), todas com dados trilingues (`PT / EN / ES`), relato de voz, 3 KPIs, 4 tópicos, citação, quiz, pista de descoberta, palavras-chave de scan e localização aproximada:
  - **Pavilhão João Rocha & Passeio da Fama (9):** Carlos Lopes, Mário Moniz Pereira, Fernando Mamede, António Livramento, Joaquim Agostinho, João Rocha, Naide Gomes, Patrícia Mamona e Francis Obikwelu.
  - **Estádio José Alvalade · Portas das Lendas (7):** Vítor Damas (Porta 1), Hilário Conceição (Porta 2), Francisco Stromp (Porta 3 & busto), Héctor Yazalde, Rui Jordão, Manuel Fernandes e Cristiano Ronaldo (Porta 7).
  - **Cinco Violinos, Taça das Taças & Fundadores (9):** Fernando Peyroteo, José Travassos, Albano Pereira, Jesus Correia, Manuel Vasques, João Morais, Luís Figo, José Alvalade e Visconde de Alvalade (Rotunda & Estátua do Leão).
- **15 retratos reais verificados** da Wikimedia Commons / arquivo histórico em `src/assets/` (com créditos e licenças no JSON) e **10 monólitos heráldicos** automáticos para figuras sem foto livre licenciada (prontos a receber PNGs recortados transparentes).
- **Nomes escondidos + Mapa interativo do percurso** (`src/ui/route-map.ts`): a barra de nomes no topo fica escondida por omissão (só visível com `?dev=1`). O Passaporte e o Mapa mostram pontos mistério (`?`) com pistas até cada placa ser identificada — com filtros por zona, GPS opcional com distância em metros e botão «Desbloquear (demo)».
- **Scanner inteligente de placas (`src/ar/plaque-matcher.ts`)**: combina **Image Targets 8th Wall**, **OCR nativo no browser (`TextDetector`)** e pesquisa tolerante a acentos por qualquer palavra gravada na placa, porta ou estátua.
- **Totem inteligente / deteção automática de PNG recortado** (`src/ar/totem-renderer.ts`) e **pedestal luminoso animado em camadas** (`src/ar/pedestal.ts`).
- **Carregamento otimizado 4G/5G**: preload apenas do chunk `slam` (~7,3 MiB poupados!), `publicPath: './'` e fallback automático para palco 3D se a câmara não iniciar.

### V2 · Imersão emocional
- **“Ouvir a Lenda”** (`src/core/voice.ts`): botão no cartão que reproduz um relato curto (áudio real se `audioUrl` existir no JSON, ou Web Speech API PT-PT / EN / ES como fallback) com **legendas sincronizadas**, barra de progresso e reação luminosa no pedestal.
- **Modo Foto / Selfie com a Lenda** (`src/ui/photo-capture.ts`): captura o ecrã AR (`XR8.CanvasScreenshot` com fallback WebGL) e aplica uma moldura subtil do Museu Sporting pronta a **partilhar** (Web Share API) ou **guardar em PNG**.
- **Multilingue automático (PT / EN / ES)** (`src/core/i18n.ts`): deteção do idioma do browser e alternância instantânea com persistência local.

### V3 · Produto & valor para o clube
- **CMS externo em JSON** (`src/data/legends.json` + `src/data/loader.ts`): textos, estatísticas, citações, quizzes, links do Museu/Loja e créditos saíram do código TypeScript. Suporta override remoto via `?cms=https://.../legends.json` e cache offline.
- **Passaporte das Lendas (Gamificação)** (`src/core/passport.ts`): guarda no browser as placas descobertas (`X/3`), inclui um **quiz rápido por atleta** com confettis e apresenta um passe demonstrativo ao completar o percurso.
- **Ponte contextual para Museu Sporting & Loja Verde**: botão dedicado no fundo de cada cartão.
- **Analytics anónimos locais** (`src/core/analytics.ts`): contabiliza placas vistas, tempo de leitura, tópicos mais abertos, relatos ouvidos, quizzes certos, fotos e cliques CTA — visível no botão `i` (e pronto a ligar a endpoint via `?analytics=https://...`).

## Estrutura do projeto

```text
├── config/webpack.config.js     # Build webpack com publicPath relativo + cópia de src/data/
├── image-targets/
│   ├── manifest.json            # Lista de targets reais 8th Wall (vazio até exportação)
│   └── README.md                # Guia de exportação e dicas para metal ao ar livre
├── src/
│   ├── .expanse.json            # Cena 8th Wall Studio (orientações e câmara corrigidas)
│   ├── index.html               # Shell leve com splash temático e preload apenas de SLAM
│   ├── types.ts                 # Tipagens partilhadas
│   ├── plaque-topics.ts         # Componente ECS orquestrador
│   ├── data/
│   │   ├── legends.json         # Conteúdo trilingue externo (editável sem recompilar!)
│   │   └── loader.ts            # Loader CMS remoto + local + cache offline + fallback
│   ├── core/
│   │   ├── i18n.ts              # PT / EN / ES
│   │   ├── passport.ts          # Passaporte das Lendas (localStorage)
│   │   ├── analytics.ts         # Analytics anónimos locais + beacon opcional
│   │   └── voice.ts             # Relato áudio/TTS + legendas sincronizadas
│   ├── ar/
│   │   ├── totem-renderer.ts    # Monólito editorial ou silhueta PNG recortada automática
│   │   ├── pedestal.ts          # Pedestal luminoso, feixe e partículas (Three.js)
│   │   └── image-targets.ts     # Integração XR8 Image Targets + lock SLAM
│   ├── ui/
│   │   ├── styles.ts            # Design system Museu Sporting (alto contraste ao sol)
│   │   └── photo-capture.ts     # Captura AR + moldura comemorativa PNG
│   └── assets/                  # Fotografias das lendas (otimizadas para 4G/5G)
└── .github/workflows/
    └── deploy-pages.yml         # Deploy HTTPS automático para GitHub Pages
```

## Comandos úteis

```bash
npm install
npm run serve   # Servidor local de desenvolvimento
npm run build   # Gera ./dist pronto para GitHub Pages ou Cloudflare Pages
```

### Parâmetros de URL úteis
- `?lang=en` / `?lang=es` / `?lang=pt` — força idioma inicial.
- `?legend=placa-carlos-lopes` — abre diretamente uma lenda específica.
- `?mode=preview` — força o modo de demonstração 3D (útil para apresentações).
- `?dev=1` — mostra a barra superior com todos os nomes para teste rápido.
- `?cms=https://exemplo.pt/legends.json` — testa um catálogo CMS externo ao vivo.

## Publicação HTTPS & QR Code

### Opção A — GitHub Pages (automático)
1. Envia o repositório para o GitHub (branch `main`).
2. Em **Settings → Pages → Build and deployment**, escolhe **GitHub Actions**.
3. O workflow `.github/workflows/deploy-pages.yml` compila e publica `dist/` automaticamente em HTTPS.

### Opção B — Cloudflare Pages
1. Liga o repositório no Cloudflare Pages.
2. Build command: `npm run build` · Build output directory: `dist`.

### Gerar QR Code para teste no terreno
Cola o URL público HTTPS no gerador de QR Code (ou usa `?mode=field` quando os Image Targets reais estiverem em `image-targets/`) e imprime em tamanho confortável para leitura à distância junto às placas.

## Como adicionar novas lendas (sem programar)
1. Coloca a foto (preferencialmente **PNG com fundo transparente**, ~700–1024 px de altura) em `src/assets/` (ou num CDN HTTPS).
2. Adiciona uma entrada em `src/data/legends.json` (incluindo `voiceScript`, `stats`, `topics`, `quiz`, `cta` e `photoCredit`).
3. Opcionalmente adiciona o `.json` do Image Target em `image-targets/` e regista-o em `image-targets/manifest.json`.
4. Se estiveres a servir em produção, basta atualizar `dist/data/legends.json` ou apontar `?cms=<url>`.
