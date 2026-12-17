# Redesign "Ferro & Brasa": guia e plano

Por que o app parecia "AI slop", o que os apps grandes de treino fazem diferente e como o Gymbro
muda. As regras normativas ficam em `docs/brand-identity.md`; este documento explica o porquê e
acompanha o plano.

## 1. Diagnóstico

O visual antigo seguia à risca o guia "caderno técnico": dados soltos no canvas preto, separados por
réguas de 1px de ponta a ponta, rótulos mono em caixa alta espaçada e um único laranja. O resultado
lembrava uma planilha:

- **Nenhuma hierarquia de superfície.** Tudo ficava no mesmo plano. Réguas cruzadas faziam o papel
  dos cards, e um tile de métrica não se distinguia de uma linha de formulário.
- **Cor sem significado.** Só o laranja carregava informação. Volume, sequência e peso tinham a mesma
  cara.
- **Marcas típicas de template:** label mono em caixa alta com régua (`ESTA SEMANA ———`), estado vazio
  com texto entre duas linhas e números em fonte de terminal.
- **Zero movimento.** A troca de aba e de rota era seca, e a navegação marcava o ativo com um traço que
  pulava de lugar.

## 2. O que as referências fazem

| App | O que copiar | Como entrou no Gymbro |
| --- | --- | --- |
| **WHOOP** | Um número dominante por bloco; vocabulário de cor estreito em que cada cor tem um significado; fundo preto para a cor dos dados saltar; detalhe progressivo (visão geral → tendência → gráfico) | Tiles com número grande e cor fixa por métrica; tocar num exercício abre a evolução |
| **Apple Fitness / HIG** | Cabeçalhos grandes; grupos em card com divisórias recuadas; cores fixas por métrica; barras translúcidas com o conteúdo rolando por baixo; resumo de sessão | `PageHeader` de 32px; `SurfaceCard variant="list"`; TopBar e barra inferior com blur |
| **Hevy / Strong** | Ficha como pilha de cards de exercício; ações rápidas no card; estados vazios com ícone e uma ação | Cada exercício da ficha virou card com mini-tiles de séries/reps/carga; estados vazios com ícone |
| **Strava** | Redesign com sistema modular para viabilizar o modo escuro; laranja como cor de marca e ação | Laranja mantido como a única cor de ação; sistema de tokens em camadas |
| **Zepp** | Dashboard em cards reordenáveis; tocar no card abre o detalhe | Fixados de Progresso já são cards reordenáveis; o próximo passo é deixar a Início reordenável (Fase 4) |
| **Growth (Dieta e Treino)** | Meta com gráfico de evolução do peso | Cor `metric-body` e tile de peso corporal; gráfico de peso na Fase 3 |

## 3. Princípios do novo sistema

1. **Camadas, não linhas.** `canvas` → `surface` (card) → `raised` (campo/tile interno) → `overlay`
   (hover/indicador). Sem borda de 1px nem outline com mouse/toque; raios 4/8/12/16. Divisórias
   finas existem só entre linhas de um grupo.
2. **Cor = significado.** Laranja = ação/progresso. Cada métrica tem a sua cor: volume ciano, sequência
   violeta, corpo menta, recorde ouro. Todas passam AA sobre as três superfícies.
3. **Número primeiro.** Em cada tile, o valor é o maior elemento, em Plus Jakarta Sans 600 com
   `tabular-nums`. A mono ficou para a prescrição técnica.
4. **Movimento que explica.** Tudo usa a mesma curva (`--ease-emphasized`, sem overshoot): a entrada de
   rota e de aba (fade + 8px), os indicadores que deslizam (aba e navegação), as barras e trilhos que
   crescem uma vez e os anéis concêntricos do estado vazio. Nenhum loop. `prefers-reduced-motion`
   desliga tudo.
5. **Toque responde no toque.** `:active` com `scale(0.97)` e mudança de fundo, sem esperar o clique.

## 4. Plano

### Fase 1 — Fundação (feita)

- [x] Tokens novos em `globals.css`: superfícies, `overlay`, bordas translúcidas, cores de métrica,
      raios 4/8/12/16, sombras e curvas/durações de movimento.
- [x] `SectionLabel`: título de seção em caixa normal, sem régua.
- [x] `StatStrip`: tiles com ícone e cor por métrica (`icon`, `tone`).
- [x] `EmptyState`/`ErrorState`: card centralizado com ícone e anéis concêntricos (`StateVisual`).
- [x] `SegmentedControl`: trilho com indicador deslizante medido no cliente.
- [x] Botões (sombra no primário, pressão), campos sem contorno, chips, badge, menu com entrada
      ancorada no gatilho, modal com scrim desfocado.
- [x] `SurfaceCard variant="list"` para grupos de linhas.

### Fase 2 — Casca e telas principais (feita)

- [x] TopBar e barra inferior translúcidas; marca com ícone "G"; indicador de aba ativa que desliza;
      sidebar com item ativo tingido.
- [x] Transição de rota (`RouteTransition`) e de aba (Treinar, Progresso).
- [x] Início: card "Próxima ficha" tingido de accent, tiles coloridos, gráfico de volume em card com
      barras que crescem, recordes e treinos em grupos com ícone e linha inteira clicável.
- [x] Progresso: tiles, lista de exercícios e "Séries por músculo" em card com trilhos animados.
- [x] Treinar: card de ficha com ponto de cor, exercícios da ficha como cards com mini-tiles e
      biblioteca de exercícios em grupos.
- [x] Perfil: card de identidade, tiles e dados da conta em grupo; "Sair" em `danger`.
- [x] Ícones do assunto em todos os estados vazios.

### Fase 3 — Profundidade (próxima)

- [ ] **Treino ao vivo** (o principal diferencial): tela própria com o numeral de 56px da carga,
      stepper `−`/`+` de 48px, cronômetro de descanso em anel (o único anel em movimento do app,
      porque ele *é* um tempo correndo) e confirmação de série com feedback tátil
      (`navigator.vibrate(10)`) no mesmo frame da animação.
- [ ] Gráficos de linha (`components/charts`) com a cor da métrica, área em gradiente de 12% e ponto
      final destacado; tooltip ao arrastar o dedo (rastreamento 1:1).
- [ ] Bioimpedância e modais de registro no mesmo sistema de card e mini-tile.
- [ ] Signin/signup: card do formulário sobre o canvas e a marca com o ícone "G".
- [ ] Skeletons com o formato real de cada tela (tiles, gráfico, grupo) em vez de barras genéricas.

### Fase 4 — Personalização e polimento

- [ ] Início reordenável (como Zepp/Apple Fitness): esconder e reordenar cards, salvo no backend.
- [ ] Meta semanal de treinos em anel no topo da Início (exige campo de meta no backend).
- [ ] Mapa corporal de músculos trabalhados (ilustração SVG com as cores das famílias musculares).
- [ ] Modais como bottom sheet arrastável no mobile (arraste 1:1, projeção de velocidade e
      rubber-band, conforme a skill `apple-design`).
- [ ] Tema claro com paleta própria.

## 5. Como manter o padrão

- Antes de criar UI, use os primitivos de `web/src/components/ui/` (`SurfaceCard`, `StatStrip`,
  `EmptyState`, `SegmentedControl`, `Button`).
- Número novo? Escolha a cor de métrica dele e use sempre a mesma.
- Nada de `font-family: var(--font-mono)` em título, label ou número de destaque.
- Animação nova: só `transform`/`opacity`, curva `--ease-emphasized`, sem loop, e conferir com
  `prefers-reduced-motion`.

## Fontes

- [WHOOP Design Breakdown — 925 Studios](https://www.925studios.co/blog/whoop-design-breakdown)
- [The all-new WHOOP Home Screen](https://www.whoop.com/thelocker/the-all-new-whoop-home-screen/)
- [WHOOP DESIGN.md (especificação de terceiros, não oficial)](https://www.webdesignhot.com/design.md/whoop/)
- [Apple HIG — Workouts](https://developer.apple.com/design/human-interface-guidelines/workouts.md)
- [Apple HIG — Activity rings](https://developer.apple.com/design/human-interface-guidelines/activity-rings.md)
- [MacStories — The new Fitness app in iOS 14](https://www.macstories.net/stories/the-new-fitness-app-in-ios-14/)
- [Hevy — telas catalogadas (screensdesign)](https://screensdesign.com/apps/hevy-workout-tracker-gym-log/?vs=212387)
- [Zepp app visual overhaul — Gadgets & Wearables](https://gadgetsandwearables.com/2021/07/18/zepp-app-download/)
- [Strava dark mode e novo design system — TechCrunch](https://techcrunch.com/2024/07/20/stravas-next-chapter-new-ceo-talks-ai-inclusivity-and-why-dark-mode-took-so-long)
- [Strava app redesign — GB News](https://www.gbnews.com/tech/strava-major-update-record-android-ios)
- [Growth — Dieta e Treino (App Store)](https://apps.apple.com/BR/app/id1494527360)
