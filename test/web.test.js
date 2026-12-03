import test from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { criarServidorWeb } from '../src/web.js';

test('a interface e a API compartilham a agenda e registram o histórico das alterações', async (ctx) => {
  const servidor = criarServidorWeb();
  ctx.after(() => new Promise((resolve) => servidor.close(resolve)));
  servidor.listen(0, '127.0.0.1');
  await once(servidor, 'listening');
  const base = 'http://127.0.0.1:' + servidor.address().port;
  const consultar = (rota) => fetch(base + rota);
  const enviar = (rota, method, dados) => fetch(base + rota, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(dados),
  });

  const pagina = await consultar('/');
  assert.equal(pagina.status, 200);
  const html = await pagina.text();
  assert.match(html, /data-tela="inicio" aria-labelledby="titulo-inicio"/);
  assert.match(html, /Histórico de alterações/);
  assert.match(html, /id="filtros-agenda"/);
  const foto = await consultar('/campus.webp');
  assert.equal(foto.status, 200);
  assert.equal(foto.headers.get('content-type'), 'image/webp');
  assert.ok((await foto.arrayBuffer()).byteLength > 0);
  const script = await consultar('/app.js');
  assert.match(script.headers.get('content-type'), /^text\/javascript/);
  await script.arrayBuffer();
  const oculto = await consultar('/package.json');
  assert.equal(oculto.status, 404);
  await oculto.json();

  const recurso = {
    codigo: 'LAB-01', nome: 'Laboratório Web', tipo: 'LABORATORIO',
    capacidade: 20, ativo: true, autor: 'Eduardo',
  };
  const cadastro = await enviar('/api/recursos', 'POST', recurso);
  assert.equal(cadastro.status, 201);
  assert.equal((await cadastro.json()).codigo, 'LAB-01');

  const reserva = {
    idReserva: 'R-01', codigoRecurso: 'LAB-01', solicitante: 'Joana', participantes: 3,
    inicio: '2030-12-04T12:00:00Z', fim: '2030-12-04T14:00:00Z',
  };
  const criacao = await enviar('/api/reservas', 'POST', reserva);
  assert.equal(criacao.status, 201);
  assert.equal((await criacao.json()).status, 'CONFIRMADA');
  const conflito = await enviar('/api/reservas', 'POST', { ...reserva, idReserva: 'R-02' });
  assert.equal(conflito.status, 400);
  assert.match((await conflito.json()).erro, /Conflito de horário/);

  const agendaFiltrada = await consultar('/api/reservas?codigoRecurso=LAB-01&solicitante=Joana');
  assert.deepEqual((await agendaFiltrada.json()).map((item) => item.idReserva), ['R-01']);
  const agendaSemResultado = await consultar('/api/reservas?codigoRecurso=LAB-01&solicitante=Ana');
  assert.deepEqual(await agendaSemResultado.json(), []);

  const edicao = await enviar('/api/reservas', 'PATCH', {
    idReserva: 'R-01', autor: 'Joana', fim: '2030-12-04T15:00:00Z',
  });
  assert.equal(edicao.status, 200);
  await edicao.json();
  const exclusao = await enviar('/api/reservas', 'DELETE', { idReserva: 'R-01', autor: 'Joana' });
  assert.equal(exclusao.status, 200);
  await exclusao.json();
  assert.deepEqual(await (await consultar('/api/reservas')).json(), []);

  const eventos = await (await consultar('/api/historico?entidade=RESERVA&idEntidade=R-01')).json();
  assert.deepEqual(eventos.map((item) => item.operacao), ['CRIACAO', 'EDICAO', 'EXCLUSAO']);
  assert.ok(eventos.every((item) => item.autor === 'Joana'));
  assert.deepEqual(eventos[1].camposAlterados, ['fim']);
});
