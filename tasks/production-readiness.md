# Gymbro — o que falta para ser production ready (público aberto, até ~US$ 25/mês)

## Context

Pergunta: o que falta para o Gymbro ser uma aplicação de treino profissional e pronta para produção,
em funcionalidades, UI/UX e infraestrutura. Decisões do usuário: **público aberto** (qualquer pessoa
cria conta) e **orçamento de até ~US$ 25/mês**.

Diagnóstico feito a partir do código atual (não de suposição):

- **Base forte:** backend Spring Boot 4 com 282 testes (Testcontainers), contrato de erro, OpenAPI,
  cookies HttpOnly, rate limit no login, login Google, fichas, progressão (`next-targets`), dashboard,
  bioimpedância com import de PDF assíncrono, exercícios com edição/exclusão/filtros. Front Next 16 +
  Zod + Jotai com CI (lint/typecheck/test) e deploy na Vercel.
- **Bloqueadores de produção:** o backend roda no computador pessoal e é **desligado das 07:00 às
  16:20** (`ops/scheduler.sh`); banco é Supabase gratuito com pool de **15 conexões em modo sessão**
  (já estourou nesta sessão: `EMAXCONNSESSION`); o backend **cai em silêncio para um Postgres local**
  quando o Supabase falha (`config/database/DatabaseFallbackEnvironmentPostProcessor.java`), gerando
  dois bancos divergentes; testes carregam o `backend/.env` de produção; não há CI do backend,
  backups, monitoramento nem rastreio de erros; `JWT_SECRET` tem default versionado em
  `application.yaml`.
- **Lacuna de produto central:** a API de sessão ao vivo (`/api/sessions`, logs, PR, `version`)
  existe, mas **nenhuma tela do front a usa**. Faltam histórico, detalhe de sessão, tela de
  exercício, manifest/service worker (o "PWA" não é instalável), recuperação de senha e verificação
  de e-mail.

## Pendências imediatas desta sessão (antes de qualquer fase)

1. **O catálogo global apagado vai voltar sozinho.** A troca "Pernas → Quadríceps" mudou o checksum
   de `backend/src/main/resources/db/migration/R__seed_exercises.sql`; o Flyway reexecuta seeds
   repetíveis quando o checksum muda, então os 16 exercícios globais serão reinseridos no próximo
   boot (talvez já no backend iniciado com `nohup`). Decidir: manter o catálogo (recomendado para
   público aberto, ver Fase 1.6) ou esvaziar o seed.
2. **Bancos divergentes:** V21 aplicada só onde o backend subir; Supabase e Postgres local têm dados
   diferentes. Eleger o Supabase como única fonte e desligar o fallback (Fase 0.2).
3. **Login Google** segue sem causa confirmada (falta a mensagem de erro e a origem testada).
4. **Rotacionar segredos expostos** no histórico desta conversa: senha do banco Supabase
   (`DB_PASS`) e a senha de sudo.
5. Encerrar o `mvnw test` que estava segurando o pool do Supabase.

## Fase 0 — Bloqueadores de produção (infra, dados, segurança)

1. **Hospedagem 24/7 fora do PC (~€7/mês):** VPS Hetzner CX32 (ou similar) rodando o `compose.yaml`
   existente (backend + parser + Cloudflare Tunnel) sem o `ops/scheduler.sh`. Restart automático já
   está no compose (`restart: unless-stopped`).
2. **Banco único e previsível:** remover o fallback silencioso em produção (manter só num perfil
   `dev`, ou apagar `DatabaseFallbackEnvironmentPostProcessor`); falhar no boot se o banco não
   responder. Usar o **pooler em modo transação (porta 6543)**, já suportado por
   `prepareThreshold: 0` em `application.yaml`, e limitar `hikari.maximum-pool-size` (ex.: 5).
3. **Testes nunca tocam produção:** perfil de teste que não importa `backend/.env`
   (`spring.config.import` só fora de `test`) e não roda o fallback.
4. **Backups com restauração testada (~centavos):** `pg_dump` diário do Supabase para o bucket R2 já
   usado (`app.r2`), retenção de 14–30 dias, e um ensaio de restore documentado. Supabase Pro
   (US$ 25) fica como upgrade futuro (PITR), fora do orçamento atual somado à VPS.
5. **Segredos:** remover defaults de `JWT_SECRET` e afins do `application.yaml` (boot falha se
   ausente); segredos só no `.env` da VPS/GitHub Secrets; Dependabot/Renovate para dependências.
6. **CI/CD do backend:** workflow novo (espelhando `.github/workflows/web-ci-cd.yml`):
   `./mvnw verify` com Testcontainers, build da imagem, push para GHCR, deploy na VPS por SSH com
   Flyway no boot; ambiente de **staging** (Vercel Preview + banco separado).
7. **Observabilidade (free tiers):** `spring-boot-starter-actuator` (health/readiness/métricas),
   Sentry no front e no back, logs JSON estruturados, monitor de uptime (Better Stack/UptimeRobot)
   com alerta.
8. **Segurança de conta:** rotação e revogação de refresh token (hoje "fora de escopo" em
   `tasks/todo.md`), rate limit também em `register`, `google`, troca de senha e imports; headers de
   segurança no Next (CSP, HSTS, `X-Content-Type-Options`).
9. **LGPD (público aberto):** termos de uso e política de privacidade, consentimento no cadastro,
   exportação de dados (`GET /api/users/me/export`), canal de contato; exclusão de conta já existe
   (ADR `docs/adr/0002-exclusao-de-conta.md`).
10. **Recuperação de conta:** "esqueci minha senha" e verificação de e-mail no cadastro com senha,
    usando provedor de e-mail transacional (Resend, free tier).

## Fase 1 — Produto núcleo (o que define um app de treino profissional)

1. **Sessão ao vivo** (`tasks/todo.md` Task 19; spec em `docs/screens.md` §D): usar a API pronta
   (`POST /api/sessions`, `/logs`, `PATCH` finish/abandon, `GET /active`): numeral único, stepper por
   `incrementKg`, timer de descanso com vibração, PR em tempo real, resumo ao encerrar. Decidir como
   convive com o "Registrar treino" rápido (`features/train/log-workout-modal.tsx`).
2. **Histórico e detalhe de sessão** (Tasks 20–21) e **tela de exercício** com estatísticas e últimas
   séries (Task 23; backend `GET /api/exercises/{id}/stats`).
3. **Offline-first na academia:** manifest + ícone + service worker (Task 27), fila local de séries
   com chave de idempotência no backend; indicador "pendente de envio".
4. **Registro rico de série:** aquecimento vs trabalho, RPE/RIR, nota por série, bisets/supersets,
   kg/lb, calculadora de anilhas, 1RM estimado visível.
5. **Programas e metas:** modelos de ficha prontos (PPL, Upper/Lower, Full body), metas de
   frequência e de composição corporal, lembretes de treino (Web Push).
6. **Catálogo profissional:** catálogo global curado (~150 exercícios com grupo, aparelho,
   instrução e mídia) e o **catálogo de grupos musculares servido pelo backend** (nome + cor hex,
   tabela própria), eliminando a lista fixa em `web/src/features/exercises/muscle-groups.ts`.
7. **Onboarding:** objetivo, nível, unidades e fuso no primeiro acesso; estados vazios com CTA.

## Fase 2 — UI/UX profissional

1. Auditoria de acessibilidade e responsividade (Task 28): contraste WCAG medido, 320px, teclado,
   `prefers-reduced-motion`, checklist §11 de `docs/brand-identity.md`.
2. Camada de cache/revalidação de dados do servidor (hoje `lib/use-resource.ts` refaz o pedido a cada
   montagem): cache por chave, revalidação em foco, atualizações otimistas e "desfazer" em ações
   destrutivas.
3. QA visual em aparelhos reais (Safari iOS instalado como PWA, Android Chrome) para cada tela.
4. Configurações: unidades, fuso, notificações; tema claro só depois (o guia exige paleta própria).

## Fase 3 — Qualidade de engenharia

1. Testes de componente (Testing Library) e **E2E com Playwright** dos fluxos críticos (cadastro,
   login, criar ficha, sessão ao vivo, offline) rodando no CI.
2. Performance: Lighthouse CI com orçamento, índices nas consultas de `workout_log`, paginação de
   `GET /api/bioimpedance`, teste de carga (k6) dentro do limite de conexões.
3. Runbook em `docs/`: deploy, rollback, restore de backup, rotação de segredos, resposta a
   incidente.

## Ordem recomendada

Pendências imediatas → Fase 0 (1, 2, 3, 4, 5, 7 primeiro) → Fase 1.1–1.3 → resto da Fase 0 (LGPD,
recuperação de conta) antes de abrir cadastro ao público → Fases 1.4–1.7, 2 e 3 em paralelo.

## Verificação

- **Infra:** monitor de uptime verde por 7 dias seguidos; boot falha de propósito sem `JWT_SECRET`
  ou sem banco; restore de um `pg_dump` do R2 num banco vazio com contagens batendo.
- **Banco:** `k6` com 50 usuários simultâneos sem `EMAXCONNSESSION`; log sem "banco local de
  fallback".
- **CI/CD:** PR no backend roda `./mvnw verify` e bloqueia merge se falhar; merge na `main` publica
  imagem e faz deploy; staging recebe deploy antes da produção.
- **Produto:** suíte Playwright verde cobrindo sessão ao vivo com rede desligada (série não duplica
  ao reconectar); Lighthouse marca o app como instalável.
- **Segurança/LGPD:** reset de senha ponta a ponta com e-mail real; export de dados retorna tudo da
  conta; Sentry recebe um erro de teste do front e do back.

---

## Decisões registradas

- **Catálogo global:** mantido. Os 16 exercícios voltaram ao Supabase quando o seed foi reexecutado
  (checksum de `R__seed_exercises.sql` mudou) e não serão removidos. Para público aberto, quem cria
  conta precisa de exercícios prontos.
- **Status:** nenhuma tarefa deste plano foi implementada ainda. Este arquivo é o plano para revisão.
