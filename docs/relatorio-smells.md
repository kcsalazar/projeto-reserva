# Relatório de code smells e refatoração — UniReserva

## Código duplicado na validação de reservas

| Item | Evidência |
| --- | --- |
| Origem | Implementação assistida pelo Codex. [Versão anterior à refatoração](https://github.com/kcsalazar/projeto-reserva/blob/ff4da2a/src/services/ReservaService.js). |
| Onde | Métodos `agendar` e `editar` em `src/services/ReservaService.js`. |
| Problema | Ambos buscavam o recurso, verificavam estado e conflito, escolhiam a Strategy e chamavam a validação. Uma correção em um caminho poderia faltar no outro. |
| Refatoração | [Commit a6daab1](https://github.com/kcsalazar/projeto-reserva/commit/a6daab1) extraiu `#validarAgendamento`. A edição fornece o ID da própria reserva para que a consulta de conflito ignore esse registro. |
| Compatibilidade | [Commit 440704e](https://github.com/kcsalazar/projeto-reserva/commit/440704e) consolidou o contrato `validar(dadosReserva, recurso)`, preservando a extensão de políticas prevista no RNF-04. |
| Verificação | Em Node.js 22, 22 testes passaram no commit anterior e 22 passaram logo após a refatoração. Na entrega final, 23 testes passaram, incluindo a integração web. |

## Antes e depois

Antes, a criação continha este trecho, repetido na edição com o ID da reserva:

```js
const recurso = this.#recursos.buscar(reserva.codigoRecurso);
if (!recurso) throw new Error('Recurso não encontrado');
if (!recurso.ativo) throw new Error('Recurso inativo');
if (this.#reservas.existeConflito(recurso.codigo, reserva.inicioMs, reserva.fimMs)) {
  throw new Error('Conflito de horário para este recurso');
}
```

Depois, os dois casos passaram a delegar as regras comuns ao mesmo método privado:

```js
// agendar
this.#validarAgendamento(reserva, dados.dataSolicitacao);

// editar
this.#validarAgendamento(depois, undefined, idReserva);
```

Os casos de [sobreposição e horários consecutivos](../test/reserva.test.js), [edição sobreposta e auditoria](../test/historico.test.js) e [políticas de categoria e extensibilidade](../test/strategy.test.js) verificam que as regras continuam valendo nos dois caminhos.
