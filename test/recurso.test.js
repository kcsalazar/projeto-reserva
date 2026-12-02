import test from 'node:test';
import assert from 'node:assert/strict';
import { criarSistema } from '../src/index.js';

const laboratorio = {
  codigo: 'LAB-01', nome: 'Laboratório 1', tipo: 'LABORATORIO', capacidade: 20, ativo: true,
};

test('RF-01: cadastra e lista um recurso com seus dados', () => {
  const { recursos } = criarSistema();
  const cadastrado = recursos.cadastrar(laboratorio, 'Carla');
  assert.deepEqual({ ...cadastrado }, laboratorio);
  assert.deepEqual(recursos.listar(), [cadastrado]);
});

test('RF-01: rejeita código duplicado sem substituir o cadastro', () => {
  const { recursos } = criarSistema();
  recursos.cadastrar(laboratorio, 'Carla');
  assert.throws(() => recursos.cadastrar({ ...laboratorio, nome: 'Outro' }, 'Carla'),
    { message: 'Recurso com este código já existe' });
  assert.equal(recursos.listar()[0].nome, laboratorio.nome);
});

test('RF-01: rejeita dados inválidos e mantém o catálogo vazio', () => {
  const { recursos } = criarSistema();
  for (const alteracao of [
    { codigo: '' }, { nome: '  ' }, { tipo: 'INVALIDO' }, { capacidade: 0 },
    { capacidade: 1.5 }, { ativo: 'sim' },
  ]) {
    assert.throws(() => recursos.cadastrar({ ...laboratorio, ...alteracao }, 'Carla'));
  }
  assert.deepEqual(recursos.listar(), []);
});
