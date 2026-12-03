# ADR-001: Adoção de Node.js 22 (ESM) e Arquitetura em Camadas com Persistência em Memória

- **Status:** Aceito
- **Data:** 19/11/2026 (revisado em 30/11/2026 após o feedback da Entrega Parcial 01)

## Contexto

O projeto **UniReserva** precisa implementar um núcleo de regras de negócio confiável e altamente testável para agendamento de laboratórios, auditórios e equipamentos da universidade. A disciplina exige escolha entre Node.js (v22+) ou Java (17 + Maven), configuração de Integração Contínua (CI) com análise estática (lint) e execução de testes automatizados (TDD), além de uso controlado da cota de 200 créditos mensais do GitHub Copilot.

Precisamos de uma estrutura arquitetural que separe claramente as entidades de domínio, as estratégias de validação, o armazenamento de dados e os serviços de aplicação, sem introduzir dependências pesadas de infraestrutura (como bancos de dados relacionais externos ou frameworks web complexos) que dificultem os testes unitários e consumam tokens desnecessários nas sessões do agente.

**Pressupostos e restrições:**

- O núcleo contém as regras de negócio exercitadas por testes. O menu de terminal e o servidor HTTP local são entradas para os mesmos serviços, conforme o [diagrama](../arquitetura.md).
- O grupo tem 5 integrantes trabalhando em paralelo em histórias distintas, em duas sprints de 2 semanas.
- O agente (GitHub Copilot) só pode gerar código dentro de regras de arquitetura explícitas, escritas pelo grupo em `.github/copilot-instructions.md`.

## Requisitos não funcionais que orientam a decisão

A escolha do estilo foi ligada a dois RNF de `specs/requisitos.md`:

| RNF | O que exige | Como o estilo em camadas o atende |
|---|---|---|
| **RNF-04** — Extensibilidade | Uma nova política de validação para um novo tipo de recurso deve exigir `0` linhas modificadas no método de agendamento de `ReservaService`. | As regras por categoria ficam isoladas na camada `src/strategies/`, separada de `src/services/`. O serviço só conhece o contrato `validar(dadosReserva, recurso)`, então incluir um novo tipo é adicionar uma classe nova nessa camada, sem tocar no serviço (detalhado no `ADR-002`). |
| **RNF-01** — Desempenho | Verificar conflito e criar uma reserva com 1.000 reservas em memória deve levar menos de `50 ms` por operação. | Cada camada tem uma única responsabilidade e a chamada atravessa um caminho curto e fixo (`ReservaService` → `ReservaRepository`). A camada de persistência em memória (`Map`) elimina I/O de disco e de rede, que seria o maior custo de tempo. |

Os RNF-02 (lint sem erros) e RNF-03 (testes por requisito) também são favorecidos, porque cada camada pode ser testada e revisada isoladamente, mas não foram os fatores decisivos.

## Decisão

Adotaremos **Node.js 22 (com módulos ES — ESM)** utilizando exclusivamente o **executor de testes nativo (`node --test`)** e o **ESLint 9** para análise estática, organizando o código no **estilo arquitetural em camadas** (Sommerville, 2019, Fig. 6.8), com quatro camadas dentro de `src/`:

1. `src/domain/`: Entidades e objetos de valor do domínio (`Recurso`, `Reserva`).
2. `src/strategies/`: Políticas de validação por tipo de recurso aplicando o padrão *Strategy* (detalhado no `ADR-002`).
3. `src/repositories/`: Repositórios de persistência em memória (`RecursoRepository`, `ReservaRepository`) com interface bem definida.
4. `src/services/`: Casos de uso e orquestração das regras de negócio (`RecursoService`, `ReservaService`).

**Regra de dependência entre camadas:** `services` pode usar `domain`, `strategies` e `repositories`; `strategies` e `repositories` só usam `domain`; `domain` não importa nenhuma outra camada. Só os repositórios acessam as coleções em memória (`Map`).

Esta decisão estabelece também como regra obrigatória em `.github/copilot-instructions.md` que o agente deve respeitar as 4 camadas e não deve instalar bibliotecas externas de teste (como Jest ou Mocha) nem bancos de dados externos, mantendo o foco no domínio e na velocidade do CI.

## Padrão de projeto pretendido

- **Nome:** *Strategy* (GoF), detalhado no [`ADR-002`](./ADR-002-padrao-strategy-validacao-reservas.md).
- **Problema:** cada categoria de recurso (Laboratório, Auditório, Equipamento) tem regras de validação diferentes (`RF-04`); colocá-las em `if/else` ou `switch` dentro de `ReservaService` concentraria responsabilidades e obrigaria a alterar o serviço a cada novo tipo.
- **Consequência:** cada regra vira uma classe em `src/strategies/` com o mesmo contrato, o que atende o `RNF-04`; em troca, o projeto passa a ter mais classes pequenas e um registro de estratégias fornecido ao `ReservaService` na composição do sistema.

## Consequências

- **Positivas:**
  - Zero dependências de runtime externas: instalação e execução no GitHub Actions ocorrem em poucos segundos.
  - O runner nativo `node --test` e `node:assert/strict` do Node.js 22 eliminam problemas de configuração de transpiladores.
  - A separação entre `services`, `strategies`, `domain` e `repositories` facilita o desenvolvimento guiado por testes (TDD) e permite que cada integrante trabalhe em histórias distintas com baixo risco de conflito de merge.
  - Contexto enxuto e previsível para o GitHub Copilot, reduzindo o gasto de créditos de IA.
- **Negativas / trade-offs:**
  - Os dados ficam armazenados em memória durante o ciclo de vida da execução/teste, não persistindo em disco após o encerramento do processo (o que é adequado ao escopo acadêmico do projeto e aos testes automatizados).
  - Mais arquivos e mais indireção: uma operação simples atravessa serviço, repositório e domínio, o que aumenta o volume de código em relação a um único módulo.

## Desvantagens do estilo em camadas e como o grupo as mitiga

Sommerville (2019, p. 157) aponta duas desvantagens do estilo em camadas que afetam diretamente o UniReserva:

1. **Custo de desempenho:** cada requisição passa por várias camadas, e cada uma interpreta a chamada antes de repassá-la. Isso ameaça o `RNF-01` (< 50 ms com 1.000 reservas).
   - **Mitigação:**
     - O caminho interno usa chamadas síncronas e diretas no mesmo processo. O menu e o HTTP ficam na entrada, fora do caminho interno medido pelo RNF-01.
     - O `ReservaRepository` usa um `Map` por identificador. A verificação percorre as reservas em memória e retorna no primeiro conflito. A medição de RNF-01 verifica se a busca linear permanece aceitável para a escala de 1.000 registros.
     - O `RNF-01` tem teste automatizado em `test/reserva.test.js` que mede a operação com `performance.now()` e roda no CI a cada pull request: se uma camada nova ou uma mudança deixar a operação acima de 50 ms, o build fica vermelho e o PR não é integrado.
2. **Separação difícil entre camadas:** na prática, é fácil uma regra "vazar" para a camada errada, por exemplo `ReservaService` manipulando o `Map` diretamente ou uma regra de categoria escrita no serviço em vez de em uma *Strategy*. Isso quebra o `RNF-04` e anula o benefício do estilo. O risco é maior com código gerado pelo agente, que tende a resolver da forma mais curta.
   - **Mitigação:**
     - A regra de dependência entre camadas (seção *Decisão*) está escrita em `.github/copilot-instructions.md`, que proíbe `switch`/`if-else` por `recurso.tipo` em `ReservaService`.
     - O agente revisor (`.github/agents/revisor.agent.md`) verifica desvios do ADR em cada PR.
     - O checklist de revisão humana (`.github/pull_request_template.md`) exige confirmar que "o código segue os ADRs" antes do merge.
     - O teste de `RNF-04` em `test/strategy.test.js` injeta uma estratégia nova e comprova que o serviço aceita e usa essa política. A revisão do diff verifica se a separação de responsabilidades permanece intacta.

## Alternativas descartadas

- **Java 17 com Maven e JUnit 5:** Embora suportado pelo template da disciplina, a equipe possui maior familiaridade e agilidade com JavaScript/Node.js, que requer menos código boilerplate para configuração inicial e execução rápida de testes.
- **Node.js com Banco de Dados SQLite/PostgreSQL e ORM (Prisma/Sequelize):** Descartado porque adicionaria complexidade de migrações e I/O assíncrono que não agregam valor à avaliação das regras de negócio, padrões de projeto e testes unitários do UniReserva, além de colocar em risco o `RNF-01`.
- **Estilo repositório (Sommerville, 2019, Fig. 6.11) como estilo principal:** todos os componentes interagindo por um repositório central simplificaria o compartilhamento de dados, mas criaria um ponto único de falha e não isolaria as regras por categoria, que é o que o `RNF-04` exige.
