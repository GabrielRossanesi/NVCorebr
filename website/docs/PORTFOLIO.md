# Manutenção do portfólio

O catálogo está em `lib/portfolio-projects.json`. Um registro entra na vitrine quando `active`, `approved` e `showOnPortfolio` estão true. A faixa da home também exige `showOnHomepage: true` e `projectType: "client"`, pois todos os seus links apontam para um case em `/projects#projeto-<slug>`. A ordem usa `displayOrder`. Selecione uma das categorias `sites`, `landing`, `systems` ou `demos`.

## Comandos

Execute na pasta `website`.

| Operação | Comando |
| --- | --- |
| Inventariar os escopos, projetos, domínios e deployments de produção na Vercel | `npm run portfolio -- discover` |
| Conferir uma URL e seu redirecionamento | `npm run portfolio -- check https://www.exemplo.com.br/` |
| Conferir todas as URLs de produção cadastradas | `npm run portfolio -- check` |
| Gerar o esqueleto de um registro inativo | `npm run portfolio -- draft nome-do-projeto https://www.exemplo.com.br/` |
| Capturar ou atualizar um projeto autorizado | `npm run portfolio -- capture nome-do-projeto` |
| Capturar uma versão local previamente conferida | `npm run portfolio -- capture nome-do-projeto --from http://127.0.0.1:4173 --ready 'main h1'` |
| Atualizar as capturas dos sites aprovados e ativos com URL de produção | `npm run portfolio -- capture --all` |
| Otimizar uma imagem sem alterar o original | `npm run portfolio -- optimize ./marca.png /projects/nome-do-projeto/logo.webp` |
| Validar o catálogo, logotipos e arquivos de captura | `npm run portfolio -- validate` |

O inventário usa a sessão da Vercel CLI ou `VERCEL_TOKEN` configurado no ambiente. Se a sessão expirou, use `vercel login` ou consulte o painel autenticado. Compare o campo `portfolioMatch` e confira o repositório e os domínios antes de considerar um projeto novo ou duplicado. O inventário pode incluir projetos privados. Guarde a saída em local de trabalho privado, como `outputs/`.

Para capturar, disponibilize Playwright e Chromium. Uma instalação local sem alterar o manifesto do projeto é `npm install --no-save --package-lock=false playwright`, seguida de `npx playwright install chromium`. Alternativamente, configure `PLAYWRIGHT_MODULE` com o caminho absoluto do módulo Playwright já disponível e `PLAYWRIGHT_EXECUTABLE_PATH` com um executável Chromium compatível.

## Fluxo para adicionar um case

1. Confirme a autoria, o domínio, o estado do projeto e a aprovação de inclusão. Antes da aprovação, trabalhe com o esqueleto em uma área privada.
2. Localize o logo no projeto original e mantenha o original. Copie a versão necessária para `public/projects/<slug>/`. Use `homeLogo` para indicar uma variante oficial ou um recorte próprio para a faixa. Se houver uma versão oficial para fundo escuro, cadastre-a em `logoOnDark`. Use `logoBackground: "dark"` quando a marca precisar de um fundo escuro para manter a leitura.
3. Cadastre a descrição e as funcionalidades verificadas. Configure os caminhos e os textos alternativos das duas capturas. Depois da aprovação, marque `approved` e deixe `active` desligado até terminar as capturas e a revisão.
4. Capture com Playwright ou use `--from` para apontar para a versão local. `--ready` espera um elemento específico, `--dismiss` fecha um banner ou pop-up previamente inspecionado e `--mobile-focus` traz um elemento relevante para dentro da tela mobile. O script salva WebP em 1920 × 1080 e 390 × 844.
5. Inspecione as duas imagens, confirme a versão publicada, ligue os sinalizadores de exibição e rode a validação. Confira as duas rotas, os filtros, os links e a ausência de informações privadas antes de uma eventual publicação.

O NV Hub usa capturas do sandbox local com uma organização e tarefas fictícias. O NV Med usa capturas das escalas semanal e diária feitas em uma cópia isolada conectada a uma API local de leitura com dados fictícios. Com os caminhos e os textos alternativos cadastrados, capture um produto individualmente com `--from <url-demonstrativa> --demo-data --ready <seletor>`. Para um sandbox local, `--storage-state <arquivo-de-fixtures>` permite carregar dados fictícios no navegador. O modo em lote ignora produtos próprios.
