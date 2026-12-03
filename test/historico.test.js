import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSistema } from '../src/index.js';

const RECURSO = {
  codigo: 'LAB-01', nome: 'Laboratório 1', tipo: 'LABORATORIO', capacidade: 20, ativo: true,
};

const PEDIDO = {
  idReserva: 'R1', codigoRecurso: 'LAB-01', solicitante: 'Ana', participantes: 10,
  inicio: '2030-12-04T08:00:00Z', fim: '2030-12-04T10:00:00Z',
};

function ambiente() {
  let momento = Date.parse('2030-12-01T10:00:00Z');
  return criarSistema({ agora: () => new Date(momento++) });
}

test('RF-07: registra criação, edição e exclusão do recurso com autor e estados', () => {
  const { recursos, historico } = ambiente();
  recursos.cadastrar(RECURSO, 'Carla');
  recursos.editar('LAB-01', { nome: 'Laboratório de Redes' }, 'Bruno');
  recursos.excluir('LAB-01', 'Carla');

  const eventos = historico.consultar({ entidade: 'RECURSO', idEntidade: 'LAB-01' });
  assert.deepEqual(eventos.map((e) => e.operacao), ['CRIACAO', 'EDICAO', 'EXCLUSAO']);
  assert.deepEqual(eventos.map((e) => e.autor), ['Carla', 'Bruno', 'Carla']);
  assert.deepEqual(eventos.map((e) => e.quando), [
    '2030-12-01T10:00:00.000Z', '2030-12-01T10:00:00.001Z', '2030-12-01T10:00:00.002Z',
  ]);
  assert.equal(eventos[0].antes, null);
  assert.equal(eventos[0].depois.nome, 'Laboratório 1');
  assert.equal(eventos[1].antes.nome, 'Laboratório 1');
  assert.equal(eventos[1].depois.nome, 'Laboratório de Redes');
  assert.deepEqual(eventos[1].camposAlterados, ['nome']);
  assert.equal(eventos[2].antes.nome, 'Laboratório de Redes');
  assert.equal(eventos[2].depois, null);
  assert.deepEqual(recursos.listar(), []);
});

test('RF-07: registra criação, edição, cancelamento e exclusão da reserva', () => {
  const { recursos, reservas, historico } = ambiente();
  recursos.cadastrar(RECURSO, 'Carla');
  reservas.agendar(PEDIDO);
  reservas.editar('R1', { inicio: '2030-12-04T09:00:00Z' }, 'Ana');
  reservas.cancelar('R1', 'Ana');
  reservas.excluir('R1', 'Ana');

  const eventos = historico.consultar({ entidade: 'RESERVA', idEntidade: 'R1' });
  assert.deepEqual(eventos.map((e) => e.operacao), ['CRIACAO', 'EDICAO', 'EDICAO', 'EXCLUSAO']);
  assert.ok(eventos.every((e) => e.autor === 'Ana'));
  assert.equal(eventos[1].antes.inicio, '2030-12-04T08:00:00.000Z');
  assert.equal(eventos[1].depois.inicio, '2030-12-04T09:00:00.000Z');
  assert.deepEqual(eventos[2].camposAlterados, ['status']);
  assert.equal(eventos[2].depois.status, 'CANCELADA');
  assert.equal(eventos[3].depois, null);
  assert.deepEqual(reservas.agenda(), []);
});

test('RF-07: operação recusada e edição sem mudança preservam os dados e o histórico', () => {
  const { recursos, reservas, historico } = ambiente();
  recursos.cadastrar(RECURSO, 'Carla');
  reservas.agendar(PEDIDO);
  assert.throws(() => recursos.cadastrar({ ...RECURSO, codigo: 'LAB-02' }, ' '), /autor/i);
  assert.throws(() => recursos.cadastrar(RECURSO, 'Carla'), /código já existe/i);
  assert.throws(() => reservas.editar('R1', { participantes: 30 }, 'Ana'), /capacidade/i);
  assert.throws(() => reservas.editar('R1', { participantes: 2 }, 'Bruno'), /titular/i);
  assert.throws(() => reservas.excluir('R1', 'Bruno'), /titular/i);
  assert.throws(() => recursos.excluir('LAB-01', 'Carla'), /reservas vinculadas/i);
  assert.throws(() => recursos.editar('LAB-01', { ativo: false }, 'Carla'), /reservas confirmadas/i);
  recursos.editar('LAB-01', { nome: RECURSO.nome }, 'Carla');
  reservas.editar('R1', { participantes: PEDIDO.participantes }, 'Ana');
  assert.equal(historico.consultar().length, 2);
  assert.equal(recursos.listar()[0].ativo, true);
  assert.equal(reservas.agenda()[0].participantes, PEDIDO.participantes);
});

test('RF-08: consulta combina filtros, tem ordem estável e protege o registro', () => {
  const { recursos, reservas, historico } = criarSistema({
    agora: () => new Date('2030-12-01T10:00:00Z'),
  });
  recursos.cadastrar(RECURSO, 'Carla');
  reservas.agendar(PEDIDO);
  const eventos = historico.consultar();
  assert.deepEqual(eventos.map((e) => e.entidade), ['RECURSO', 'RESERVA']);
  const criacoesDeAna = historico.consultar({
    operacao: 'CRIACAO', entidade: 'RESERVA', idEntidade: 'R1', autor: 'Ana',
  });
  assert.equal(criacoesDeAna.length, 1);
  assert.deepEqual(historico.consultar({ autor: 'Pessoa desconhecida' }), []);
  assert.throws(() => historico.consultar({ operacao: 'INVALIDA' }), /operação/i);
  assert.throws(() => { criacoesDeAna[0].depois.solicitante = 'Bruno'; }, TypeError);
  eventos.pop();
  assert.equal(historico.consultar().length, 2);
});

test('RF-07: rejeita edição sobreposta e libera o intervalo depois de excluir a reserva', () => {
  const { recursos, reservas, historico } = ambiente();
  recursos.cadastrar(RECURSO, 'Carla');
  reservas.agendar(PEDIDO);
  reservas.agendar({
    ...PEDIDO, idReserva: 'R2', inicio: '2030-12-04T10:00:00Z', fim: '2030-12-04T11:00:00Z',
  });
  assert.throws(() => reservas.editar('R2', { inicio: '2030-12-04T09:00:00Z' }, 'Ana'),
    /conflito de horário/i);
  reservas.excluir('R1', 'Ana');
  assert.equal(reservas.editar('R2', { inicio: '2030-12-04T09:00:00Z' }, 'Ana').status,
    'CONFIRMADA');
  assert.equal(historico.consultar({ entidade: 'RESERVA', operacao: 'EDICAO' }).length, 1);
});
