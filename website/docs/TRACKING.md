# Tracking — NV Core

Implementação iniciada em 28/11/2026 e validação local concluída em 29/11/2026. Contêiner: **GTM-MNR39F27**. Commit, push e deploy autorizados pelo responsável em 29/11/2026, após a entrega local. As configurações dos painéis Google permanecem fora deste escopo.

## Arquitetura

- Next.js 16.3.4 / React 19, App Router. `app/layout.tsx` é o único ponto de instalação, compartilhado pelas nove rotas públicas e pela página 404.
- `lib/google-tag.ts` contém o snippet recebido, **sem alterações no seu conteúdo**, com exatamente um loader assíncrono. O `<head>` é emitido pelo layout global; o bloco de medição precede metadata, CSS e scripts da aplicação.
- Um pequeno preâmbulo de Consent Mode v2 fica antes do snippet para colocar os quatro estados `denied` na fila **antes do carregamento externo e de `gtag('js')`**. Ele não define outra função `gtag` nem carrega outro script remoto.
- Após o snippet, um único `gtm.start` / `gtm.js` completa a inicialização do ciclo de vida do GTM, ausente no código recebido. Não adicionar o instalador padrão do GTM, outro loader `gtag.js` ou um segundo componente de Analytics.
- `components/nv/tracking.tsx`, montado uma vez sob `Suspense`, observa `usePathname` e `useSearchParams`. Emite `nv_page_view` na entrada e nas mudanças de pathname/query, inclusive voltar/avançar. Reexecuções do mesmo efeito são deduplicadas; fragmentos de uma mesma página não geram pageviews.
- Um listener global de clique classifica cada link uma única vez, com prioridade: e-mail, telefone, WhatsApp, contato, CTA genérico. Também cobre links em portais do menu mobile. O formulário validado e o botão flutuante possuem handlers próprios, explicitamente excluídos desse listener.
- `lib/analytics.ts` preserva o contrato local `nv:analytics` e os antigos eventos locais. `whatsapp_open` é traduzido em um único `whatsapp_click`. `navigation`, `product_view`, `solution_view`, `product_cta` e `contact_start` continuam locais, sem tags Google associadas automaticamente.
- `lib/tracking.ts` centraliza `window.dataLayer.push()`, tipos e listas permitidas. Falhas no push não interrompem ações comerciais. Campos opcionais são enviados como `null` quando ausentes, limpando valores persistidos pelo modelo de dados do GTM.
- A observação genérica de CTA foi retirada de `Motion`; timelines, imports GSAP, ScrollTrigger, foco e restauração de scroll permanecem iguais. Medição não depende de animações habilitadas.

Não havia outra integração Google no código ativo. Na validação, o contêiner remoto respondeu HTTP 200 e carregou uma configuração de Google Ads já existente no próprio contêiner; nenhum ID Ads foi acrescentado ao repositório. A publicação futura desse contêiner pode mudar seu comportamento independentemente do site.

## Eventos e limites comerciais

| Evento           | Situação e disparo                                                                                                                                                                       |
| ---------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `nv_page_view`   | Entrada e transições SPA; evento interno para configurar `page_view` no GA4.                                                                                                             |
| `service_view`   | Entrada na rota `/solutions` ou em `/products/hub` ou `/products/med`. Não significa que cada seção tenha sido lida.                                                      |
| `whatsapp_click` | Botão flutuante; formulário somente após validação bem-sucedida; links futuros de WhatsApp. Significa intenção/abertura, sem confirmação de mensagem entregue.                           |
| `contact_click`  | Links internos para `/contact`, incluindo menu, header, rodapé e CTAs de produtos/serviços.                                                                                              |
| `cta_click`      | Demais links `.button` / `.text-link`, excluindo os contatos específicos acima.                                                                                                          |
| `email_click`    | Preparado no listener para links `mailto:`. Não existem links desse tipo no site atual. Nunca envia o endereço.                                                                          |
| `phone_click`    | Preparado no listener para links `tel:`. Não existem links desse tipo no site atual. Nunca envia o número.                                                                               |
| `quote_request`  | Disponível na API central. Não há ação explícita de orçamento no site atual; entrar em contato não é classificado como orçamento. Instrumentar apenas quando houver essa ação comercial. |
| `generate_lead`  | Disponível na API central, **sem disparo no formulário atual**. O formulário somente abre uma mensagem no WhatsApp, sem backend ou confirmação de envio.                                 |

Não associar `generate_lead` ao evento nativo `submit`, clique no formulário, validação local, abertura do WhatsApp ou clique de contato. Ao implementar um envio real, chamar a API apenas após confirmação de sucesso do servidor, uma vez por solicitação aceita, com proteção contra clique duplo/retry. Respostas de validação, erros HTTP, timeouts e falhas de transporte não são sucesso. Não colocar identificadores do usuário na chave de deduplicação nem nos parâmetros enviados ao Google.

Exemplo para uma funcionalidade futura que **já tenha confirmado sucesso**:

```ts
import { pushTrackingEvent } from "@/lib/tracking";

// No callback de sucesso confirmado; deduplicar a solicitação no fluxo comercial.
pushTrackingEvent("generate_lead", {
  button_location: "contact_form",
  contact_method: "form",
  service_name: "Software",
});
```

O site emite um evento comercial específico por clique. Eventos de navegação e visualização não devem ser cadastrados como conversões do mesmo clique. Cliques intencionais posteriores continuam sendo ações novas; a aplicação não bloqueia contatos repetidos.

## Parâmetros e privacidade

| Parâmetro         | Conteúdo                                                                                                                                                                              |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `page_path`       | Pathname de uma das nove rotas públicas; `/404` para qualquer rota desconhecida. Sem query ou fragmento.                                                                              |
| `page_title`      | Título público fixo da rota, correspondente à metadata. Não lê texto do visitante nem depende do momento da atualização do título no SPA. Atualizar o catálogo ao alterar a metadata. |
| `page_location`   | Origem atual + `page_path`, sem query ou fragmento; usar esta variável nas tags GA4.                                                                                                  |
| `service_name`    | `NV Solutions`, `NV Hub`, `NV Med`, `Software`, `CRM / ERP`, `Web`, `Landing pages`, `ERP`, `APIs`, `APIs & integrações`, `Automações`, `Ideia de produto`; `null` quando indisponível.                     |
| `button_location` | `header`, `mobile_menu`, `footer`, `hero`, `closing`, `content`, `floating_button`, `contact_form`; `null` em visualizações.                                                          |
| `contact_method`  | `whatsapp`, `email`, `phone`, `form` ou `null`. `form` nos links de contato indica o destino, sem afirmar envio.                                                                      |

O helper aceita somente os eventos conhecidos e filtra os valores dos parâmetros. Não envia nome, CPF, telefone, e-mail, empresa, texto dos botões, valores de inputs, mensagem, URL de destino, `Click URL`, referrer completo ou query string. O URL do WhatsApp contém os dados necessários para o visitante revisar a mensagem, como já acontecia antes; **esse href não pode ser enviado ao Google**.

As URLs e os links existentes não são reescritos. UTMs, GCLID e outros parâmetros presentes na URL de entrada permanecem disponíveis ao contêiner no carregamento. Não são copiados para o payload customizado, cookies ou localStorage, nem propagados indiscriminadamente a outros links. Continuidade de atribuição após consentimento depende da configuração dos destinos/Conversion Linker e de suas políticas. Nunca colocar dados pessoais em UTMs. Não é possível garantir atribuição persistente com armazenamento negado.

O filtro protege os eventos da aplicação. Tags remotas, medições automáticas e variáveis DOM podem coletar informações por conta própria: revisar no GTM/GA4 antes de ativá-las. Não configurar variáveis que leiam formulário, texto livre ou URL completa do WhatsApp. Manter Enhanced Conversions/coleta de dados fornecidos pelo usuário desativadas neste escopo.

## Configuração do GTM e GA4

1. Abrir o contêiner **GTM-MNR39F27** e inventariar as tags e destinos já existentes. Reutilizar a configuração aprovada; não instalar outra tag no site.
2. Criar variáveis da camada de dados (versão 2) para `page_path`, `page_title`, `page_location`, `service_name`, `button_location`, `contact_method`. Não usar variáveis automáticas de URL/DOM com texto livre.
3. Configurar consentimento com template CMP/Consent Initialization e APIs de consentimento do GTM. Respeitar os defaults negados do site; nunca trocar para `granted` automaticamente.
4. Para o GA4, usar somente o ID real que o responsável fornecer. Configurar uma única Google tag, com `send_page_view: false`. Definir parâmetros de página a partir das variáveis sanitizadas; a tag inicial não deve enviar uma visualização extra.
5. No fluxo Web do GA4, em Medição otimizada → Visualizações de página → configurações avançadas, **desativar mudanças de página com base em eventos do histórico**. `send_page_view: false` sozinho não desativa esse mecanismo.
6. Criar acionador de **Evento personalizado** com nome exato `nv_page_view`. Criar uma tag GA4 de evento com nome de saída `page_view`, incluindo `page_location`, `page_title` e `page_path`. Garantir que a Google tag esteja inicializada antes desse evento, sem reinicializá-la em cada rota. Se usar sequenciamento, fazê-lo na tag `page_view`; não anexar um segundo acionador History Change.
7. Criar acionadores de Evento personalizado para os eventos comerciais que forem aprovados. Nas tags GA4, usar o mesmo nome de evento, mapeando apenas os parâmetros da tabela. Evitar uma tag genérica que também envie `nv_page_view` como outro evento GA4 de página.
8. Não criar acionadores adicionais de All Link Clicks/Form Submission para as mesmas ações. **Desativar medições automáticas de cliques externos e interações de formulário** que possam capturar o href do WhatsApp ou duplicar os eventos customizados. Revisar redação de dados no GA4, incluindo e-mails e parâmetros de URL sensíveis, como defesa adicional.
9. Visualizações automáticas podem ser escolhidas como estratégia alternativa pelo responsável pelo GA4, mas, nesse caso, não ativar a tag manual ligada a `nv_page_view`. A configuração recomendada aqui é manual, para usar URLs sanitizadas e evitar eventos gerados por `history.replaceState` da restauração de scroll.
10. Validar no Preview/Tag Assistant e no DebugView antes de publicar qualquer alteração. Nenhum destino GA4 foi inventado ou configurado localmente.

Referências: [SPA no GA4](https://developers.google.com/analytics/devguides/collection/ga4/single-page-applications), [visualizações manuais e duplicação](https://developers.google.com/analytics/devguides/collection/ga4/views).

## Conversões no Google Ads

1. Escolher com a equipe comercial o significado de conversão. Um clique no WhatsApp é uma intenção de contato; não deve ser apresentado como lead recebido ou venda.
2. Criar/usar uma ação real no Google Ads e copiar **o ID e o rótulo reais** para a tag de conversão no GTM. Nenhum valor foi inventado neste projeto.
3. Vincular o acionador de Evento personalizado apropriado, normalmente `whatsapp_click` se essa intenção for a conversão escolhida. Não ativar `generate_lead` enquanto não houver envio confirmado, nem `quote_request` enquanto não existir essa funcionalidade.
4. Usar Conversion Linker/recursos equivalentes já existentes na configuração Google, sem duplicá-los e respeitando `ad_storage`, `ad_user_data` e `ad_personalization`. Confirmar captura de GCLID e atribuição após escolha válida do usuário.
5. Para leads, avaliar contagem **Uma** por interação de anúncio e manter microconversões como secundárias quando apropriado. Não somar clique de contato, CTA e abertura do WhatsApp como três conversões primárias da mesma ação.
6. Escolher **tag direta do Ads ou importação do evento principal do GA4** como fonte primária para cada resultado; não contar as duas fontes como duas conversões primárias.
7. Não preencher valor/moeda ou receita estimada sem definição comercial. Não enviar dados do formulário nem ativar Enhanced Conversions neste escopo.

## LGPD, consentimento e segurança — pendências

Não foram encontrados CMP/banner de cookies ou política de privacidade nas rotas e componentes ativos. O consentimento inicialmente negado é uma proteção técnica parcial, **não representa consentimento obtido nem uma implementação completa de LGPD**.

Antes de ativar medição/conversões em produção:

- Implementar mecanismo de consentimento adequado, com aceitar, recusar, escolher categorias e revogar; registrar/restaurar escolhas válidas sem conceder autorização automaticamente.
- Integrar CMP ao Consent Mode v2. Em GTM, usar as APIs `setDefaultConsentState`/`updateConsentState` por template de consentimento; verificar a ordem de Consent Initialization. Os quatro estados negados já estão preparados no site, mas não há caminho de concessão nesta entrega.
- Definir com os responsáveis se a operação será básica (bloqueio de tags até a escolha) ou avançada. **O loader solicitado carrega imediatamente**; modo negado pode permitir pings sem cookies. Não equivale a bloquear todo tráfego Google.
- Publicar/revisar a política informando finalidades, categorias, fornecedores, retenção, direitos e canais. Não foi alterada a copy do site para inventar uma política jurídica.
- Auditar todas as tags do contêiner, inclusive a configuração Ads observada no teste, consent checks, medições automáticas e URLs enviadas. Confirmar que nenhum dado do formulário sai para o Google.
- Não usar variáveis de dados pessoais, User-ID, Enhanced Conversions ou captura DOM indiscriminada.

Os headers de segurança de `next.config.ts` foram preservados. Não existe CSP declarada no código ativo; uma CSP adicional no host não foi alterada nem validada por esta entrega local. Caso seja adicionada, usar nonce/hash para os blocos inline e permitir somente os domínios necessários às tags aprovadas. Não liberar `unsafe-inline`, curingas ou remover diretivas para contornar um bloqueio.

Referências: [Consent Mode e ordem dos comandos](https://developers.google.com/tag-platform/security/guides/consent), [diagnóstico de consentimento](https://developers.google.com/tag-platform/security/guides/consent-debugging).

## Testes reproduzíveis

```powershell
npm run lint
npm run typecheck
npm run build
npm start
# Em outro terminal, com a prévia local em execução:
$env:QA_ORIGIN = "http://127.0.0.1:5175"
npm run verify
npm run verify:tracking
```

O build padrão Turbopack apresentou falha de criação do subprocesso PostCSS em `refinements.css`, inclusive antes da integração e fora do sandbox. A alternativa oficial `npm run build -- --webpack` compilou com sucesso; nenhum arquivo de configuração foi modificado para trocar o bundler permanentemente. `verify` escreve seu relatório em `docs/qa/automated.json`; nesta execução o relatório histórico foi preservado.

`verify:tracking` executa o código TypeScript real para verificar allowlist, bloqueio de dados pessoais e parâmetros desconhecidos, rotas desconhecidas, limpeza de contexto, preservação dos eventos locais, um único evento WhatsApp, execução sem `window`, falha de fornecedor, snippet exato, consentimento antes do loader e uma única tag nas nove rotas SSR. Não envia mensagens.

Checklist de navegador (desktop e mobile):

1. Em Elements, confirmar um `<script async src="https://www.googletagmanager.com/gtm.js?id=GTM-MNR39F27">` e o preâmbulo de consentimento antes dele. Em Network, confirmar carregamento sem reinserção a cada navegação. Bloqueadores/extensões podem impedir a medição.
2. No console local, filtrar `window.dataLayer` por objetos com `event`. Conferir `nv_page_view`, paths/títulos corretos e `service_view` somente nas rotas previstas. Eventos internos `gtm.*` são normais, não são loaders duplicados.
3. Navegar com Next/Link, menu mobile, voltar/avançar e âncoras; confirmar que não houve novo documento e que o contêiner não foi reinstalado. Fragmentos não devem duplicar páginas.
4. Testar CTA genérico, contato em header/rodapé/menu e o WhatsApp flutuante. Cada clique recebe apenas sua categoria específica.
5. Formulário vazio, e-mail inválido e mensagem curta: erros visíveis, sem evento comercial. Formulário válido com dados sintéticos: exatamente `whatsapp_click`, sem `generate_lead`. Não confirmar envio no WhatsApp.
6. Confirmar que nome/e-mail/mensagem não aparecem nos payloads nem nos parâmetros das tags Google. Não enviar URLs de WhatsApp para o Google.
7. Entrada com UTMs/GCLID sintéticos: URL preservada; payload customizado sem query. Após configurar destinos/consentimento, conferir atribuição no Google.
8. No GTM Preview, conectar a URL local com servidor ativo. Usar Tag Assistant para conferir consentimento negado antes das tags, acionadores, consent updates futuros e uma única tag GA4 por evento. Conferir DebugView e diagnósticos do Ads com os destinos reais.

## Resultado desta entrega

Os resultados finais, medidas e limitações de execução constam em `docs/qa/tracking.md`. Verificação local não comprova atribuição, registro de conversões ou conformidade das configurações que ainda dependem dos painéis Google e da CMP.
