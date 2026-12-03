import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSistema, criarEstrategiasPadrao } from '../src/index.js';

const agora = () => new Date('2030-12-03T08:00:00Z');
const inicio = '2030-12-04T08:00:00Z';

function cenario(tipo, estrategias) {
  const { recursos, reservas } = criarSistema({ agora, estrategias });
  recursos.cadastrar({
    codigo: 'A', nome: 'Recurso', tipo, capacidade: 10, ativo: true,
  }, 'Carla');
  return (alteracoes = {}) => reservas.agendar({
    idReserva: 'R1', codigoRecurso: 'A', solicitante: 'Ana',
    inicio, fim: '2030-12-04T12:00:00Z', participantes: 1, ...alteracoes,
  });
}

test('RF-04: laboratório aceita exatamente 4h e respeita a capacidade', () => {
  assert.equal(cenario('LABORATORIO')({ participantes: 10 }).status, 'CONFIRMADA');
  assert.throws(() => cenario('LABORATORIO')({ fim: '2030-12-04T13:00:00Z' }), /4 horas/);
  assert.throws(() => cenario('LABORATORIO')({ participantes: 11 }), /capacidade/i);
});

test('RF-04: auditório exige pelo menos 24h de antecedência e respeita a capacidade', () => {
  const agendar = cenario('AUDITORIO');
  assert.throws(() => agendar({
    inicio: '2030-12-03T14:00:00Z', fim: '2030-12-03T15:00:00Z',
  }), /24 horas/);
  assert.throws(() => agendar({ participantes: 11 }), /capacidade/i);
  assert.equal(agendar({ participantes: 10 }).status, 'CONFIRMADA');
});

test('RF-04: equipamento aceita até 8h e exige uso individual', () => {
  const agendar = cenario('EQUIPAMENTO');
  assert.throws(() => agendar({ fim: '2030-12-04T17:00:00Z' }), /8 horas/);
  assert.throws(() => agendar({ participantes: 2 }), /individual/i);
  assert.equal(agendar({ fim: '2030-12-04T16:00:00Z' }).status, 'CONFIRMADA');
});

test('RNF-04: aceita um novo tipo com uma estratégia registrada fora do serviço', () => {
  const estrategias = criarEstrategiasPadrao();
  estrategias.set('QUADRA', {
    validar(reserva) {
      if (reserva.participantes < 2) throw new Error('Mínimo de 2 participantes');
    },
  });
  const agendar = cenario('QUADRA', estrategias);
  assert.throws(() => agendar(), /mínimo de 2/i);
  assert.equal(agendar({ participantes: 2 }).status, 'CONFIRMADA');
});
