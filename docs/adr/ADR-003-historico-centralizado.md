# ADR-003 · Histórico centralizado de alterações

## Contexto

A mudança surpresa exige consultar quem criou, editou ou excluiu recursos e reservas, quando isso ocorreu e quais dados mudaram. RF-01, RF-03 e RF-05 ganharam efeitos de auditoria. RF-02 e RF-06 continuam dependendo do estado atual das reservas. O armazenamento do projeto é em memória e a operação de reserva continua sujeita ao limite do RNF-01.

## Decisão

Centralizar a montagem e a consulta dos eventos em `HistoricoService` e armazená-los em um `HistoricoRepository` em memória. Os serviços de recurso e reserva continuam responsáveis por validar suas operações e informam ao histórico a identidade, a entidade e os estados envolvidos. O histórico valida autor e horário, executa a mutação síncrona e anexa o evento se ela concluir. Cada evento guarda sequência, operação, autor, horário ISO UTC e estados anterior e posterior. O cancelamento é uma edição de status. A sequência ordena eventos com o mesmo horário.

Uma alternativa seria espalhar a gravação pelos métodos de cadastro, edição, exclusão e cancelamento. Isso reduziria a dependência explícita dos serviços com o histórico, mas repetiria o formato do evento, a validação do autor e a maneira de tirar cópias dos dados. O risco seria deixar uma operação sem registro ou gerar entradas incompatíveis na mesma consulta.

## Status

Implementado na branch da mudança surpresa e incluído na versão final proposta. A aprovação humana é registrada no pull request.

## Consequências

O formato dos eventos e os filtros ficam em um só lugar. A consulta continua disponível depois da exclusão do objeto, enquanto o processo estiver ativo. O custo assumido é a dependência dos serviços de escrita do serviço de histórico e o uso de memória que cresce com os eventos e suas cópias. A consulta filtra e ordena os eventos em memória. Um reinício encerra a sessão e elimina os dados, de acordo com o ADR-001. Uma futura persistência externa exigirá tratar mutação e evento em uma mesma transação.

**Verificação:** [testes do histórico](../../test/historico.test.js) e [teste do RNF-01](../../test/reserva.test.js).
