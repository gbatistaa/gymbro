# Gymbro — Identidade visual e style guide

Fonte de verdade visual e de experiência para o PWA Gymbro. Independente de framework: cores,
tipografia, comportamento e navegação devem ser implementados com os recursos do stack web escolhido.

Última atualização: paleta "Ferro & Giz" + Laranja Industrial (`#FF5500`) — neutros sem matiz,
um único acento físico e azul técnico para informação.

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

- Âmbar/amarelo pastel como acento (o acento é laranja industrial saturado), verde `emerald`/`green-400`
  do Tailwind, gradiente roxo, glassmorphism como superfície padrão ou cards com borda lateral colorida.
- Cinzas com matiz (esverdeado, azulado): os neutros são grafite/ferro, sem tint.
- Copy motivacional (“supere seus limites”, “desbloqueie”, “transforme-se”).
- Gamificação, confete ou ilustração de atleta como recompensa ou conteúdo principal.
- Emoji como ícone; ícone sem rótulo em ação destrutiva; formulários sem labels visíveis.
- Usar laranja e azul de forma intercambiável para comunicar o mesmo estado.

---

## 2. Direção visual

### Style guide: caderno técnico com energia

O sistema combina a estrutura editorial de um registro de treino com uma presença mais viva. O
“caderno” continua sendo a assinatura: linhas, colunas numéricas alinhadas e anotações compactas.
O caráter mais vivo vem do contraste entre preto de ferro fundido, branco giz, laranja industrial
nas ações (referência a instrumentação mecânica e painéis de máquina) e azul técnico em informação, além de uma camada gráfica discreta nas telas de entrada — não de cartões coloridos
ou efeitos espalhados por todas as telas.

- **Superfícies:** planas, escuras e organizadas por níveis de fundo e linhas finas; sombras só para
  sobreposição que realmente precise de elevação.
- **Destaque:** uma ação primária evidente por contexto. Na tela de treino, o dado ativo pode ganhar
  escala; nas demais telas, a hierarquia vem de tipografia e espaçamento.
- **Textura de marca:** linhas de registro e pequenas etiquetas mono. Sem brilho radial, aurora,
  blur ou gradiente decorativo em nenhuma tela — inclusive na autenticação.
- **Forma:** cantos firmes e raio pequeno. Evitar o aspecto de dashboard montado com cards idênticos.
- **Ícones:** uma família consistente de ícones SVG (por exemplo, Lucide), traço simples; sempre
  acompanhados por rótulos quando a função não for universalmente óbvia.

### Dials por contexto

| Contexto | Variação | Movimento | Densidade |
| --- | --- | --- | --- |
| Entrar / criar conta | Média, com assinatura visual discreta | Baixa | Baixa |
| Treino ao vivo / PR | Alta, concentrada no número ativo | Média | Alta |
| Rotinas / perfil | Baixa | Mínima | Média |
| Histórico / relatório | Baixa | Mínima | Alta |

---

## 3. Elemento-assinatura: caderno de treino

1. **Régua, não caixa.** Dados vivem em linhas separadas por `rule`; cards com sombra são exceção.
2. **Número tabular e alinhado à direita.** Carga, reps, séries, volume e percentuais usam IBM Plex
   Mono ou fonte mono equivalente, com alinhamento à direita.
3. **Anotação na margem.** Variação, `+2,5 kg`, `RPE 8` e `há 6 d` usam a fonte mono, pequena e
   legível, alinhada em uma gutter consistente.
4. **Cabeçalho de seção editorial.** Label mono em caixa alta, seguida por uma régua que completa
   a linha; sem ícone decorativo.
5. **Um único numeral gigante por tela.** Reservado para o valor da série ativa no treino.

Essa assinatura é disciplina de composição, não textura: deve continuar reconhecível sem efeitos.

---

## 4. Cor

### Paleta escura (MVP)

| Token | Hex | Uso |
| --- | --- | --- |
| `canvas` | `#09090B` | Fundo principal: preto anilha/borracha vulcanizada, neutro e sem matiz. |
| `surface` | `#121215` | Superfície estrutural opaca: barras fixas, navegação e painéis ativos. |
| `raised` | `#1A1A1F` | Campos, botão secundário e estado pressionado neutro. |
| `border` | `#24242B` | Contorno estrutural discreto (`1px`). |
| `rule` | `#2E2E36` | Régua horizontal/vertical do caderno de dados. |
| `borderStrong` | `#71717A` | Foco visível, hover e contorno funcional. |
| `textMuted` | `#8E8E99` | Metadados, timestamps e labels mono. |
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
| `textPrimary` `#F4F4F5` | 18,10 | 17,01 | 15,77 | Qualquer texto |
| `textSecondary` `#C8C8D0` | 11,96 | 11,24 | 10,42 | Qualquer texto |
| `textMuted` `#8E8E99` | 6,14 | 5,77 | 5,35 | Texto normal (AA) |
| `accent` `#FF5500` | 6,21 | 5,83 | 5,41 | Texto normal, ícones e controles (AA) |
| `accentPressed` `#E04800` | 4,83 | 4,54 | 4,21 | Estado transitório; texto só sobre `canvas`/`surface` |
| `info` `#529DFF` | 7,22 | 6,79 | 6,29 | Texto normal (AA) |
| `danger` `#EF4444` | 5,29 | 4,97 | 4,61 | Texto normal (AA) |
| `borderStrong` `#71717A` | 4,12 | 3,87 | 3,59 | Contorno de controle/foco (≥ 3:1); não usar como texto |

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
com pesos `400`, `500` e `600`. Nenhuma terceira família — fontes "display" de template tech
(Space Grotesk e afins) estão fora.

- **UI & editorial — Plus Jakarta Sans:** títulos, nomes de exercício, navegação, labels de
  formulário, botões e mensagens.
- **Telemetria & caderno — IBM Plex Mono:** todo número que muda (carga, reps, séries, volume,
  percentuais, datas relativas, contadores) e os labels de seção. Sempre com
  `font-variant-numeric: tabular-nums`.

### Escala de 7 degraus

Todo `font-size` usa um token `--text-*`; nenhum tamanho avulso em px nos CSS modules. Linhas fixas
usam o `--leading-*` do mesmo degrau.

| Token | Tamanho / linha | Uso |
| --- | --- | --- |
| `--text-xs` | 12 / 16 | Labels mono em caixa alta, timestamps, badges, eixos de gráfico. Menor tamanho permitido. |
| `--text-sm` | 13 / 18 | Metadados secundários, legendas de ajuda, unidades auxiliares. |
| `--text-base` | 15 / 22 | Texto padrão, nomes de exercício, botões. |
| `--text-md` | 18 / 24 | Títulos de ficha, modais e seções internas. |
| `--text-lg` | 22 / 28 | Métricas de destaque em strips/KPIs e próxima ficha. |
| `--text-xl` | 28 / 32 | Título principal da página (`PageHeader`). |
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
| Linha de dado | 16px vertical; régua até a borda do conteúdo |
| Label até campo | 8px |
| Espaço entre campos | 20px |
| Padding de painel/modal | 20px |
| Alvo de toque | mínimo 48×48px |

### Raios e elevação

`2px` chip/tag/badge · `6px` campo/botão · `10px` painel pequeno · `16px` modal, sempre pelos tokens
`--radius-*` (nenhum raio em px avulso). `999px`/`50%` só para avatar, dot de cor de 8px, spinner e
swatch de cor — nunca em chip, badge, botão de fechar ou CTA. Sem sombra em superfície comum; elevar
apenas menus, diálogos e overlays. Nada de highlight `inset` de vidro. Foco de campo é contorno seco
de 2px em `accent`, sem halo difuso nem sombra interna.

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
- Um único CTA em `accent` por tela: o envio do formulário. "Continuar com Google" é secundário
  neutro (`raised` + borda `borderStrong`), seguido do divisor "ou com e-mail".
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
- Mobile (< 960px): TopBar compacta (wordmark + `@usuário` e avatar) e barra inferior fixa de 4 colunas,
  considerando safe area, com ícone e rótulo visível em cada aba. Aba ativa: traço superior de 2px em
  `accent`, ícone em `accent` e rótulo em `textPrimary` com peso 600 — nunca pílula atrás do ícone.
  Cada destino tem alvo de pelo menos 48×48px.
- Barras e sidebar são superfícies `surface` opacas separadas por régua de 1px; sem `backdrop-filter`
  nem transparência.
- Composição corporal (bioimpedância) vive dentro de **Progresso**: a rota `/bioimpedance` acende a
  aba Progresso e é acessada pelo atalho "Medições" da aba Bioimpedância.
- Ícones sem rótulo acessível não são permitidos. A navegação funciona por teclado e leitor de tela;
  estado ativo é exposto semanticamente.
- Desktop (>= 960px): TopBar e barra inferior somem; sidebar fixa de 232px à esquerda com wordmark,
  os 4 destinos (ícone + rótulo, ativo com traço lateral esquerdo de 2px em `accent`) e o usuário no
  rodapé. O conteúdo ganha até 1040px (`--content-max-desktop`); formulários e leitura linear seguem
  limitados a 640px. A navegação não pode ocupar área de conteúdo do treino.
- Cada rota autenticada suporta deep link e recarregamento sem perder o destino; o guard continua
  sendo aplicado.

---

## 8. Ícones, estados e feedback

Use uma família consistente de ícones SVG, tamanhos de 16, 20 ou 24px e cor herdada do token. Ícone
decorativo é oculto de tecnologias assistivas; ícone de ação tem nome acessível. Nunca usar emoji.
Estados vazios são texto curto mais uma ação útil, sem ilustração obrigatória: bloco alinhado à
esquerda entre réguas de 1px, nunca caixa tracejada centralizada.

| Estado | Regra |
| --- | --- |
| Padrão | Texto `textPrimary`, estrutura legível e separadores `rule`. |
| Hover | Em dispositivos com hover, realce discreto sem depender dele para descobrir ações. |
| Pressionado | Fundo/tom `raised` ou token semântico; feedback imediato. |
| Foco visível | Contorno de pelo menos 2px, offset visível; nunca remover outline sem substituto. |
| Desabilitado | Aparência distinta e estado semântico correto; manter texto legível. |
| Carregando | Informar que a ação está em andamento e evitar envio duplicado; reservar espaço. |
| Vazio | Uma frase clara e uma ação em `accent` ou link `info`. |
| Erro | Mensagem junto ao campo, instrução acionável e contorno `danger`; associar ao campo. |

Botão primário: laranja (`accent`), texto `onAccent`, largura total em formulário e altura mínima 48px, raio 6px.
Secundário: superfície `raised` e texto principal. Destrutivo: `danger`, confirmação quando houver
perda de dados. Erros e sucesso devem ter texto/ícone além da cor.

---

## 9. Movimento

| Situação | Duração | Curva |
| --- | --- | --- |
| Foco, hover, pressão | 120ms | ease-out |
| Mudança de linha/chip/estado | 160ms | ease-out |
| Entrada de diálogo | 200ms | ease-out |
| Saída de diálogo | 160ms | ease-in |
| Troca de numeral | até 180ms, deslocamento vertical sutil | ease-out |

Animar preferencialmente `transform` e `opacity`; não animar dimensões/layout. Sem bounce ou
confete. Respeitar `prefers-reduced-motion: reduce`, removendo deslocamento e transições não
essenciais. O movimento deve explicar mudança de estado, não atrasar o registro de uma série.

---

## 10. Tokens de referência para web

Valores de cor e geometria em propriedades CSS reutilizáveis (ou tokens equivalentes no framework):

```css
:root {
  color-scheme: dark;
  --color-canvas: #09090B;
  --color-surface: #121215;
  --color-raised: #1A1A1F;
  --color-border: #24242B;
  --color-rule: #2E2E36;
  --color-border-strong: #71717A;
  --color-text-muted: #8E8E99;
  --color-text-secondary: #C8C8D0;
  --color-text-primary: #F4F4F5;
  --color-accent: #FF5500;
  --color-accent-pressed: #E04800;
  --color-accent-tint: #261208;
  --color-info: #529DFF;
  --color-info-tint: #0E1A2E;
  --color-danger: #EF4444;
  --color-on-accent: #09090B;
  --radius-chip: 2px;
  --radius-control: 6px;
  --radius-panel: 10px;
  --radius-modal: 16px;
  --content-max: 640px;
  --content-max-desktop: 1040px;
  --sidebar-width: 232px;
  --tap-target-min: 48px;
  --text-xs: 12px;      --leading-xs: 16px;
  --text-sm: 13px;      --leading-sm: 18px;
  --text-base: 15px;    --leading-base: 22px;
  --text-md: 18px;      --leading-md: 24px;
  --text-lg: 22px;      --leading-lg: 28px;
  --text-xl: 28px;      --leading-xl: 32px;
  --text-numeral: 56px; --leading-numeral: 56px;
  --text-input: 16px;
}
```

As duas famílias (Plus Jakarta Sans e IBM Plex Mono) são servidas pelo `next/font`, que as hospeda
junto do app — sem dependência de rede externa durante o treino. Números devem usar `font-variant-numeric: tabular-nums`
como reforço, mesmo com fonte mono.

---

## 11. Checklist antes de publicar uma tela

- [ ] Em três segundos, está claro o que a tela faz.
- [ ] A hierarquia ainda funciona sem decoração ou cor.
- [ ] Números usam mono/tabular, alinham à direita e seguem formato PT-BR.
- [ ] Uma lista de dados usa régua, não uma pilha de cards com sombra.
- [ ] Pares de texto/fundo atendem WCAG AA; foco é visível.
- [ ] Há labels, erros associados aos campos, loading e proteção contra envio duplicado.
- [ ] A tela funciona com teclado, leitor de tela e `prefers-reduced-motion`.
- [ ] Em 320px não há overflow; alvos de toque têm pelo menos 48×48px.
- [ ] A barra inferior respeita safe area e não encobre conteúdo.
- [ ] Estados e navegação não dependem apenas de laranja/azul ou apenas de ícones.
- [ ] Nenhuma tela privada aparece antes de a sessão ser validada.
- [ ] Nenhum emoji, copy motivacional, âmbar ou gamificação decorativa.

---

## 12. Sequência de implementação visual

1. Implementar tokens CSS e carregar Plus Jakarta Sans + IBM Plex Mono.
2. Criar primitivos reutilizáveis: texto por escala, régua, linha de dado, label, botão e numeral.
3. Construir signin/signup e estados de formulário; aplicar o guard de rotas privadas e o contrato
   de sessão com a API.
4. Construir casca autenticada com as quatro abas e navegação responsiva.
5. Construir a tela de treino ao vivo, concentrando nela o numeral e a maior densidade.
6. Construir Início, Progresso e Perfil; revisar acessibilidade, contraste e estados em cada tela.
