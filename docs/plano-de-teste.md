# Plano de teste — UniReserva

## 1. O que será testado

- RF-01 a RF-06 cobrem cadastro, disponibilidade, conflitos, políticas por categoria, cancelamento e agenda.
- RF-07 e RF-08 cobrem o registro e a consulta de criação, edição, exclusão e cancelamento, incluindo autoria, horário, valores e operações recusadas.
- RNF-01 a RNF-04 cobrem o limite de 50 ms com 1.000 reservas, lint sem erros ou avisos, cobertura dos RF e a inclusão de uma nova Strategy.

A [matriz de rastreabilidade](../specs/requisitos.md#rastreabilidade) indica o teste associado a cada requisito.

## 2. Níveis

| Nível | Verificação | Onde |
| --- | --- | --- |
| Unidade | Limites de duração, capacidade e antecedência, e entradas de recurso. | [Strategy](../test/strategy.test.js) e [recursos](../test/recurso.test.js) |
| Componentes | Interação dos serviços com os repositórios, políticas de reserva, agenda e histórico. | [Reservas](../test/reserva.test.js) e [histórico](../test/historico.test.js) |
| Sistema | Executar o fluxo inteiro na interface web e no menu. O teste HTTP também usa o servidor real. | [Demonstração](../README.md#demonstração-da-mudança-surpresa) e [teste web](../test/web.test.js) |
| Aceitação | Aplicar os critérios das histórias prioritárias e da mudança surpresa. | [Tabela E7](#7-critérios-de-aceitação-das-histórias-prioritárias) e [critérios do histórico](mudanca-surpresa-historico.md#critérios-de-aceitação-do-histórico) |

## 3. TDD

O primeiro cenário escolhido para US-02 é confirmar uma reserva válida para um recurso ativo e livre. O fluxo de trabalho passa pela escrita do cenário, observação da falha esperada, implementação mínima, execução da suíte e refatoração com os testes passando.

O grupo pode reproduzir as fases rodando `node --test` no conteúdo de cada commit. Na reexecução das versões registradas no Git, o resultado foi:

| Fluxo | Teste antes da implementação | Depois da implementação |
| --- | --- | --- |
| Cadastro e reserva | [8819260](https://github.com/kcsalazar/projeto-reserva/commit/8819260): as suítes novas falham porque a fachada ainda não exporta `criarSistema` e `criarEstrategiasPadrao`. | [8dc670c](https://github.com/kcsalazar/projeto-reserva/commit/8dc670c): 17 testes passaram. |
| Mudança surpresa | [fd62946](https://github.com/kcsalazar/projeto-reserva/commit/fd62946): os cinco testes novos falham porque edição, exclusão e consulta auditada ainda não estão completas. | [ff4da2a](https://github.com/kcsalazar/projeto-reserva/commit/ff4da2a): 22 testes passaram. |

O [registro de IA](registro-ia.md) identifica como os agentes foram usados.

## 4. Como registrar

Em cada PR, registrar o requisito testado, o resultado esperado, o resultado observado, se foi aprovado ou reprovado, a data e o link da execução. Os testes estão em `test/` e o histórico automático fica no [GitHub Actions](https://github.com/kcsalazar/projeto-reserva/actions).

## 5. Cronograma previsto

| Etapa | Atividade |
| --- | --- |
| Sprint 1 | Cadastro e agendamento, incluindo conflito de horário. |
| Sprint 2 | Strategy, disponibilidade e desempenho. Incluir o histórico conforme a [análise de capacidade](mudanca-surpresa-historico.md#estimativa-e-efeito-no-backlog). |
| Sprint 3 | Cancelamento, agenda, regressão do histórico e refatoração. |
| Fechamento | Executar a suíte com Node.js 22, verificar lint, demonstrar as duas interfaces e revisar o PR. |

## 6. Critério para encerrar

Os requisitos estão ligados a testes, a suíte passa integralmente, o lint retorna zero erros e avisos e o CI do PR fica verde. A revisão humana segue a [definição de pronto](../README.md#definição-de-pronto).

## 7. Critérios de aceitação das histórias prioritárias

A ordem segue o [backlog](../specs/backlog.md). Os três primeiros itens do tipo história são US-01, US-02 e US-04.

| História | Requisito | Critério verificável | Automatizável? |
| --- | --- | --- | --- |
| US-01 | RF-01 | Cadastrar um laboratório válido com código inédito faz o recurso aparecer na listagem. | Sim |
| US-01 | RF-01 | Repetir o código `LAB-01` é recusado com `Recurso com este código já existe` e o cadastro original permanece. | Sim |
| US-02 | RF-03 | Uma solicitação válida para um recurso ativo e livre gera uma reserva `CONFIRMADA`. | Sim |
| US-02 | RF-03 | Com `LAB-01` reservado das 08h às 10h, pedir o mesmo recurso das 09h às 11h é recusado por conflito. | Sim |
| US-02 | RNF-01 | Sobre 1.000 reservas em memória, verificar conflito e gravar uma nova reserva com seu evento leva menos de 50 ms. | Sim |
| US-04 | RF-04 | A reserva de laboratório por 5 h é recusada porque supera 4 h. | Sim |
| US-04 | RF-04 | A reserva de auditório solicitada 6 h antes é recusada porque exige 24 h de antecedência. | Sim |
| US-04 | RF-04 | A reserva individual de equipamento por 8 h é aceita. O mesmo pedido acima de 8 h é recusado. | Sim |

## 8. Resultados da validação local

| Data | Requisitos | Resultado esperado | Observado |
| --- | --- | --- | --- |
| 02/12/2026 | RF-01 a RF-08, RNF-01, RNF-03 e RNF-04 | Suíte de regressão integralmente aprovada em Node.js 22. | **Aprovado.** 23 testes passaram, sem falhas ou testes ignorados. O teste de 1.000 reservas passou com o limite de 50 ms. |
| 02/12/2026 | RNF-02 | Lint sem erros ou avisos. | **Aprovado.** `npm run lint` concluiu com código 0 e limite de zero avisos. |
| 02/12/2026 | RF-01, RF-02, RF-03, RF-06, RF-07 e RF-08 | Demonstrar cadastro, reserva, filtros, edição, exclusão e consulta de valores anteriores e posteriores. | **Aprovado.** Fluxo no Chromium e operações de cadastro, criação, edição, exclusão e histórico pelo menu de terminal. |
