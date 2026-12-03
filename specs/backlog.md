# Backlog — UniReserva

A ordem prioriza valor de negócio e dependências do núcleo. As tarefas técnicas e de documentação aparecem junto das histórias.

| Ordem | Id | Tipo | Item | Requisitos | Sprint |
|---|---|---|---|---|---|
| 1 | T-01 | Arquitetura e CI | Definir separação das camadas e configurar Node.js 22, ESLint 9 e CI | RNF-02, RNF-03 | Sprint 1 |
| 2 | US-01 | História de Usuário | Como administrador acadêmico, quero cadastrar e listar laboratórios, auditórios e equipamentos para disponibilizá-los para agendamento no sistema | RF-01 | Sprint 1 |
| 3 | US-02 | História de Usuário | Como professor ou estudante autorizado, quero criar uma reserva para um recurso ativo com verificação automática de conflito de horário para evitar dupla alocação | RF-03, RNF-01 | Sprint 1 |
| 4 | US-04 | História de Usuário | Como coordenador de infraestrutura, quero que o sistema aplique regras específicas de validação por categoria de recurso (Laboratório: máx. 4h; Auditório: antecedência mín. 24h; Equipamento: máx. 8h) usando o padrão *Strategy* | RF-04, RNF-04 | Sprint 2 |
| 5 | US-03 | História de Usuário | Como usuário do sistema, quero consultar quais recursos estão disponíveis em uma faixa de data e horário (filtrando opcionalmente por categoria) antes de solicitar minha reserva | RF-02 | Sprint 2 |
| 6 | US-05 | História de Usuário | Como solicitante, quero poder cancelar uma reserva confirmada que não vou mais utilizar para liberar o horário a outros membros da universidade | RF-05 | Sprint 3 |
| 7 | US-06 | História de Usuário | Como usuário ou gestor, quero consultar a agenda de reservas filtrada por recurso ou por solicitante em ordem cronológica | RF-06 | Sprint 3 |
| 8 | US-07, US-09, US-10 | Histórias relacionadas | Registrar alterações e disponibilizar a manutenção auditada de recursos e reservas. | RF-07, RNF-01, RNF-03 | Sprint 2 se houver capacidade, senão início da Sprint 3 |
| 9 | US-08 | História de Usuário | Como auditor, quero consultar o histórico com filtros para identificar responsáveis e alterações. | RF-08, RNF-03 | Junto de US-07 |
| 10 | T-02 | Documentação | Auditar código gerado com auxílio de IA, documentar code smells encontrados e realizar ao menos uma refatoração comprovada por testes | RNF-02, RNF-03 | Sprint 3 |

A [análise de impacto e estimativa](../docs/mudanca-surpresa-historico.md) detalha a reserva de 7,5 h para US-07 e US-08 e a decisão de capacidade da Sprint 2.

## Fluxos e origem das histórias

A versão inicial do backlog reúne US-01 a US-06 no histórico do repositório
([backlog inicial registrado por Karoline](https://github.com/kcsalazar/projeto-reserva/commit/5cba255)). US-07 e US-08 vieram da [mudança surpresa](../docs/mudanca-surpresa-historico.md). US-09 e US-10 detalham ações já implementadas no mesmo item do backlog, com apoio do Codex na consolidação final. Cada integrante confirma a autoria de suas histórias em seu próprio commit ou PR.

| História | Fluxo principal | Fluxo alternativo |
| --- | --- | --- |
| US-01 | Informar código, nome, tipo e capacidade de um recurso e encontrá-lo na listagem. | Recusar código duplicado ou dados inválidos. |
| US-02 | Escolher um recurso ativo e confirmar um período livre. | Recusar a solicitação se houver sobreposição ou período inválido. |
| US-04 | Validar a reserva pela Strategy da categoria. | Informar qual limite de duração, capacidade, antecedência ou uso individual foi violado. |
| US-03 | Informar intervalo e, opcionalmente, tipo para consultar os recursos disponíveis. | Avisar quando a lista estiver vazia ou o intervalo for inválido. |
| US-05 | Cancelar como titular e liberar o horário. | Recusar cancelamento por terceiro ou de reserva já cancelada. |
| US-06 | Consultar reservas por recurso ou solicitante em ordem cronológica. | Retornar lista vazia quando o filtro não tiver correspondência. |
| US-07 | Registrar autor, data, operação e estados nas alterações bem-sucedidas. | Preservar o histórico em operações recusadas e edições sem mudança. |
| US-08 | Consultar por entidade, identificador, autor e operação. | Retornar lista vazia para filtros sem correspondência e avisar se uma enumeração for inválida. |
| US-09 | Como gestor, quero corrigir ou excluir um recurso para manter o cadastro atualizado com auditoria. Informo o recurso e o autor. A edição ou exclusão gera um evento (RF-07). | Recusar exclusão com reservas vinculadas. |
| US-10 | Como titular, quero reagendar ou excluir uma reserva para ajustar meu uso do recurso. Confirmo a operação e o sistema registra a mudança (RF-03, RF-04, RF-07). | Recusar se o autor não for o titular ou se o novo período violar uma regra de reserva. |
