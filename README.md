# EduBoard

Quadro branco digital para professores, em uma edição pessoal e local. Next.js, React, TypeScript, Tailwind, Konva, Zustand, MathLive, MathJax, Math.js, PDF.js, Zod e IndexedDB.

## Executar

Requer Node.js 22 ou superior.

```bash
npm ci
npm run dev
```

Abra `http://localhost:3000`. Para produção:

```bash
npm run build
npm start
```

Não são necessárias chaves para usar quadros, desenhos, matemática, modelos, biblioteca e backup localmente.

## Funcionalidades implementadas

- Dashboard com criação, abertura, renomeação, duplicação, favoritos, pesquisa, pastas, miniaturas e backup.
- Canvas infinito com pan, zoom por roda/botões/dois dedos, fundos, páginas, seleção múltipla, grupos, camadas, bloqueio, duplicação, desfazer/refazer e atalhos.
- Caneta com pressão quando oferecida pelo dispositivo, marca-texto, borracha por objeto/área, formas, texto formatado, notas, balões, tabelas e imagens.
- Equações editáveis, calculadora, gráficos com múltiplas funções e pontos, régua, transferidor, compasso, primitivas geométricas editáveis e medição.
- até 10 páginas de PDF inseridas como imagens bloqueadas; upload de imagem e arrastar-e-soltar no editor.
- Biblioteca local com imagens, PDFs e documentos, validação de conteúdo, pré-visualização, download, pastas, favoritos, pesquisa, renomeação e exclusão.
- Galeria com cópias independentes de modelos de Matemática, Português, Ciências, Física, Química, Biologia, História, Geografia, Inglês e Educação infantil.
- Modo apresentação com tela cheia, navegação, zoom, laser, cronômetro/temporizador e captura local de tela.
- Exportação da página como PNG e backup/restauração de quadros em `.eduboard.json`.
- Tema claro/escuro, rótulos acessíveis, foco visível e suporte a viewport de celular.

## Persistência e backup

Os metadados, páginas, pastas e materiais são gravados no IndexedDB do navegador (banco `eduboard`). A versão anterior usava `localStorage`; a migração copia as páginas e os metadados antes de remover as cópias antigas. Não limpe os dados do site se não houver backup.

Use **Exportar backup** no cartão de cada quadro e guarde o arquivo em local seguro. **Importar backup** cria/restaura um quadro sem apagar os demais. Evite editar o mesmo quadro em duas abas ao mesmo tempo.

Limites atuais: imagens de até 10 MB no editor/biblioteca; PDF de até 25 MB no editor (10 páginas) e 10 MB na biblioteca; documentos de até 5 MB. O armazenamento do navegador varia conforme dispositivo e política do navegador.

## Testes

```bash
npm test                 # Vitest: regras puras e backups
npm run typecheck        # TypeScript strict
npx playwright install chromium
npm run test:e2e         # 16 fluxos reais no Chromium
npm run build            # build de produção
```

Os testes de navegador cobrem criação/desenho/recarga, páginas, formas, equações, gráficos, instrumentos, modelos, presentation, biblioteca, PDF real, imagem inválida, pastas, favoritos, duplicação, borracha por área, agrupamento, PNG, calculadora, laser/temporizador, backup e layout móvel. Os testes usam contextos isolados; não apagam os dados do navegador do usuário.

## Publicação atual

- GitHub: https://github.com/nick-dom/eduboard (público, branch `main`).
- Vercel: https://eduboard-4w8qcyu5t-huskyn.vercel.app (projeto `huskyn/eduboard`).
- O repositório GitHub está conectado ao projeto da Vercel para deploys automáticos.
- A URL de produção mantém a proteção Standard Protection (SSO) da Vercel.

## Nuvem opcional (Upstash + Vercel)

A sincronização é manual e opcional. Ela não é necessária para o uso local.

1. Publique o projeto na Vercel como Next.js.
2. Conecte um banco Upstash Redis e configure as variáveis de ambiente do projeto:
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
   - `EDUBOARD_PASSWORD` (senha longa e exclusiva)
3. Faça um novo deploy e abra **Nuvem** no app.

Consulte `.env.example` para a forma local. As chaves ficam somente no servidor e nas variáveis secretas da Vercel; elas não são versionadas. Cada quadro pode ter até 4 MB na nuvem; use backup para quadros maiores. A conexão com o Upstash configurado foi validada com um comando `PING` respondido pelo Redis.

## Escopo e limites conhecidos

- Esta versão é para uso pessoal em um navegador/dispositivo. Não inclui login multiusuário, Supabase/RLS ou transmissão WebRTC para alunos.
- A captura de tela é local e não é transmitida a outras pessoas. Permissão, hardware e navegador precisam ser testados no seu dispositivo.
- A geometria oferece primitivas editáveis e medição; não é um CAD completo de construções automáticas.
- O layout móvel foi testado em viewport, mas pinça, pressão e caneta digital precisam ser confirmados em um tablet físico.
- O Upstash foi configurado e testado, mas o uso em produção ainda deve ser validado pelo professor no próprio navegador.

## Estrutura

```text
src/
  app/                 rotas e API da nuvem
  components/          tema e inicialização do armazenamento
  features/            canvas, matemática, biblioteca, modelos, backup e presentation
  services/            IndexedDB e migrações
  stores/              estado Zustand
  types/               contratos dos dados
tests/                 testes Playwright e fixture de PDF
```
