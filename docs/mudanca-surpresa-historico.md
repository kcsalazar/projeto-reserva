# Mudança surpresa · Histórico de alterações

O UniReserva registra **quem**, **quando** e **o que** mudou em toda criação, edição ou exclusão bem-sucedida de recurso ou reserva. A consulta continua funcionando depois da exclusão do item. Nesta versão acadêmica, os dados ficam em memória durante a sessão.

## Análise de impacto

| Requisito de origem | Efeito da mudança | Arquivos alterados e verificação |
| --- | --- | --- |
| RF-01 · Cadastro e listagem | O cadastro recebe o autor. Edição e exclusão de recurso preservam o código como identificador. A exclusão é recusada enquanto houver reservas vinculadas. | [RecursoService](../src/services/RecursoService.js), [RecursoRepository](../src/repositories/RecursoRepository.js), [testes de recurso](../test/recurso.test.js) e [histórico](../test/historico.test.js). |
| RF-02 e RF-03 · Disponibilidade e criação | Criar uma reserva gera evento. Ao editar a reserva, o próprio ID é ignorado na busca de conflito. A nova data ainda precisa estar disponível. Excluir ou cancelar libera o horário. | [ReservaService](../src/services/ReservaService.js), [ReservaRepository](../src/repositories/ReservaRepository.js), [testes de reserva](../test/reserva.test.js) e [histórico](../test/historico.test.js). |
| RF-04 e RNF-04 · Políticas por categoria | A edição usa a mesma validação Strategy da criação. Uma validação recusada não gera evento. O serviço continua aceitando políticas registradas externamente. | [ReservaService](../src/services/ReservaService.js), [testes de Strategy](../test/strategy.test.js) e [histórico](../test/historico.test.js). |
| RF-05 e RF-06 · Cancelamento e agenda | Cancelar mantém a reserva na agenda com status cancelado e registra a edição do status. Excluir remove a reserva da agenda, mantendo o evento e a cópia dos dados anteriores. | [ReservaService](../src/services/ReservaService.js), [testes de reserva](../test/reserva.test.js) e [histórico](../test/historico.test.js). |
| RF-07 e RF-08 · Auditoria e consulta | Gravação e consulta centralizadas, com filtros por entidade, identificador, autor e operação. | [HistoricoService](../src/services/HistoricoService.js), [HistoricoRepository](../src/repositories/HistoricoRepository.js), [menu](../src/cli.js), [interface web](../web/app.js), [teste HTTP](../test/web.test.js) e [histórico](../test/historico.test.js). |
| RNF-01 a RNF-03 · Desempenho e qualidade | A medição da criação agora inclui o registro do evento. Os testes do histórico entram na suíte do CI e o lint reprova avisos. | [Teste de desempenho](../test/reserva.test.js), [suíte do histórico](../test/historico.test.js) e [CI](../.github/workflows/ci.yml). |

## Critérios de aceitação do histórico

| Operação | Cenário e resultado verificável |
| --- | --- |
| Criação | Ao cadastrar `LAB-01` como Carla e criar `R1` como Ana, cada operação gera um evento `CRIACAO` com o autor, a hora fornecida pelo relógio, `antes = null` e o estado cadastrado em `depois`. |
| Edição | Ao mudar o nome de `LAB-01`, o evento `EDICAO` contém o nome anterior, o novo e `camposAlterados = ['nome']`. A edição de período e o cancelamento de uma reserva registram o campo afetado. |
| Exclusão | Ao excluir `R1` ou um recurso sem reservas associadas, ele deixa a consulta operacional. O histórico mantém o estado anterior, com `depois = null`, autor, data e operação `EXCLUSAO`. |
| Consulta | Ao combinar filtros de entidade, identificador, autor e operação, retornam apenas os eventos que satisfazem todos os filtros. Sem correspondência, retorna lista vazia. Empates de horário mantêm a ordem de registro. |
| Rejeição | Uma tentativa de editar reserva alheia, sobrepor horários ou excluir um recurso com vínculos não muda o estado e não gera evento. Repetir os valores atuais também não gera evento. |

Todos os cenários são automatizados em [`test/historico.test.js`](../test/historico.test.js). A decisão arquitetural está no [ADR-003](adr/ADR-003-historico-centralizado.md).

## Estimativa e efeito no backlog

| Trabalho incremental | Estimativa |
| --- | ---: |
| Cruzar requisitos existentes, definir autoria, campos e critérios | 1 h |
| Escrever e executar testes de criação, edição, exclusão, consulta e rejeição | 1,5 h |
| Integrar a auditoria aos serviços e implementar a consulta | 2,5 h |
| Atualizar ADR e documentação, adaptar o menu e validar a regressão | 1,5 h |
| Revisar o PR e tratar ajustes | 1 h |
| **Total planejado** | **7,5 h** |

A estimativa cobre a feature em cima do núcleo de reservas. O backlog original põe US-04 e US-03 na Sprint 2, sem informar capacidade livre. A recomendação é incluir US-07 e US-08 na Sprint 2 se houver pelo menos 7,5 horas disponíveis, incluindo a revisão. Se a capacidade estiver ocupada, mover as duas histórias juntas para o início da Sprint 3, antes de T-02, mantendo US-05 e US-06 conforme a capacidade real. A funcionalidade está na versão final. A estimativa representa esforço planejado, e a alocação por sprint depende da capacidade real do grupo.
