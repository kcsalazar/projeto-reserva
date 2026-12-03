import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSistema } from '../src/index.js';

function horario(hora) {
  return '2030-12-04T' + hora + ':00Z';
}

function ambiente() {
  const sistema = criarSistema({ agora: () => new Date('2030-12-01T00:00:00Z') });
  for (const [codigo, tipo, ativo] of [
    ['LAB-01', 'LABORATORIO', true],
    ['LAB-02', 'LABORATORIO', true],
    ['LAB-03', 'LABORATORIO', false],
    ['AUD-01', 'AUDITORIO', true],
  ]) {
    sistema.recursos.cadastrar({ codigo, nome: codigo, tipo, capacidade: 20, ativo }, 'Carla');
  }
  return sistema;
}

function pedido(alteracoes = {}) {
  return {
    idReserva: 'R1', codigoRecurso: 'LAB-01', solicitante: 'Ana',
    inicio: horario('08:00'), fim: horario('10:00'), participantes: 10, ...alteracoes,
  };
}

test('RF-03: confirma pedido válido e permite horários consecutivos', () => {
  const { reservas } = ambiente();
  assert.equal(reservas.agendar(pedido()).status, 'CONFIRMADA');
  const seguinte = reservas.agendar(pedido({
    idReserva: 'R2', inicio: horario('10:00'), fim: horario('11:00'),
  }));
  assert.equal(seguinte.status, 'CONFIRMADA');
  assert.equal(reservas.agenda({ codigoRecurso: 'LAB-01' }).length, 2);
});

test('RF-03: bloqueia sobreposições no mesmo recurso e permite outro recurso', () => {
  const { reservas } = ambiente();
  reservas.agendar(pedido());
  for (const [inicio, fim] of [['09:00', '11:00'], ['07:00', '09:00'], ['08:00', '10:00']]) {
    assert.throws(() => reservas.agendar(pedido({
      idReserva: 'R2', inicio: horario(inicio), fim: horario(fim),
    })), /conflito de horário/i);
  }
  assert.equal(reservas.agendar(pedido({ idReserva: 'R2', codigoRecurso: 'LAB-02' })).status,
    'CONFIRMADA');
});

test('RF-03: rejeita recurso inexistente ou inativo, intervalo inválido e ID repetido', () => {
  const { reservas } = ambiente();
  assert.throws(() => reservas.agendar(pedido({ codigoRecurso: 'X' })), /não encontrado/i);
  assert.throws(() => reservas.agendar(pedido({ codigoRecurso: 'LAB-03' })), /inativo/i);
  assert.throws(() => reservas.agendar(pedido({ fim: horario('08:00') })), /fim/i);
  assert.throws(() => reservas.agendar(pedido({ inicio: '2030-02-30T08:00:00Z' })), /inválid/i);
  reservas.agendar(pedido());
  assert.throws(() => reservas.agendar(pedido({
    inicio: horario('10:00'), fim: horario('11:00'),
  })), /identificador/i);
});

test('RF-02: filtra por período e tipo, excluindo recursos inativos e ocupados', () => {
  const { reservas } = ambiente();
  reservas.agendar(pedido({ inicio: horario('14:00'), fim: horario('16:00') }));
  const periodo = { inicio: horario('15:00'), fim: horario('17:00') };
  const codigos = (filtro) => reservas.consultarDisponibilidade(filtro).map((r) => r.codigo);
  assert.deepEqual(codigos({ ...periodo, tipo: 'LABORATORIO' }), ['LAB-02']);
  assert.deepEqual(codigos(periodo), ['LAB-02', 'AUD-01']);
  assert.deepEqual(codigos({
    inicio: horario('16:00'), fim: horario('17:00'), tipo: 'LABORATORIO',
  }), ['LAB-01', 'LAB-02']);
});

test('RF-02: rejeita datas inválidas e intervalo invertido', () => {
  const { reservas } = ambiente();
  assert.throws(() => reservas.consultarDisponibilidade({ inicio: 'amanhã', fim: horario('17:00') }),
    /inválid/i);
  assert.throws(() => reservas.consultarDisponibilidade({
    inicio: horario('18:00'), fim: horario('17:00'),
  }), /fim/i);
});

test('RF-05: cancela pelo titular e libera o horário', () => {
  const { reservas } = ambiente();
  reservas.agendar(pedido());
  assert.equal(reservas.cancelar('R1', 'Ana').status, 'CANCELADA');
  assert.equal(reservas.agendar(pedido({ idReserva: 'R2', solicitante: 'Bia' })).status,
    'CONFIRMADA');
  assert.equal(reservas.agenda({ codigoRecurso: 'LAB-01' }).length, 2);
});

test('RF-05: recusa cancelamento por terceiro, repetido ou de reserva inexistente', () => {
  const { reservas } = ambiente();
  reservas.agendar(pedido());
  assert.throws(() => reservas.cancelar('R1', 'Bia'), /titular/i);
  assert.equal(reservas.agenda()[0].status, 'CONFIRMADA');
  assert.throws(() => reservas.cancelar('X', 'Ana'), /não encontrada/i);
  reservas.cancelar('R1', 'Ana');
  assert.throws(() => reservas.cancelar('R1', 'Ana'), /já cancelada/i);
});

test('RF-06: ordena pelo instante de início, filtra e retorna lista vazia sem correspondência', () => {
  const { reservas } = ambiente();
  reservas.agendar(pedido({ inicio: horario('12:00'), fim: horario('13:00') }));
  reservas.agendar(pedido({ idReserva: 'R2' }));
  reservas.agendar(pedido({ idReserva: 'R3', codigoRecurso: 'LAB-02', solicitante: 'Bia' }));
  assert.deepEqual(reservas.agenda({ solicitante: 'Ana' }).map((r) => r.idReserva), ['R2', 'R1']);
  assert.deepEqual(reservas.agenda({ codigoRecurso: 'LAB-02' }).map((r) => r.idReserva), ['R3']);
  assert.deepEqual(reservas.agenda({ codigoRecurso: 'LAB-02', solicitante: 'Ana' }), []);
  assert.deepEqual(reservas.agenda({ solicitante: 'X' }), []);
});

test('RNF-01: verifica conflito e grava em menos de 50 ms com 1.000 reservas', () => {
  const { reservas } = ambiente();
  const inicio = Date.parse('2030-12-04T00:00:00Z');
  const hora = 60 * 60 * 1000;
  for (let i = 0; i < 1000; i++) {
    reservas.agendar(pedido({
      idReserva: 'BASE-' + i, inicio: new Date(inicio + i * hora),
      fim: new Date(inicio + (i + 1) * hora),
    }));
  }
  const nova = pedido({
    idReserva: 'NOVA', inicio: new Date(inicio + 1000 * hora),
    fim: new Date(inicio + 1001 * hora),
  });
  const antes = performance.now();
  const reserva = reservas.agendar(nova);
  const duracao = performance.now() - antes;
  assert.equal(reserva.status, 'CONFIRMADA');
  assert.ok(duracao < 50, 'Operação demorou ' + duracao.toFixed(2) + ' ms');
});
