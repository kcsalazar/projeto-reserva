import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { resolve } from 'node:path';
import { criarSistema } from './index.js';

const arquivos = new Map([
  ['/', ['index.html', 'text/html; charset=utf-8']],
  ['/app.js', ['app.js', 'text/javascript; charset=utf-8']],
  ['/style.css', ['style.css', 'text/css; charset=utf-8']],
  ['/campus.webp', ['campus.webp', 'image/webp']],
]);

function responder(resposta, status, dados) {
  resposta.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  resposta.end(JSON.stringify(dados));
}

async function lerJson(pedido) {
  if (pedido.headers['content-type']?.split(';')[0] !== 'application/json') {
    throw new Error('Envie os dados em JSON.');
  }
  let tamanho = 0;
  const partes = [];
  for await (const parte of pedido) {
    tamanho += parte.length;
    if (tamanho <= 16_384) partes.push(parte);
  }
  if (tamanho > 16_384) throw new Error('Os dados enviados excedem o limite do formulário.');
  const dados = JSON.parse(Buffer.concat(partes).toString('utf8'));
  if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
    throw new Error('Envie um objeto com os dados do formulário.');
  }
  return dados;
}

export function criarServidorWeb() {
  const { recursos, reservas, historico } = criarSistema();
  const consultas = new Map([
    ['/api/recursos', () => recursos.listar()],
    ['/api/reservas', (filtros) => reservas.agenda(filtros)],
    ['/api/disponibilidade', (filtros) => reservas.consultarDisponibilidade(filtros)],
    ['/api/historico', (filtros) => historico.consultar(filtros)],
  ]);
  const alteracoes = new Map([
    ['POST /api/recursos', ({ autor, ...dados }) => recursos.cadastrar(dados, autor)],
    ['PATCH /api/recursos', ({ autor, codigo, ...dados }) => recursos.editar(codigo, dados, autor)],
    ['DELETE /api/recursos', ({ autor, codigo }) => recursos.excluir(codigo, autor)],
    ['POST /api/reservas', ({ idReserva, solicitante, codigoRecurso, inicio, fim, participantes }) =>
      reservas.agendar({ idReserva, solicitante, codigoRecurso, inicio, fim, participantes })],
    ['PATCH /api/reservas', ({ autor, idReserva, ...dados }) => reservas.editar(idReserva, dados, autor)],
    ['DELETE /api/reservas', ({ autor, idReserva }) => reservas.excluir(idReserva, autor)],
    ['POST /api/cancelamento', ({ autor, idReserva }) => reservas.cancelar(idReserva, autor)],
  ]);
  return createServer(async (pedido, resposta) => {
    const url = URL.parse(pedido.url, 'http://localhost');
    if (!url) {
      responder(resposta, 400, { erro: 'Endereço inválido.' });
      return;
    }
    const arquivo = pedido.method === 'GET' && arquivos.get(url.pathname);
    if (arquivo) {
      try {
        const bytes = await readFile(new URL('../web/' + arquivo[0], import.meta.url));
        resposta.writeHead(200, { 'Content-Type': arquivo[1] });
        resposta.end(bytes);
      } catch {
        responder(resposta, 500, { erro: 'Falha ao abrir a interface.' });
      }
      return;
    }

    const consulta = pedido.method === 'GET' && consultas.get(url.pathname);
    const alterar = alteracoes.get(pedido.method + ' ' + url.pathname);
    try {
      if (consulta) {
        responder(resposta, 200, consulta(Object.fromEntries(url.searchParams)));
      } else if (alterar) {
        responder(resposta, pedido.method === 'POST' ? 201 : 200, alterar(await lerJson(pedido)));
      } else {
        responder(resposta, 404, { erro: 'Endereço não encontrado.' });
      }
    } catch (erro) {
      const mensagem = erro instanceof SyntaxError ? 'Os dados enviados estão inválidos.' : erro.message;
      responder(resposta, 400, { erro: mensagem });
    }
  });
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const servidor = criarServidorWeb();
  const porta = Number(process.env.PORT ?? 3000);
  servidor.on('error', (erro) => {
    console.error('Não foi possível iniciar o UniReserva:', erro.message);
    process.exitCode = 1;
  });
  servidor.listen(porta, '127.0.0.1', () => {
    console.log('UniReserva disponível em http://127.0.0.1:' + servidor.address().port);
  });
}
