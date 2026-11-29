# Validação local do GTM — 29/11/2026

Escopo desta validação: checkout local NV Core, Next.js 16.3.4 / React 19. Contêiner **GTM-MNR39F27**. A implementação começou em 28/11 e a validação local foi concluída em 29/11 após a retomada da sessão. Commit, push e deploy foram autorizados posteriormente pelo responsável em 29/11; as configurações dos painéis Google não foram alteradas.

## Arquivos

Criados:

- `lib/google-tag.ts`: snippet recebido e inicialização de consentimento/GTM.
- `lib/tracking.ts`: eventos, parâmetros permitidos e push centralizado.
- `components/nv/tracking.tsx`: navegação SPA e classificação única de cliques.
- `scripts/verify-tracking.mjs`: verificações automatizadas de privacidade, bootstrap e SSR.
- `docs/TRACKING.md`: arquitetura, contratos, GA4, Ads, consentimento e procedimentos de validação.
- `docs/qa/tracking.md`: este relatório.
- `docs/qa/tracking-metrics.json`: inventário de tamanho dos artefatos e resposta pública do contêiner.

Modificados:

- `app/layout.tsx`: instalação única no head global e observador sem UI sob Suspense.
- `lib/analytics.ts`: preservação de `nv:analytics` e ponte filtrada para dataLayer.
- `components/nv/contact-form.tsx`: identificação do handler próprio e contexto seguro do produto selecionado.
- `components/nv/whatsapp-button.tsx`: exclusão do listener genérico para evitar duplicação.
- `components/nv/motion.tsx`: remoção apenas do listener antigo de CTA; animações preservadas.
- `package.json`: comando `verify:tracking`; nenhuma dependência adicionada.
- `README.md`: referência à integração e documentação.

Nenhum CSS, identidade, copy comercial, destino de contato ou lógica de envio foi alterado. A pasta preexistente `imagens-google/` foi preservada. O relatório histórico `docs/qa/automated.json` também foi preservado após executar os testes existentes.

## Verificações automatizadas

| Verificação                  | Resultado                                                                                                                                                                                                     |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `npm run lint`               | Aprovado, sem erros.                                                                                                                                                                                          |
| `npm run typecheck`          | Aprovado na implementação; rechecado na conclusão.                                                                                                                                                            |
| `npm run build` (Turbopack)  | Falha de subprocesso PostCSS em `refinements.css`, reproduzida antes da integração e também fora do sandbox.                                                                                                  |
| `npm run build -- --webpack` | Aprovado: compilação, TypeScript e pré-renderização das rotas. Build `T2TIT03g9om9m0GnbN_u0`.                                                                                                                 |
| `npm run verify`             | Aprovado: validação/formatação do WhatsApp, nove rotas SSR, títulos, metadata, sitemap, robots, 404 e contraste.                                                                                              |
| `npm run verify:tracking`    | Aprovado: snippet integral, ordem de consentimento, um loader em cada uma das nove rotas, eventos aprovados, filtro de PII, ponte legada, contexto limpo, execução sem window e isolamento de falhas de push. |
| `git diff --check`           | Sem erros de whitespace.                                                                                                                                                                                      |
| Contêiner público            | HTTP 200; `application/javascript`; 470.960 bytes descomprimidos.                                                                                                                                             |

Não foi alterado o bundler padrão do projeto para contornar a falha de ambiente; o parâmetro Webpack foi usado somente na compilação local. O servidor de validação foi vinculado apenas a `127.0.0.1`.

## Navegador e dataLayer

Desktop: Opera, viewport observado de aproximadamente 2.545 px de largura. Mobile: navegador integrado, viewport confirmado de **390 px** (configurado como 390 × 844).

Foi usado o build de produção em `127.0.0.1:5175`. Para observar o dataLayer pela API de logs restrita à aba, um proxy de QA em `127.0.0.1:5176` acrescentou exclusivamente diagnóstico ao console. Esse código está em `.tooling/tracking-qa/`, ignorado pelo Git e fora do bundle da aplicação. Não altera payloads, handlers ou layout comercial. O Tag Assistant foi conectado diretamente a 5175, sem esse proxy.

| Caso                           | Evidência / resultado                                                                                                                                   |
| ------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Instalação global              | Um único loader no head; snippet fornecido preservado; consentimento negado enfileirado antes do loader. Metadata continua presente.                    |
| Home → Solutions em desktop    | Um `cta_click` na origem, seguido de `nv_page_view` e `service_view` na página de soluções. Mesmo `performance.timeOrigin`, sem recarregar o documento. |
| Solutions → Contact em desktop | Um `contact_click` com `service_name=Software`, `button_location=hero`, `contact_method=form`; sem CTA comercial duplicado.                             |
| Formulário vazio em desktop    | Erros visíveis. Nenhum `whatsapp_click`, `generate_lead` ou `quote_request`.                                                                            |
| Formulário válido em desktop   | Um `whatsapp_click` com `button_location=contact_form`; zero `generate_lead`. Nenhum conteúdo dos campos no payload.                                    |
| Home → NV Med pelo menu mobile | `nv_page_view` e `service_view` para `/products/med`, com `service_name=NV Med`; documento mantido.                                                     |
| Contato pelo menu mobile       | Um `contact_click`, `button_location=mobile_menu`; sem CTA duplicado. Menu fecha e a navegação continua.                                                |
| Formulário vazio em mobile     | Feedback de validação visível; nenhum evento comercial.                                                                                                 |
| Formulário válido em mobile    | Um `whatsapp_click`, `button_location=contact_form`, `service_name=Software`; nenhum nome, e-mail ou texto da mensagem no dataLayer customizado.        |
| WhatsApp flutuante em mobile   | Um novo `whatsapp_click` com `button_location=floating_button`; contexto do formulário anterior limpo (`service_name=null`).                            |
| Voltar e avançar em mobile     | Sequência de páginas `/`, `/contact`, `/`, `/contact`; mesmo timeOrigin e uma única tag.                                                                |
| UTMs/GCLID sintéticos          | URL de entrada preservada; custom events usam `page_location` sem query e sem fragmento. O contêiner consegue ler a URL original.                       |
| GSAP e console                 | GSAP ativo na home desktop, oito triggers observados; nenhum erro ou warning de console nos fluxos inspecionados.                                       |

Os dados usados foram sintéticos (`QA Tracking`, `qa@example.invalid` e mensagens explicitamente identificadas como teste). Os cliques abriram a preparação do WhatsApp; **nenhuma mensagem foi confirmada/enviada**.

`email_click` e `phone_click` estão preparados para links futuros. `quote_request` e `generate_lead` estão disponíveis na API, sem disparos artificiais: o site atual não tem ação explícita de orçamento nem envio de formulário confirmado por backend.

## Google Tag Assistant

Conectado diretamente a `http://127.0.0.1:5175/` em 29/11. A interface mostrou **“1 Tag do Google encontrada”**, com **GTM-MNR39F27**, origem **“Snippet da gtm.js na página”** e destino Google Ads já vinculado ao contêiner remoto. O console do Tag Assistant indicou zero mensagens.

A inspeção detalhada de tags/destinos ficou limitada pela mensagem de falta de acesso ao contêiner. Nenhum login, permissão, vínculo de destino ou configuração de conversão foi alterado. É necessário que um administrador valide as tags, consent checks e acionadores com acesso ao GTM. Detecção do contêiner não comprova o registro de conversões nem a configuração do GA4.

Uma tentativa anterior de leitura da janela inteira do Opera foi recusada pela revisão automática por poder incluir conteúdo privado de outras abas. O diagnóstico foi concluído por APIs restritas às abas de teste, sem contornar a restrição.

## Desempenho e limites

- Loader assíncrono, uma única inclusão por documento; navegações SPA não reinstalam o script.
- Nenhuma biblioteca de analytics ou dependência npm foi adicionada. A medição usa um observador de rotas e um listener global de cliques, com cleanup.
- O script remoto observado tem **470.960 bytes descomprimidos**. Ele já carrega configuração Ads e pode iniciar requisições adicionais. Esse custo depende do conteúdo publicado no Google, mesmo que o código do site permaneça igual.
- O inventário de chunks/HTML está em `tracking-metrics.json`. Os chunks contêm outros componentes compartilhados: seus tamanhos não representam o incremento exclusivo do tracking. Bytes descomprimidos também não representam a transferência comprimida na rede.
- Não houve medição comparável de Lighthouse/Core Web Vitals antes e depois. Portanto, não se afirma impacto zero nem melhoria de pontuação. Não houve falha funcional ou de animação nos fluxos inspecionados.

## Pendências externas

1. Configurar/revisar o destino GA4 e os acionadores no GTM, sem duplicar a configuração remota já existente.
2. Para o modelo manual documentado, desativar pageviews automáticos de inicialização e histórico no GA4 e usar `nv_page_view` como único acionador do `page_view` manual. Evitar também duplicações por medições automáticas de cliques/formulários.
3. Definir a conversão comercial e inserir somente IDs/rótulos reais do Ads no painel. Não contar uma abertura de WhatsApp como lead entregue; evitar tag direta e importação GA4 primárias para o mesmo resultado.
4. Implementar CMP/consentimento e publicar política de privacidade adequada. Os quatro defaults negados já estão preparados; não há concessão automática nem mecanismo completo de consentimento nesta entrega.
5. Auditar tags remotas para não coletar dados de formulário/URL do WhatsApp. A allowlist do site protege os eventos customizados; não controla tags que o administrador configurar para ler o DOM diretamente.
6. Validar atribuição, consentimento e destinos com acesso administrativo. Não foi inspecionada eventual CSP aplicada pelo host; os headers de segurança do projeto permanecem iguais.
