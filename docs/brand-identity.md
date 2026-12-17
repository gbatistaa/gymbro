# Gymbro — Identidade visual e style guide

Fonte de verdade visual e de experiência para o PWA Gymbro. Independente de framework: cores,
tipografia, comportamento e navegação devem ser implementados com os recursos do stack web escolhido.

Última atualização (dez/2026): redesign "Ferro & Brasa" — superfícies em camadas e cards no lugar
de réguas, cores fixas por métrica, raios contidos sem bordas e movimento de entrada. O laranja industrial
(`#FF5500`) continua sendo a única cor de ação. Racional e referências em `docs/redesign-plan.md`.

---

## 0. O produto em uma frase

> O caderno de treino de quem já treina: registra carga, série e volume sem atrito e devolve a
> próxima decisão de progressão.

O valor está no número correto na hora certa. A interface pode ter mais presença visual, mas nunca
à custa de clareza, velocidade ou confiança. Sem motivação genérica, confete ou decoração que
compita com os dados.

---

## 1. Posicionamento

| Dimensão | Decisão |
| --- | --- |
| Usuário central | Intermediário, 1 a 3 anos de treino; conhece PR, volume e deload. |
| Sensação | Ferramenta séria, precisa e confiável, com energia visual controlada. |
| Plataforma | PWA web, mobile-first, escuro no MVP. Tema claro futuro terá paleta própria. |
| Marca | Gymbro, wordmark tipográfico. |
| Idioma e unidade | PT-BR, kg, decimal com vírgula (`42,5 kg`). |
| Navegação autenticada | Início, Treinar, Progresso, Perfil. Barra inferior no mobile; sidebar fixa a partir de 960px. |

### Contexto de uso

Uso durante o treino, muitas vezes com uma mão livre, dedo suado, luz forte e sinal instável. Toques
desnecessários e números ambíguos são erros de experiência, não detalhes estéticos. A interface
deve ser legível, responsiva, tolerante a conexão instável e rápida de operar.

### Não fazer

- Âmbar/amarelo pastel como cor de ação (a ação é laranja industrial saturado), verde `emerald`/`green-400`
  do Tailwind, gradiente roxo ou texto em gradiente.
- Cinzas com matiz (esverdeado, azulado): os neutros são grafite/ferro, sem tint.
- Dados soltos no canvas separados por réguas de ponta a ponta (o visual de planilha que este redesign
  removeu). Réguas só existem *dentro* de um card, entre linhas de um grupo.
- Copy motivacional (“supere seus limites”, “desbloqueie”, “transforme-se”).
- Gamificação, confete ou ilustração de atleta como recompensa ou conteúdo principal.
- Animação em loop (pulso, brilho que respira, anel girando) fora de spinner de carregamento.
- Emoji como ícone; ícone sem rótulo em ação destrutiva; formulários sem labels visíveis.
- Usar laranja e azul de forma intercambiável para comunicar o mesmo estado; usar uma cor de métrica
  para outra métrica.

---

## 2. Direção visual

### Style guide: painel de instrumentos

Referências: WHOOP (um número dominante por bloco, cor = significado), Apple Fitness (grupos em card,
cabeçalhos grandes, cores fixas por métrica), Hevy/Strong (ficha como pilha de cards de exercício),
Strava e Zepp (dashboard modular em cards). O Gymbro combina isso com a seriedade de um caderno de
treino: o número certo, grande e legível, com cor que diz o que ele é.

- **Superfícies em camadas:** `canvas` (fundo) → `surface` (card) → `raised` (campo, tile interno,
  botão secundário) → `overlay` (hover, indicador de aba). A diferença de luminosidade separa os
  blocos. Componentes não têm borda de 1px nem outline com mouse/toque.
- **Card como unidade:** toda seção de dados vive num card de raio 16px. Listas são *grupos*: um card
  com linhas separadas por fios finos recuados, como uma lista do iOS.
- **Cor com significado:** cada métrica tem uma cor fixa (§4) usada no ícone do tile, no gráfico e no
  brilho discreto do canto do card. Laranja continua reservado para ação, progresso e destaque.
- **Destaque:** um card de ação por tela pode receber tinta de accent (ex.: “Próxima ficha”). O resto
  se hierarquiza por tamanho de número, peso e espaço.
- **Forma:** raio contido e padronizado: 4px badge, 8px controle/chip/aba, 12px card, 16px modal.
- **Materiais:** barras de navegação são translúcidas (`backdrop-filter`) com o conteúdo rolando por
  baixo. Respeitar `prefers-reduced-transparency` com superfície opaca.
- **Ícones:** Lucide, traço 1.75–2px. Ícones de métrica ficam num círculo tingido com 16% da cor.

### Dials por contexto

| Contexto | Variação | Movimento | Densidade |
| --- | --- | --- | --- |
| Entrar / criar conta | Média | Baixa | Baixa |
| Treino ao vivo / PR | Alta, concentrada no número ativo | Média | Alta |
| Início / Progresso | Média: tiles coloridos e gráficos | Média na entrada | Média |
| Fichas / perfil | Baixa | Baixa | Média |

---

## 3. Elemento-assinatura: tile de métrica

1. **Número primeiro.** O valor é o maior texto do bloco (`--text-xl` em 2 colunas, `--text-lg` em 3),
   em Plus Jakarta Sans 600, `tabular-nums`, tracking `-0.02em`; a unidade vem menor e apagada.
2. **Cor = métrica.** Ícone em círculo tingido + brilho de 9% no canto superior direito do card.
3. **Contexto embaixo.** Comparação ou explicação curta em `--text-xs`, `textMuted`; progresso em accent.
4. **Grupo de linhas.** Listas (recordes, treinos, dados da conta) são cards com linhas de 64–68px, ícone
   à esquerda em quadrado tingido de 36px, título 600 e meta em `textMuted`.
5. **Estado vazio vivo.** Ícone do assunto no centro de três anéis concêntricos que se abrem uma vez.

---

## 4. Cor

### Paleta escura (MVP)

| Token | Hex | Uso |
| --- | --- | --- |
| `canvas` | `#08080A` | Fundo principal: preto anilha, neutro e sem matiz. |
| `surface` | `#141418` | Card, sidebar, modal: a primeira camada sobre o canvas. |
| `raised` | `#1C1C22` | Campos, tiles internos, botão secundário. |
| `overlay` | `#26262D` | Hover/pressionado sobre `raised`, indicador de aba, menu. |
| `border` | `transparent` | Sem contorno: as camadas separam os componentes. |
| `rule` | `rgb(255 255 255 / 0.06)` | Divisória entre linhas *dentro* de um grupo. |
| `borderStrong` | `#71717A` | Foco visível, hover e contorno funcional. |
| `textMuted` | `#8E8E99` | Metadados, timestamps, unidades e contexto de métrica. |
| `textSecondary` | `#C8C8D0` | Unidades (`kg`, `reps`) e corpo secundário. |
| `textPrimary` | `#F4F4F5` | Branco giz: texto e números principais. |
| `accent` | `#FF5500` | Laranja industrial: CTA primário, série concluída, semana atual, indicador ativo. |
| `accentPressed` | `#E04800` | Acento em `:hover` / `:active`. |
| `accentTint` | `#261208` | Realce sutil de superfície ativa ou linha em progresso. |
| `info` | `#529DFF` | Azul técnico: links, deltas informativos, telemetria e navegação contextual. |
| `infoTint` | `#0E1A2E` | Fundo discreto para conteúdo informativo. |
| `danger` | `#EF4444` | Erro, exclusão e ação destrutiva; nunca decorativo, sempre com ícone/texto. |
| `onAccent` | `#09090B` | Texto/ícone escuro sobre o acento laranja. |

Papéis são semânticos: laranja significa ação/progresso; azul significa informação/link. O azul não
substitui o laranja em botões primários ou séries concluídas. Vermelho é reservado para erro ou
destruição. Laranja (`#FF5500`) e vermelho (`#EF4444`) são próximos em matiz: estados de erro nunca
dependem só da cor — sempre levam ícone e texto. Não depender só da cor para comunicar estados.

Contraste deve ser verificado para cada par real de texto/fundo conforme WCAG AA: 4,5:1 para texto
normal e 3:1 para texto grande e elementos gráficos relevantes. `rule` e bordas decorativas não
precisam funcionar como texto. Não declarar contraste aprovado sem medir o par em uso.

#### Pares de contraste medidos (WCAG 2.x, luminância relativa)

| Primeiro plano | `canvas` | `surface` | `raised` | Uso permitido |
| --- | --- | --- | --- | --- |
| `textPrimary` `#F4F4F5` | 18,21 | 16,72 | 15,43 | Qualquer texto |
| `textSecondary` `#C8C8D0` | 12,03 | 11,05 | 10,20 | Qualquer texto |
| `textMuted` `#8E8E99` | 6,17 | 5,67 | 5,23 | Texto normal (AA) |
| `accent` `#FF5500` | 6,24 | 5,73 | 5,29 | Texto normal, ícones e controles (AA) |
| `info` `#529DFF` | 7,27 | 6,67 | 6,16 | Texto normal (AA) |
| `danger` `#EF4444` | 5,32 | 4,88 | 4,51 | Texto normal (AA) |
| `borderStrong` `#71717A` | ≈4,1 | ≈3,8 | ≈3,5 | Contorno de controle/foco (≥ 3:1); não usar como texto |

### Cores de métrica

Cada número do app tem uma cor fixa, igual em tile, gráfico e ícone. Identificam o dado; nunca
comunicam estado sozinhas (sempre acompanham rótulo).

| Token | Hex | Métrica | `canvas` / `surface` / `raised` |
| --- | --- | --- | --- |
| `metric-workouts` | `= accent` | Treinos, sessões | 6,24 / 5,73 / 5,29 |
| `metric-volume` | `#2EC4D6` | Volume, carga total | 9,51 / 8,73 / 8,06 |
| `metric-streak` | `#A98BFF` | Sequência, frequência | 7,46 / 6,85 / 6,32 |
| `metric-body` | `#4FD08B` | Peso e composição corporal | 10,22 / 9,39 / 8,66 |
| `metric-record` | `#F5C542` | Recordes pessoais (PR) | 12,34 / 11,33 / 10,45 |

| Par | Razão | Observação |
| --- | --- | --- |
| `onAccent` `#09090B` sobre `accent` | 6,21 | Escolhido: maior contraste que branco (3,21) |
| `onAccent` sobre `accentPressed` | 4,83 | AA para texto normal |
| `accent` sobre `accentTint` | 5,59 | AA para texto normal |
| `info` sobre `infoTint` | 6,32 | AA para texto normal |

### Cores de identificação (músculos e fichas)

Cores de identificação são índices rápidos, nunca estado: aparecem como ponto de 8px, borda de chip
ou régua curta, sempre ao lado do nome. Nada de paleta arco-íris (linha `-400` do Tailwind).

**Grupos musculares — 4 famílias biomecânicas** (`web/src/features/exercises/muscle-groups.ts`). A cor
indica o padrão de movimento, não o músculo; tons contidos e afastados do acento, do erro e do azul
de link (ΔE ≥ 27 de cada um).

| Família | Hex | Grupos | Contraste `canvas` / `raised` |
| --- | --- | --- | --- |
| Empurrar (cobre) | `#C98A4B` | Peito, Ombro, Tríceps | 6,84 / 5,96 |
| Puxar (aço) | `#6F93C0` | Costas, Bíceps, Antebraço | 6,26 / 5,46 |
| Inferiores (terracota) | `#C4685C` | Quadríceps, Posterior, Glúteos, Panturrilha | 5,19 / 4,52 |
| Core e outros (titânio) | `#9494A1` | Abdômen e músculos fora do catálogo | 6,64 / 5,79 |

**Fichas — presets de anilhas calibradas** (`web/src/features/train/plan-color-picker.tsx`), em
swatches de 44×44px com raio `6px`. Qualquer outra cor pode ser escolhida no seletor personalizado.

| Preset | Hex | Contraste `canvas` / `raised` |
| --- | --- | --- |
| Laranja industrial | `#FF5500` | 6,21 / 5,41 |
| Vermelho 25 kg | `#E5484D` | 5,08 / 4,43 |
| Azul 20 kg | `#3B82F6` | 5,41 / 4,71 |
| Amarelo 15 kg | `#EAB308` | 10,37 / 9,04 |
| Branco giz | `#E4E4E7` | 15,68 / 13,66 |
| Grafite aço | `#71717A` | 4,12 / 3,59 |

Como gráfico (ponto, borda) todas passam de 3:1. Quando a cor também pinta texto (chip de músculo
selecionado), o par fica acima de 4,5:1 sobre `canvas`.

### Tema claro (futuro)

Será uma paleta própria, com fundo de papel e tinta escura. Não inverter os tokens da paleta escura;
revalidar contraste e estados antes de disponibilizar.

---

## 5. Tipografia

**Exatamente dois motores tipográficos** (`--font-sans` e `--font-mono`), servidos via `next/font`
com pesos `400`, `500` e `600`. Nenhuma terceira família.

- **Plus Jakarta Sans — tudo o que se lê de relance:** títulos, números de destaque (tiles, gráficos,
  cabeçalhos de série), navegação, botões e mensagens. Números sempre com `tabular-nums`.
- **IBM Plex Mono — anotação técnica pequena:** prescrição (`3 × 10 · 40 kg`), progressão e campos
  de registro de série. Não usar mono para títulos de seção nem em caixa alta espaçada.

### Escala de 7 degraus

Todo `font-size` usa um token `--text-*`; nenhum tamanho avulso em px nos CSS modules. Linhas fixas
usam o `--leading-*` do mesmo degrau.

| Token | Tamanho / linha | Uso |
| --- | --- | --- |
| `--text-xs` | 12 / 16 | Timestamps, badges, eixos de gráfico, contexto de tile. Menor tamanho permitido. |
| `--text-sm` | 13 / 18 | Metadados secundários, legendas de ajuda, unidades auxiliares. |
| `--text-base` | 15 / 22 | Texto padrão, nomes de exercício, botões. |
| `--text-md` | 18 / 24 | Títulos de ficha, modais e seções internas. |
| `--text-lg` | 22 / 28 | Métricas de destaque em strips/KPIs e próxima ficha. |
| `--text-xl` | 32 / 36 | Título da página (`PageHeader`) e número de tile em 2 colunas. |
| `--text-numeral` | 56 / 56 | Numeral de edição ativa no treino ao vivo. |

Exceção: `--text-input` (`16px`) é obrigatório em `<input>`, `<select>` e `<textarea>` para evitar o
auto-zoom do iOS Safari.

No registro de treino, o numeral dominante é a carga do exercício em foco (`--text-numeral`, que
encolhe até `--text-xl` em 320px), entre botões `-` / `+` de 48×48px; séries e reps usam
`--text-xl`. Todos aceitam digitação direta, com vírgula decimal (`42,5`).

Tracking dos numerais: `-0.02em`; corpo: `0`. Peso máximo `600` (`650`/`700` proibidos), sem itálico. Alinhar número e
unidade pela linha de base (`42,5` + `kg`). Decimal com vírgula; milhar com ponto (`12.480 kg`).
Texto corrido deve ter medida confortável, idealmente até 68 caracteres por linha.

### Marca

`GYMBRO` em Plus Jakarta Sans SemiBold, caixa alta, tracking `-0.02em`, cor `textPrimary`; sem mascote ou
ponto final. Ícone PWA: letra `G` tipográfica em `accent` sobre `canvas`, com respiro amplo. Não
reintroduzir o âmbar.

---

## 6. Layout, espaçamento e forma

### Espaçamento

Escala base 4: `2, 4, 8, 12, 16, 20, 24, 32, 40, 48, 64`. Gutter lateral de 20px no mobile, 32px
em telas maiores; conteúdo com largura máxima de 640px nas telas de leitura/formulário. Alvos de
toque com pelo menos 48×48px e espaçamento suficiente para evitar toques acidentais.

| Uso | Valor |
| --- | --- |
| Gutter lateral mobile | 20px |
| Linha de grupo | 14–16px vertical; divisória só entre linhas, dentro do card |
| Padding de card | 16px (tiles 14px; card de destaque 20px) |
| Espaço entre seções | 24–28px; entre tiles 8–10px |
| Label até campo | 8px |
| Espaço entre campos | 20px |
| Padding de painel/modal | 20px |
| Alvo de toque | mínimo 48×48px |

### Raios e elevação

`4px` badge · `8px` campo/botão/chip/aba/tile interno · `12px` card · `16px` modal, sempre pelos
tokens `--radius-*`. `--radius-pill` só para avatar, ponto de cor e anéis do estado vazio.
Sem borda de 1px em componentes; bordas só em controles que dependem dela (checkbox, swatch
selecionado). Card usa `--shadow-card`; menus e diálogos `--shadow-float`; só o CTA primário
`--shadow-accent`. Campo em foco clareia para `overlay` e tem a borda inteira em `accent` (em repouso, borda completa de 1px neutra)
(erro: traço em `danger`). Botões e links mostram contorno de 2px em `accent` só em
`:focus-visible` (teclado), nunca após clique ou toque.

### Responsividade

Projetar primeiro para 320–430px, sem rolagem horizontal. Em telas maiores, limitar a coluna de
conteúdo e usar o espaço adicional sem esticar formulários ou dados. Respeitar safe areas do
navegador e reservar espaço para a barra inferior fixa. Conferir pelo menos 320, 390, 768, 960 e
1440px.

---

## 7. Autenticação, rotas e navegação

### Antes de autenticar

- `/signin` é a tela de entrada padrão para quem não tem sessão válida.
- `/signup` permite criar conta e oferece retorno claro para signin.
- Login e cadastro são páginas simples, focadas na tarefa, com labels persistentes, erros junto ao
  campo, estado de envio e feedback para sucesso/falha. Nunca usar placeholder como único label.
- Layout editorial sobre `canvas`, sem card flutuante: no desktop (>= 900px), manifesto à esquerda e
  formulário à direita divididos por régua vertical de 1px; no mobile, wordmark e formulário direto.
  Sem eyebrow acima do título — o `<h1>` já nomeia a tela.
- Um único CTA em `accent` por tela: o envio do formulário. "Entrar com Google" usa a face clara
  (`textPrimary` com texto `onAccent`, sem borda, sombra curta), seguido do divisor "ou com e-mail".
- Uma rota privada sem sessão não pode renderizar dados ou controles privados. O guard do cliente
  encaminha para `/signin` e pode preservar o destino pretendido para depois do login.
- Ao abrir uma rota privada diretamente ou atualizar a página, validar a sessão antes de mostrar
  conteúdo autenticado. Durante a validação, exibir estado de carregamento neutro, não conteúdo
  privado nem um flash da tela de destino.

### Contrato com o backend

O PWA controla navegação e apresentação; isso não substitui autorização no servidor. A sessão usa
cookies `HttpOnly` definidos pelo backend: access token de curta duração e refresh token restrito ao
fluxo de autenticação. O front nunca lê nem persiste tokens; guarda apenas os dados públicos do
usuário. APIs privadas devem validar a sessão em cada requisição e responder `401 Unauthorized`
quando ela estiver ausente ou inválida (`403` para usuário autenticado sem permissão). O cliente
tenta renovar a sessão pelo cookie e, se falhar, limpa o estado e encaminha para `/signin`.
Endpoints de página servidos pelo backend podem redirecionar para signin se esse for o modelo de
entrega, mas APIs não devem devolver HTML de login como substituto de resposta de erro. Nunca
confiar apenas no guard de frontend para proteger dados.

### Navegação autenticada

- Quatro destinos: **Início**, **Treinar**, **Progresso**, **Perfil**.
- Mobile (< 960px): TopBar compacta (marca + `@usuário` e avatar) e barra inferior fixa de 4 colunas,
  considerando safe area, com ícone e rótulo visível em cada aba. Aba ativa: fundo de accent a 16% (raio 8px)
  atrás do ícone, que desliza entre as abas (380ms, `--ease-emphasized`); ícone em `accent` entra com
  leve subida; rótulo em `textPrimary`. Cada destino tem alvo de pelo menos 48×48px.
- TopBar e barra inferior são material translúcido (`blur(20px) saturate(160%)`); com
  `prefers-reduced-transparency` viram opacas. A sidebar do desktop é `surface` opaca.
- Composição corporal (bioimpedância) vive dentro de **Progresso**: a rota `/bioimpedance` acende a
  aba Progresso e é acessada pelo atalho "Medições" da aba Bioimpedância.
- Ícones sem rótulo acessível não são permitidos. A navegação funciona por teclado e leitor de tela;
  estado ativo é exposto semanticamente.
- Desktop (>= 960px): TopBar e barra inferior somem; sidebar fixa de 232px à esquerda com a marca,
  os 4 destinos (ícone + rótulo, ativo com fundo de accent a 12%) e o usuário no
  rodapé. O conteúdo ganha até 1040px (`--content-max-desktop`); formulários e leitura linear seguem
  limitados a 640px. A navegação não pode ocupar área de conteúdo do treino.
- Cada rota autenticada suporta deep link e recarregamento sem perder o destino; o guard continua
  sendo aplicado.

---

## 8. Ícones, estados e feedback

Use uma família consistente de ícones SVG, tamanhos de 16, 20 ou 24px e cor herdada do token. Ícone
decorativo é oculto de tecnologias assistivas; ícone de ação tem nome acessível. Nunca usar emoji.
Estados vazios são um card centralizado: ícone do assunto (troféu, ficha, balança…) no centro de três
anéis concêntricos, título, uma frase e uma ação útil. Os anéis se abrem do centro uma única vez.

| Estado | Regra |
| --- | --- |
| Padrão | Texto `textPrimary` em card `surface`; `rule` só entre linhas de um grupo. |
| Hover | Em dispositivos com hover, realce discreto sem depender dele para descobrir ações. |
| Pressionado | `scale(0.97)` e fundo `overlay`/`raised` no toque (`:active`), sem esperar o clique. |
| Foco visível | Teclado: contorno de 2px em `:focus-visible`. Campo: fundo `overlay` + borda completa em `accent`. |
| Desabilitado | Aparência distinta e estado semântico correto; manter texto legível. |
| Carregando | Informar que a ação está em andamento e evitar envio duplicado; reservar espaço. |
| Vazio | Uma frase clara e uma ação em `accent` ou link `info`. |
| Erro | Mensagem junto ao campo, instrução acionável e contorno `danger`; associar ao campo. |

Botão primário: laranja (`accent`), texto `onAccent`, sombra `--shadow-accent`, altura mínima 48px, raio 8px.
Secundário: superfície `raised` e texto principal. Destrutivo: `danger`, confirmação quando houver
perda de dados. Erros e sucesso devem ter texto/ícone além da cor.

---

## 9. Movimento

| Situação | Duração | Curva |
| --- | --- | --- |
| Toque, hover, foco | 120ms (`--duration-press`) | `--ease-out` |
| Mudança de estado (cor, chip) | 200ms (`--duration-state`) | `--ease-out` |
| Indicador de aba / navegação | 320–380ms | `--ease-emphasized` |
| Entrada de rota e de aba | 360ms, 8px de subida + fade (`.content-enter`) | `--ease-emphasized` |
| Entrada de modal | 360ms | `--ease-emphasized` |
| Barras de gráfico / trilhos | 560–640ms, escalonadas 30ms, uma vez | `--ease-emphasized` |
| Anéis de estado vazio | 720ms, escalonados 70ms, uma vez | `--ease-emphasized` |

Animar só `transform` e `opacity`. Sem overshoot nem loop (exceto spinner). Respeitar
`prefers-reduced-motion: reduce` (o `globals.css` zera durações). O movimento explica a chegada ou a
mudança de estado e nunca atrasa o registro de uma série.

---

## 10. Tokens de referência para web

Valores de cor e geometria em propriedades CSS reutilizáveis (ou tokens equivalentes no framework):

Os tokens vivem em `web/src/app/globals.css`, que é a referência executável desta seção:
cores (`--color-*`, incluindo `--color-overlay` e `--color-metric-*`), raios (`--radius-*`),
sombras (`--shadow-card`, `--shadow-float`, `--shadow-accent`), movimento (`--ease-*`,
`--duration-*`) e a escala tipográfica (`--text-*` / `--leading-*`).

As duas famílias (Plus Jakarta Sans e IBM Plex Mono) são servidas pelo `next/font`, que as hospeda
junto do app — sem dependência de rede externa durante o treino. Números devem usar `font-variant-numeric: tabular-nums`
como reforço, mesmo com fonte mono.

---

## 11. Checklist antes de publicar uma tela

- [ ] Em três segundos, está claro o que a tela faz.
- [ ] A hierarquia ainda funciona sem decoração ou cor.
- [ ] Números usam `tabular-nums` e seguem formato PT-BR (`42,5 kg`).
- [ ] Dados vivem em cards; listas são grupos com divisórias internas, não réguas soltas no canvas.
- [ ] Cada métrica usa a sua cor (§4) e nenhuma outra.
- [ ] Pares de texto/fundo atendem WCAG AA; foco é visível.
- [ ] Há labels, erros associados aos campos, loading e proteção contra envio duplicado.
- [ ] A tela funciona com teclado, leitor de tela e `prefers-reduced-motion`.
- [ ] Em 320px não há overflow; alvos de toque têm pelo menos 48×48px.
- [ ] A barra inferior respeita safe area e não encobre conteúdo.
- [ ] Estados e navegação não dependem apenas de laranja/azul ou apenas de ícones.
- [ ] Nenhuma tela privada aparece antes de a sessão ser validada.
- [ ] Nenhum emoji, copy motivacional, animação em loop ou gamificação decorativa.

---

## 12. Sequência de implementação visual

1. Implementar tokens CSS e carregar Plus Jakarta Sans + IBM Plex Mono.
2. Criar primitivos reutilizáveis: card/grupo, tile de métrica, linha de dado, label, botão e numeral.
3. Construir signin/signup e estados de formulário; aplicar o guard de rotas privadas e o contrato
   de sessão com a API.
4. Construir casca autenticada com as quatro abas e navegação responsiva.
5. Construir a tela de treino ao vivo, concentrando nela o numeral e a maior densidade.
6. Construir Início, Progresso e Perfil; revisar acessibilidade, contraste e estados em cada tela.
