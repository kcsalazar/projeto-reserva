# Entrega Parcial 01 — UniReserva

Este documento serve como **índice oficial da Entrega Parcial 01** do projeto **UniReserva** (Disciplina de Engenharia de Software — UEPG, 2026), apontando para a localização exata de todos os entregáveis de planejamento e configuração exigidos na Seção 1, com links para o planejamento e para a mudança surpresa.

---

## 👥 Equipe e Papéis

| Integrante | Usuário GitHub | Papel Principal |
| :--- | :--- | :--- |
| **Karoline Carvalho Salazar** | [@kcsalazar](https://github.com/kcsalazar) | Product Owner (PO) e Desenvolvedora |
| **Fernando Miguel Lewitzki Stoppa** | [@B1plos](https://github.com/B1plos) | Arquiteto Técnico e Desenvolvedor |
| **Eduardo Marcelo Plovas** | [@EduardoMarceloPlovas](https://github.com/EduardoMarceloPlovas) | Scrum Master e Desenvolvedor |
| **Felipe Vieira da Rosa** | [@FAVirConta2](https://github.com/FAVirConta2) | Engenheiro de Qualidade (QA) e Desenvolvedor |
| **Nickolas Rodrigues Cabral** | [@NickolasRC](https://github.com/NickolasRC) | DevOps / CI, Auditoria de IA e Desenvolvedor |

---

## 🗂️ Índice dos Entregáveis (Seção 1 — Planejamento e Configuração)

| Item | Entregável | Arquivo |
| --- | --- | --- |
| E1 | Sistema, equipe, tema, escopo e linguagem | [README](README.md) |
| E2 | Índice da entrega parcial | [Este índice](ENTREGAPARCIAL01.md) |
| E3 | Requisitos funcionais e não funcionais | [Requisitos](specs/requisitos.md) |
| E4 | Mini-spec de reserva | [Mini-spec](specs/mini-spec.md) |
| E5 | Histórias e backlog | [Backlog](specs/backlog.md) |
| E6 | Arquitetura e decisões | [Diagrama](docs/arquitetura.md) · [ADR-001](docs/adr/ADR-001-arquitetura-nodejs.md) · [ADR-002](docs/adr/ADR-002-padrao-strategy-validacao-reservas.md) |
| E7 | Plano de testes e critérios | [Plano de testes](docs/plano-de-teste.md) |
| E8 | Definição de pronto | [README](README.md) |
| E9 | Convenção de versionamento | [Convenção](docs/convencao-versionamento.md) |
| E10 | Configuração dos agentes e regra de responsabilidade | [Instruções](.github/copilot-instructions.md) · [Implementador](.github/agents/implementador.agent.md) · [Revisor](.github/agents/revisor.agent.md) |

## Mudança surpresa e evidências da entrega

- [Histórico de alterações: impacto, critérios e estimativa](docs/mudanca-surpresa-historico.md)
- [ADR-003: Histórico centralizado](docs/adr/ADR-003-historico-centralizado.md)
- [CI](.github/workflows/ci.yml), [registro de IA](docs/registro-ia.md) e [relatório de refatoração](docs/relatorio-smells.md)

---

## 📌 Resumo do Sistema: UniReserva

O **UniReserva** é um sistema para agendamento e controle de reservas de espaços e recursos acadêmicos da universidade (**Laboratórios**, **Auditórios** e **Equipamentos**).

* **Linguagem e Runtime:** Node.js v22+ (JavaScript ESM), com executor de testes nativo (`node --test`) e análise estática via ESLint v9.
* **Padrão de Projeto Aplicado:** **Strategy** ([`ADR-002`](./docs/adr/ADR-002-padrao-strategy-validacao-reservas.md)), responsável por isolar as regras de negócio e limites de reserva específicos de cada categoria de recurso (`LaboratorioReservaStrategy`, `AuditorioReservaStrategy` e `EquipamentoReservaStrategy`).
* **Uso de Agentes nesta Etapa:** Em conformidade com as regras da disciplina, todo o planejamento, especificação (`specs/`), decisões arquiteturais (`docs/adr/`), plano de testes e instruções de agentes (`.github/`) foram redigidos e revisados pela equipe, **sem consumo de créditos de codificação do GitHub Copilot**.

*Revisado pela equipe UniReserva para a Entrega Parcial 01.*
