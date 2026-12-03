# Registro de uso de IA — UniReserva

## Saldo de cada integrante no início

- **Karoline Carvalho Salazar (`@kcsalazar`):** 200 créditos (0% consumido do plano GitHub Copilot Student) — verificado em 19/11/2026.
- **Fernando Miguel Lewitzki Stoppa (`@B1plos`):** 200 créditos (0% consumido do plano GitHub Copilot Student) — verificado em 19/11/2026.
- **Eduardo Marcelo Plovas (`@EduardoMarceloPlovas`):** 200 créditos (0% consumido do plano GitHub Copilot Student) — verificado em 19/11/2026.
- **Felipe Vieira da Rosa (`@FAVirConta2`):** 200 créditos (0% consumido do plano GitHub Copilot Student) — verificado em 19/11/2026.
- **Nickolas Rodrigues Cabral (`@NickolasRC`):** 200 créditos (0% consumido do plano GitHub Copilot Student) — verificado em 19/11/2026.

> **Nota da Entrega Parcial 01:** Conforme as regras da disciplina, toda a etapa de planejamento (`specs/requisitos.md`, `specs/backlog.md`, `docs/adr/`, `docs/arquitetura.md`, `docs/plano-de-teste.md`, `docs/convencao-versionamento.md` e configuração de `.github/copilot-instructions.md` e `.github/agents/`) foi elaborada pela equipe **sem acionar o modo agente do GitHub Copilot para geração de código**, preservando 100% dos créditos para as Sprints de implementação e para a mudança surpresa.

## Registro de sessões

| Data | Integrante | História / Tarefa | Agente utilizado | O que foi pedido | Decisão do grupo (Aceito / Ajustado / Rejeitado e por quê) | Créditos / % consumido |
|---|---|---|---|---|---|---|
| 19/11/2026 | Equipe completa | Entrega Parcial 01 (Planejamento, Spec, ADRs, CI e Agentes) | Nenhum (Redigido sem gastar créditos do Copilot) | Estruturação manual dos documentos da Seção 1 e pipeline inicial de CI | **Aceito:** Documentação revisada pelo grupo para servir de contexto enxuto nas próximas sprints. | 0 créditos (0%) |

## Balanço final (Parcial — Etapa de Planejamento)

- **Total de créditos consumidos na Entrega Parcial 01:** `0` créditos em todas as contas do grupo.
- **Reserva para as Sprints 1 a 3 e mudança surpresa:** `200` créditos disponíveis por integrante (total de `1.000` créditos somados nos 5 integrantes da equipe).
- **Estratégia de economia configurada:** Sessões curtas, uma única história por sessão, testes escritos previamente pelo humano (TDD) e arquivos `.github/copilot-instructions.md` + `.github/agents/` enxutos para minimizar leitura desnecessária de tokens.

## Fechamento e mudança surpresa · 02/12/2026

| Data | Solicitante | Ferramenta | Pedido | Resultado técnico e evidência | Créditos do Copilot |
| --- | --- | --- | --- | --- | --- |
| 02/12/2026 | Eduardo Marcelo Plovas | Codex (ChatGPT) | Implementar o núcleo de reservas e registrar criação, edição e exclusão (RF-01 a RF-08). | Serviços, menu, histórico e testes incluídos na proposta. A [suíte do histórico](../test/historico.test.js) verifica autoria, horário, estados e operações recusadas. | 0 nesta sessão |
| 02/12/2026 | Eduardo Marcelo Plovas | Codex (ChatGPT) | Consolidar a validação comum de criação e edição sem quebrar o RNF-04. | **Ajustado.** A primeira versão passava a data de solicitação como terceiro argumento da Strategy, divergindo do contrato do ADR-002. O [commit de correção](https://github.com/kcsalazar/projeto-reserva/commit/440704e) colocou a data nos dados da reserva e restaurou `validar(dadosReserva, recurso)`. Os [testes](../test/strategy.test.js) verificam a antecedência do auditório e a extensão com outra Strategy. | 0 nesta sessão |
| 02/12/2026 | Eduardo Marcelo Plovas | Codex (ChatGPT) | Criar interface web local e complementar a agenda com filtros de recurso e solicitante (RF-06). | A interface usa os mesmos serviços do menu e os filtros foram verificados pelo [teste web](../test/web.test.js) e no navegador. Eduardo publicou e abriu a versão no próprio computador. | 0 nesta sessão |
| 02/12/2026 | Eduardo Marcelo Plovas | Codex (ChatGPT) | Consolidar a entrega final e conferir as evidências da rubrica. | Documentação consolidada e validação local registrada no [plano de teste](plano-de-teste.md#8-resultados-da-validação-local). A aprovação humana será registrada no [PR #6](https://github.com/kcsalazar/projeto-reserva/pull/6). | 0 nesta sessão |
| 02/12/2026 | Eduardo Marcelo Plovas | Codex (ChatGPT) e geração de imagem no ChatGPT | Adicionar uma tela inicial e modernizar a interface web. | A tela inicial resume recursos ativos, próximas reservas e alterações da sessão. A imagem do campus é ilustrativa. O fluxo de reservas foi validado no Chromium, e Eduardo confirmou que o painel abriu no Windows. | 0 nesta sessão |

Os saldos de abertura correspondem ao planejamento. As sessões acima usaram o Codex no ChatGPT. O consumo de sessões realizadas fora deste ambiente deve ser conferido nos painéis individuais.
