import { createInterface } from 'node:readline';
import { criarSistema, TIPOS_RECURSO } from './index.js';

const leitor = createInterface({ input: process.stdin, output: process.stdout });
const linhas = leitor[Symbol.asyncIterator]();
const fimEntrada = Symbol('fim da entrada');
const { recursos, reservas, historico } = criarSistema();

async function ler(rotulo) {
  process.stdout.write(rotulo + ': ');
  const { value, done } = await linhas.next();
  if (done) throw fimEntrada;
  return value.trim();
}

async function lerDados(campos, opcionais = false) {
  const dados = {};
  for (const [nome, rotulo, converter = (valor) => valor] of campos) {
    const valor = await ler(rotulo + (opcionais ? ' (Enter para omitir)' : ''));
    if (valor !== '' || !opcionais) dados[nome] = converter(valor);
  }
  return dados;
}

function lerEstado(valor) {
  if (valor.toLowerCase() === 's') return true;
  if (valor.toLowerCase() === 'n') return false;
  throw new Error('Informe S ou N para o estado ativo');
}

const tipos = Object.values(TIPOS_RECURSO).join(', ');
const camposRecurso = [
  ['nome', 'Nome'], ['tipo', 'Tipo (' + tipos + ')', (valor) => valor.toUpperCase()],
  ['capacidade', 'Capacidade', Number], ['ativo', 'Ativo (S/N)', lerEstado],
];
const periodo = [
  ['inicio', 'Início ISO (ex.: 2026-12-04T08:00:00-03:00)'],
  ['fim', 'Fim ISO'],
];
const camposReserva = [
  ['codigoRecurso', 'Código do recurso'], ...periodo, ['participantes', 'Participantes', Number],
];
const filtrosHistorico = [
  ['entidade', 'Entidade (RECURSO ou RESERVA)', (valor) => valor.toUpperCase()],
  ['idEntidade', 'Código do recurso ou ID da reserva'],
  ['autor', 'Autor'],
  ['operacao', 'Operação (CRIACAO, EDICAO ou EXCLUSAO)', (valor) => valor.toUpperCase()],
];

const comandos = new Map([
  ['1', ['Cadastrar recurso', async () => {
    const codigo = await ler('Código');
    const dados = await lerDados(camposRecurso);
    return recursos.cadastrar({ codigo, ...dados }, await ler('Autor'));
  }]],
  ['2', ['Listar recursos', () => recursos.listar()]],
  ['3', ['Editar recurso', async () => {
    const codigo = await ler('Código');
    const dados = await lerDados(camposRecurso, true);
    return recursos.editar(codigo, dados, await ler('Autor'));
  }]],
  ['4', ['Excluir recurso', async () => recursos.excluir(await ler('Código'), await ler('Autor'))]],
  ['5', ['Criar reserva', async () => {
    const idReserva = await ler('ID da reserva');
    const solicitante = await ler('Solicitante');
    return reservas.agendar({ idReserva, solicitante, ...await lerDados(camposReserva) });
  }]],
  ['6', ['Consultar disponibilidade', async () => {
    const dados = await lerDados(periodo);
    const tipo = await ler('Tipo (Enter para todos)');
    return reservas.consultarDisponibilidade({ ...dados, tipo: tipo.toUpperCase() || undefined });
  }]],
  ['7', ['Editar reserva', async () => {
    const id = await ler('ID da reserva');
    const dados = await lerDados(camposReserva, true);
    return reservas.editar(id, dados, await ler('Titular'));
  }]],
  ['8', ['Cancelar reserva', async () =>
    reservas.cancelar(await ler('ID da reserva'), await ler('Titular'))]],
  ['9', ['Excluir reserva', async () =>
    reservas.excluir(await ler('ID da reserva'), await ler('Titular'))]],
  ['10', ['Consultar agenda', async () => reservas.agenda(await lerDados([
    ['codigoRecurso', 'Código do recurso'], ['solicitante', 'Solicitante'],
  ], true))]],
  ['11', ['Consultar histórico', async () => historico.consultar(await lerDados(filtrosHistorico, true))]],
]);

console.log('UniReserva • dados e histórico mantidos durante a sessão');

try {
  while (true) {
    console.log();
    for (const [numero, [titulo]] of comandos) console.log(numero + ' - ' + titulo);
    console.log('0 - Sair');
    const opcao = await ler('Opção');
    if (opcao === '0') break;
    const comando = comandos.get(opcao);
    if (!comando) {
      console.log('Opção inválida');
      continue;
    }
    try {
      const resultado = await comando[1]();
      console.log(JSON.stringify(resultado, null, 2));
    } catch (erro) {
      if (erro === fimEntrada) break;
      console.error('Erro: ' + erro.message);
    }
  }
} catch (erro) {
  if (erro !== fimEntrada) throw erro;
} finally {
  leitor.close();
}
