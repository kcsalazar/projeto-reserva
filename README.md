# UniReserva

Sistema acadêmico da UEPG para cadastro de recursos, agendamento de reservas com detecção de conflitos de horário e consulta ao histórico de alterações. Desenvolvido para a disciplina de Engenharia de Software em JavaScript (Node.js 22, ES Modules).

## Escopo

- **Público:** professores, coordenadores, técnicos de laboratório e estudantes autorizados da UEPG.
- **Problema:** o agendamento manual de laboratórios, auditórios e equipamentos favorece a dupla alocação e dificulta validar regras de uso e rastrear alterações.
- **Fora do escopo:** autenticação institucional, banco de dados externo, cobranças, notificações externas e aplicativo móvel nativo.

## Funcionalidades e Regras de Negócio

- **Gestão de recursos:** cadastro, listagem, edição e exclusão de recursos (`LABORATORIO`, `AUDITORIO` e `EQUIPAMENTO`).
- **Agenda e conflitos:** criação, edição e cancelamento de reservas com bloqueio automático de horários sobrepostos para o mesmo recurso.
- **Políticas por categoria (padrão Strategy):**
  - **Laboratório:** duração máxima de 4 horas por reserva.
  - **Auditório:** agendamento com antecedência mínima de 24 horas.
  - **Equipamento:** duração máxima de 8 horas e limite de 1 participante.
- **Histórico de alterações:** registro centralizado de criação, edição e exclusão com autor, data/hora e estado anterior/posterior, mantido mesmo após a exclusão do item.
- **Duas interfaces:** aplicação web local (`web/`) e menu interativo no terminal (`src/cli.js`), ambas compartilhando os mesmos serviços.

## Estrutura do Repositório

```text
projeto-reserva/
├── .github/
│   ├── agents/               # Definições dos agentes Implementador e Revisor
│   ├── workflows/            # Pipeline de CI no GitHub Actions (lint e testes)
│   ├── copilot-instructions.md
│   └── pull_request_template.md
├── docs/
│   ├── adr/                  # Architecture Decision Records (ADR-001 a ADR-003)
│   ├── arquitetura.md        # Visão em 4 camadas e responsabilidades
│   ├── convencao-versionamento.md
│   ├── mudanca-surpresa-historico.md
│   ├── plano-de-teste.md
│   ├── registro-ia.md        # Registro das sessões assistidas por IA
│   └── relatorio-smells.md   # Levantamento e refatoração de code smells
├── specs/
│   ├── backlog.md            # Histórias de usuário (US-01 a US-10)
│   ├── mini-spec.md
│   └── requisitos.md         # Requisitos funcionais, não funcionais e rastreabilidade
├── src/
│   ├── domain/               # Entidades (Recurso, Reserva) e utilitários de data
│   ├── strategies/           # Regras de validação por tipo de recurso (Strategy)
│   ├── repositories/         # Persistência em memória (Map)
│   ├── services/             # Regras de aplicação e registro de histórico
│   ├── cli.js                # Interface de linha de comando
│   ├── web.js                # Servidor HTTP local
│   └── index.js              # Composição dos serviços e repositórios
├── test/                     # Testes automatizados (node --test)
└── web/                      # Front-end estático (HTML, CSS e JS)
```

## Como Executar

Pré-requisito: **Node.js 22** ou superior.

Na raiz do projeto, instale as dependências de desenvolvimento:

```bash
npm ci
```

Escolha o modo de execução:

- **Interface web:** `npm run web` — acesse `http://127.0.0.1:3000`
- **Menu de terminal:** `npm start` — executa direto no terminal

> No Windows PowerShell, caso a política de execução bloqueie o comando `npm`, utilize `npm.cmd run web` ou `npm.cmd start`.

### Testes e Análise Estática

```bash
npm run lint
npm test
```

### Roteiro de Demonstração (Histórico de Alterações)

1. Em **Recursos → Novo recurso**, cadastre `LAB-01` (laboratório ativo, capacidade `20`) informando seu nome como autor.
2. Em **Agenda → Nova reserva**, crie `R-01` para `LAB-01` das `08h` às `10h` no dia seguinte. Tente cadastrar outra reserva das `09h` às `11h` no mesmo recurso para confirmar a recusa por sobreposição.
3. Edite `R-01` para terminar às `11h` e, em seguida, exclua a reserva.
4. Em **Histórico**, filtre a entidade **Reserva** por `R-01` e verifique os registros de criação, edição e exclusão (autor, data/hora, antes e depois).

No terminal, o mesmo fluxo pode ser reproduzido pelas opções `1`, `5`, `7`, `9` e `11` (utilizando datas em formato ISO 8601 com fuso, por exemplo `2026-12-04T08:00:00-03:00`).

## Automação, Qualidade e Fluxo de Trabalho

O projeto combina integração contínua com diretrizes padronizadas para desenvolvimento assistido e revisão humana:

- **Integração Contínua ([ci.yml](.github/workflows/ci.yml)):** executa `npm ci`, `npm run lint` (ESLint sem avisos) e `npm test` em pushes e pull requests no Node.js 22.
- **Instruções do projeto ([copilot-instructions.md](.github/copilot-instructions.md)):** define a arquitetura em camadas, o uso obrigatório do padrão Strategy, as convenções de código e o fluxo TDD adotado pela equipe.
- **Papéis de apoio em `.github/agents/`:**
  - [Implementador](.github/agents/implementador.agent.md): atua em uma história por vez a partir dos testes já escritos pela equipe, respeitando os ADRs e validando com `npm test` e `npm run lint`.
  - [Revisor](.github/agents/revisor.agent.md): atua somente em leitura para verificar aderência aos requisitos, à arquitetura, aos testes e a possíveis code smells, sem alterar arquivos nem aprovar PRs.
- **Governança e revisão ([pull_request_template.md](.github/pull_request_template.md) e [registro-ia.md](docs/registro-ia.md)):** toda alteração passa por revisão de outro integrante, checklist de PR e registro das sessões utilizadas.

## Documentação e Entregáveis

| Área | Arquivos |
| :--- | :--- |
| Versionamento | [docs/convencao-versionamento.md](docs/convencao-versionamento.md) |
| Especificação e Backlog | [specs/requisitos.md](specs/requisitos.md), [specs/mini-spec.md](specs/mini-spec.md), [specs/backlog.md](specs/backlog.md) |
| Arquitetura e ADRs | [docs/arquitetura.md](docs/arquitetura.md), [ADR-001](docs/adr/ADR-001-arquitetura-nodejs.md), [ADR-002](docs/adr/ADR-002-padrao-strategy-validacao-reservas.md), [ADR-003](docs/adr/ADR-003-historico-centralizado.md) |
| Qualidade e Testes | [docs/plano-de-teste.md](docs/plano-de-teste.md), [docs/relatorio-smells.md](docs/relatorio-smells.md), [test/](test/) |
| Automação e IA | [.github/workflows/ci.yml](.github/workflows/ci.yml), [.github/copilot-instructions.md](.github/copilot-instructions.md), [.github/agents/](.github/agents/), [docs/registro-ia.md](docs/registro-ia.md) |
| Mudança Surpresa e Entregas | [docs/mudanca-surpresa-historico.md](docs/mudanca-surpresa-historico.md), [ENTREGAPARCIAL01.md](ENTREGAPARCIAL01.md) |

## Definição de Pronto

- A história referencia os requisitos e possui critérios verificáveis.
- Os testes de aceitação e regressão passam, cobrindo o fluxo esperado e os casos de erro relevantes.
- Código e documentação refletem a mesma arquitetura, os requisitos e os ADRs.
- ESLint e testes passam no GitHub Actions.
- As sessões de apoio usadas na tarefa estão registradas, separando validação automatizada da decisão humana.
- O PR tem o checklist preenchido e aprovação de pelo menos outro integrante.
- O grupo consegue explicar a implementação e assume responsabilidade pelo código integrado.

## Equipe e Papéis

- **Karoline Carvalho Salazar** ([@kcsalazar](https://github.com/kcsalazar)) — *Product Owner* | Produto, negociação de escopo e desenvolvimento. Mantém requisitos e backlog alinhados às necessidades do público da UEPG e conduz a priorização de cada sprint.
- **Fernando Miguel Lewitzki Stoppa** ([@B1plos](https://github.com/B1plos)) — *Arquiteto Técnico* | Programação, arquitetura e documentação técnica. Conduz as decisões registradas nos ADRs e acompanha o uso das camadas e do padrão Strategy.
- **Eduardo Marcelo Plovas** ([@EduardoMarceloPlovas](https://github.com/EduardoMarceloPlovas)) — *Scrum Master* | Coordenação, desenvolvimento e documentação. Acompanha impedimentos e organiza a entrega de especificações, testes e demais evidências.
- **Felipe Vieira da Rosa** ([@FAVirConta2](https://github.com/FAVirConta2)) — *Engenheiro de Qualidade* | Testes e desenvolvimento. Acompanha os critérios de aceitação, a rastreabilidade e a regressão antes da integração.
- **Nickolas Rodrigues Cabral** ([@NickolasRC](https://github.com/NickolasRC)) — *DevOps e Desenvolvedor* | Programação, integração contínua e auditoria do uso de IA. Acompanha a execução do CI e o registro das sessões de agentes para revisão do grupo.
