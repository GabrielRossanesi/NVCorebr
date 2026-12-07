# Identidade visual do ecossistema NV

| Marca | Cor de identificação |
| --- | --- |
| NV Core | Azul elétrico `#1455FF` |
| NV Hub | Violeta `#7950FF` |
| NV Med | Verde turquesa `#00C9B7` |

As três marcas usam o mesmo monograma. Azul-marinho `#08142D` e branco
`#FFFFFF` são as bases comuns. NV Solutions mantém a identidade de serviços
existente no site institucional.

## Arquivos por marca

- `horizontal-*.svg` e `vertical-*.svg` contêm o monograma, o nome e o descritor.
- `lockup-*.svg` omite o descritor para navegação e áreas compactas.
- `symbol-*.svg` contém apenas o monograma. `wordmark-*.svg` contém apenas o nome.
- `*-light.svg` tem arte clara para superfícies escuras. `*-dark.svg` tem arte escura para superfícies claras.
- `*-mono-white.svg` e `*-mono-dark.svg` são as versões em uma cor.
- `favicon.svg` e `favicon.ico` atendem navegadores. O ICO contém 16, 32 e 48 px.
- `icon-180.png`, `icon-192.png`, `icon-512.png` e `icon-maskable-512.png` atendem atalhos e instalação.
- `social-square.svg` e `social-square.png` são as artes quadradas de 1080 × 1080.
- `og-v3.jpg` é a arte de compartilhamento de 1200 × 630.

Os nomes foram redesenhados com curvas Bézier a partir da referência aprovada.
Os descritores usam contornos da fonte Manrope, distribuída sob a licença OFL.
Use o monograma ou a assinatura compacta em espaços reduzidos. Mantenha a
proporção original, a margem de respiro e a combinação de cores da variante.

## Fonte dos vetores

`lib/brand-identity.json` contém as curvas e os tokens. Execute
`node scripts/generate-brand.mjs` no site institucional para exportar SVGs,
ICOs e imagens a partir dessa fonte. Hub e Med versionam seus próprios vetores
e arquivos de distribuição.
