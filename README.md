# UniReserva

Sistema acadêmico da UEPG para gerenciar recursos e reservas, detectar conflitos de horário e consultar o histórico de alterações. Implementado em JavaScript com Node.js 22 e módulos ES.

## Escopo

- **Público:** professores, coordenadores, técnicos de laboratório e estudantes autorizados da UEPG.
- **Problema:** o agendamento manual de laboratórios, auditórios e equipamentos causa dupla alocação e dificulta validar regras de uso e rastrear alterações.
- **Fora do escopo:** autenticação institucional, banco de dados externo, cobranças, notificações externas e aplicativo móvel nativo.

## Equipe e papéis

| Integrante | Perfil e papel no projeto | Justificativa |
| --- | --- | --- |
| [Karoline Carvalho Salazar](https://github.com/kcsalazar) | Produto, negociação de escopo e desenvolvimento. Product Owner. | Mantém requisitos e backlog alinhados às necessidades do público da UEPG e conduz a priorização de cada sprint. |
| [Fernando Miguel Lewitzki Stoppa](https://github.com/B1plos) | Programação, arquitetura e documentação técnica. Arquiteto técnico. | Conduz as decisões registradas nos ADRs e acompanha o uso das camadas e do padrão Strategy. |
| [Eduardo Marcelo Plovas](https://github.com/EduardoMarceloPlovas) | Coordenação, desenvolvimento e documentação. Scrum Master. | Acompanha impedimentos e organiza a entrega de especificações, testes e demais evidências. |
| [Felipe Vieira da Rosa](https://github.com/FAVirConta2) | Testes e desenvolvimento. Engenheiro de qualidade. | Acompanha os critérios de aceitação, a rastreabilidade e a regressão antes da integração. |
| [Nickolas Rodrigues Cabral](https://github.com/NickolasRC) | Programação, integração contínua e auditoria do uso de IA. DevOps e desenvolvedor. | Acompanha a execução do CI e o registro das sessões de agentes para que o grupo consiga revisar seus resultados. |

## Como executar

Use uma versão atualizada do **Node.js 22 ou superior**. Na raiz do projeto, escolha o modo de execução:

| Modo | Comando | Onde abrir |
| --- | --- | --- |
| Interface web | `npm run web` | [http://127.0.0.1:3000](http://127.0.0.1:3000) |
| Menu de terminal | `npm start` | No próprio terminal |

No Windows PowerShell, use `npm.cmd run web` ou `npm.cmd start`. Deixe o terminal aberto enquanto usa a interface web. As duas interfaces usam os mesmos serviços e iniciam sessões independentes. Os dados, inclusive o histórico, ficam em memória até encerrar o processo. O autor é identificado pelo nome informado na demonstração.

### Demonstração da mudança surpresa

1. Em **Recursos → Novo recurso**, crie `LAB-01`, um laboratório ativo com capacidade 20. Informe seu nome como autor.
2. Em **Agenda → Nova reserva**, crie `R-01` para `LAB-01`, das 08h às 10h no dia seguinte. Use o seu nome como solicitante. Tente outra reserva das 09h às 11h no mesmo recurso e confira a recusa por sobreposição.
3. Edite a reserva `R-01` para terminar às 11h e depois a exclua, informando o mesmo nome de solicitante.
4. Em **Histórico**, filtre a entidade **Reserva** pelo identificador `R-01`. Confira a criação, a edição e a exclusão. Em **Ver detalhes**, veja autor, data e horário, e os valores gravados antes e depois.

No menu de terminal, as opções **1**, **5**, **7**, **9** e **11** cadastram o recurso, criam, editam e excluem a reserva e consultam o histórico. Informe data e hora em ISO 8601 com fuso, como `2026-12-04T08:00:00-03:00`.

### Testes e lint

```bash
npm ci
npm run lint
npm test
```

No PowerShell, substitua `npm` por `npm.cmd` nos três comandos. Os mesmos comandos rodam no [CI](.github/workflows/ci.yml). O [plano de teste](docs/plano-de-teste.md) relaciona as verificações aos requisitos.

## Definição de pronto

1. A história referencia os requisitos e tem critérios verificáveis.
2. Os testes de aceitação e de regressão passam, incluindo caminho esperado e casos de erro relevantes.
3. Código e documentação refletem a mesma arquitetura, os requisitos e os ADRs.
4. ESLint e testes passam no GitHub Actions.
5. As sessões de IA usadas na tarefa têm registro, com a decisão da revisão humana separada da validação automatizada.
6. O PR tem checklist preenchido e aprovação de pelo menos outro integrante.
7. O grupo consegue explicar a implementação e assume responsabilidade pelo código integrado.

## Entregáveis

| Item | Entregável | Evidência |
| --- | --- | --- |
| 1 | Histórico, branches, autoria e PRs | [Convenção de versionamento](docs/convencao-versionamento.md) · [Contribuições](docs/convencao-versionamento.md#contribuições-e-revisão) |
| 2 | Requisitos, mini-spec, histórias e backlog | [Spec](specs/requisitos.md) · [Mini-spec](specs/mini-spec.md) · [Backlog](specs/backlog.md) |
| 3 | Arquitetura e ADRs | [Diagrama](docs/arquitetura.md) · [ADR-001](docs/adr/ADR-001-arquitetura-nodejs.md) · [ADR-003](docs/adr/ADR-003-historico-centralizado.md) |
| 4 | Padrão Strategy aplicado | [ADR-002](docs/adr/ADR-002-padrao-strategy-validacao-reservas.md) · [Estratégias](src/strategies/) |
| 5 | Plano de teste, critérios, suíte e CI | [Plano e E7](docs/plano-de-teste.md) · [Testes](test/) · [CI](.github/workflows/ci.yml) |
| 6 | Configuração dos agentes e responsabilidade | [Instruções](.github/copilot-instructions.md) · [Implementador](.github/agents/implementador.agent.md) · [Revisor](.github/agents/revisor.agent.md) · [Responsabilidade](docs/convencao-versionamento.md#responsabilidade-pelo-código-integrado) |
| 7 | Registro de uso de IA | [Registro](docs/registro-ia.md) |
| 8 | Maus cheiros de código e refatoração | [Relatório](docs/relatorio-smells.md) |
| 9 | Execução e definição de pronto | [Execução](#como-executar) · [Definição de pronto](#definição-de-pronto) |

A mudança surpresa está detalhada na [análise de impacto, critérios e estimativa](docs/mudanca-surpresa-historico.md). O [índice E1 a E10](ENTREGAPARCIAL01.md) reúne os entregáveis de planejamento atualizados.
