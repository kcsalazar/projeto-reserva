# Índice da Entrega Parcial 01 — UniReserva

Planejamento do UniReserva para a disciplina de Engenharia de Software da UEPG em 2026. Este índice aponta para a versão dos documentos que acompanha o código da entrega final.

| Item | Entregável | Arquivo |
| --- | --- | --- |
| E1 | Sistema, equipe, tema, escopo e linguagem | [README](README.md#escopo) · [Equipe e papéis](README.md#equipe-e-papéis) |
| E2 | Índice da entrega parcial | [Este índice](ENTREGAPARCIAL01.md) |
| E3 | Requisitos funcionais e não funcionais | [Spec](specs/requisitos.md) |
| E4 | Mini-spec de reserva | [Mini-spec](specs/mini-spec.md) |
| E5 | Histórias e backlog priorizado | [Backlog](specs/backlog.md) |
| E6 | Arquitetura e decisões | [Diagrama](docs/arquitetura.md) · [ADR-001](docs/adr/ADR-001-arquitetura-nodejs.md) · [ADR-002](docs/adr/ADR-002-padrao-strategy-validacao-reservas.md) |
| E7 | Plano de testes e critérios das três histórias prioritárias | [Plano](docs/plano-de-teste.md) · [Tabela de aceitação](docs/plano-de-teste.md#7-critérios-de-aceitação-das-histórias-prioritárias) |
| E8 | Definição de pronto | [Definição de pronto](README.md#definição-de-pronto) |
| E9 | Convenção de versionamento | [Convenção](docs/convencao-versionamento.md) · [Checklist de PR](.github/pull_request_template.md) |
| E10 | Agentes e regra de responsabilidade | [Instruções](.github/copilot-instructions.md) · [Implementador](.github/agents/implementador.agent.md) · [Revisor](.github/agents/revisor.agent.md) · [Responsabilidade](docs/convencao-versionamento.md#responsabilidade-pelo-código-integrado) |

## Evidências da entrega final

- [Mudança surpresa — análise de impacto, critérios e estimativa](docs/mudanca-surpresa-historico.md) e [ADR-003 — histórico centralizado](docs/adr/ADR-003-historico-centralizado.md).
- [Execução e demonstração](README.md#como-executar), [testes](test/) e [workflow do CI](.github/workflows/ci.yml).
- [Registro do uso de IA](docs/registro-ia.md), [refatoração](docs/relatorio-smells.md) e [evidências de contribuição e revisão](docs/convencao-versionamento.md#contribuições-e-revisão).
