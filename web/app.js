const tipos = { LABORATORIO: 'Laboratório', AUDITORIO: 'Auditório', EQUIPAMENTO: 'Equipamento' };
const operacoes = { CRIACAO: 'Criação', EDICAO: 'Edição', EXCLUSAO: 'Exclusão' };
const entidades = { RECURSO: 'Recurso', RESERVA: 'Reserva' };
const campos = {
  codigo: 'Código', nome: 'Nome', tipo: 'Tipo', capacidade: 'Capacidade', ativo: 'Estado',
  idReserva: 'ID da reserva', codigoRecurso: 'Recurso', solicitante: 'Solicitante',
  inicio: 'Início', fim: 'Fim', participantes: 'Participantes', status: 'Status',
};
const formatoData = new Intl.DateTimeFormat('pt-BR', { dateStyle: 'short', timeStyle: 'short' });
const editor = document.querySelector('#editor');
const formEditor = document.querySelector('#form-editor');
const filtrosAgenda = document.querySelector('#filtros-agenda');
const filtrosHistorico = document.querySelector('#filtros-historico');
const detalhe = document.querySelector('#detalhe');
let recursos = [];
let acaoAtual;

function elemento(tag, texto, classe) {
  const no = document.createElement(tag);
  if (texto !== undefined) no.textContent = texto;
  if (classe) no.className = classe;
  return no;
}

function mensagem(seletor, texto, erro = false) {
  const destino = document.querySelector(seletor);
  destino.hidden = !texto;
  destino.textContent = texto;
  destino.classList.toggle('erro', erro);
}

async function api(caminho, { metodo = 'GET', dados, filtro } = {}) {
  const busca = filtro ? '?' + new URLSearchParams(filtro) : '';
  const resposta = await fetch('/api/' + caminho + busca, {
    method: metodo,
    headers: dados ? { 'Content-Type': 'application/json' } : undefined,
    body: dados ? JSON.stringify(dados) : undefined,
  });
  const json = await resposta.json();
  if (!resposta.ok) throw new Error(json.erro);
  return json;
}

function valores(formulario) {
  return Object.fromEntries(Array.from(new FormData(formulario), ([chave, valor]) =>
    [chave, valor.trim()]));
}

function filtros(formulario) {
  return Object.fromEntries(Object.entries(valores(formulario)).filter(([, valor]) => valor));
}

function dataLocal(iso) {
  const data = new Date(iso);
  return new Date(data.getTime() - data.getTimezoneOffset() * 60_000).toISOString().slice(0, 19);
}

function preencherTipos(selecao, opcional = false) {
  selecao.replaceChildren(new Option(opcional ? 'Todos os tipos' : 'Selecione o tipo', ''));
  for (const [valor, nome] of Object.entries(tipos)) selecao.add(new Option(nome, valor));
}

function renderizarTabela(destino, colunas, linhas, vazio) {
  if (!linhas.length) {
    destino.replaceChildren(elemento('p', vazio, 'vazio'));
    return;
  }
  const tabela = elemento('table');
  const cabecalho = tabela.createTHead().insertRow();
  for (const nome of colunas) {
    const coluna = elemento('th', nome);
    coluna.scope = 'col';
    cabecalho.append(coluna);
  }
  const corpo = tabela.createTBody();
  for (const linha of linhas) {
    const tr = corpo.insertRow();
    for (const conteudo of linha) tr.insertCell().append(conteudo);
  }
  destino.replaceChildren(tabela);
}

function botoes(rotulos) {
  const grupo = elemento('div', undefined, 'acoes-linha');
  for (const [nome, abrir] of rotulos) {
    const botao = elemento('button', nome, nome === 'Excluir' ? 'simples perigo' : 'simples');
    botao.type = 'button';
    botao.addEventListener('click', abrir);
    grupo.append(botao);
  }
  return grupo;
}

function etiqueta(texto, classe = '') {
  return elemento('span', texto, ('etiqueta ' + classe).trim());
}

function renderizarRecursos() {
  document.querySelector('#contagem-recursos').textContent = recursos.length;
  const linhas = recursos.map((item) => [
    item.codigo, item.nome, tipos[item.tipo] ?? item.tipo, String(item.capacidade),
    etiqueta(item.ativo ? 'Ativo' : 'Inativo', item.ativo ? '' : 'neutra'),
    botoes([
      ['Editar', () => abrirRecurso(item)],
      ['Excluir', () => confirmar('Excluir recurso', item.codigo, 'recursos', 'DELETE', 'codigo', 'Recurso excluído.')],
    ]),
  ]);
  renderizarTabela(document.querySelector('#lista-recursos'),
    ['Código', 'Nome', 'Tipo', 'Capacidade', 'Estado', 'Ações'], linhas,
    'Nenhum recurso cadastrado. Use “Novo recurso” para começar.');
}

function renderizarReservas(reservas) {
  document.querySelector('#contagem-reservas').textContent = reservas.length;
  const linhas = reservas.map((item) => {
    const ativa = item.status === 'CONFIRMADA';
    const apagar = ['Excluir', () => confirmar('Excluir reserva', item.idReserva, 'reservas',
      'DELETE', 'idReserva', 'Reserva excluída.')];
    const acoes = ativa ? [
      ['Editar', () => abrirReserva(item)],
      ['Cancelar', () => confirmar('Cancelar reserva', item.idReserva, 'cancelamento',
        'POST', 'idReserva', 'Reserva cancelada.')],
      apagar,
    ] : [apagar];
    return [
      item.idReserva, item.codigoRecurso, item.solicitante, formatoData.format(new Date(item.inicio)),
      formatoData.format(new Date(item.fim)), etiqueta(ativa ? 'Confirmada' : 'Cancelada', ativa ? '' : 'neutra'),
      botoes(acoes),
    ];
  });
  renderizarTabela(document.querySelector('#lista-reservas'),
    ['ID', 'Recurso', 'Solicitante', 'Início', 'Fim', 'Status', 'Ações'], linhas,
    'Nenhuma reserva encontrada.');
}

async function atualizarAgenda() {
  const lista = await api('reservas', { filtro: filtros(filtrosAgenda) });
  renderizarReservas(lista);
}

function exibirValor(campo, valor) {
  if (valor === undefined || valor === null) return '—';
  if (campo === 'inicio' || campo === 'fim') return formatoData.format(new Date(valor));
  if (campo === 'tipo') return tipos[valor] ?? valor;
  if (campo === 'ativo') return valor ? 'Ativo' : 'Inativo';
  return String(valor);
}

function mostrarDetalhe(evento) {
  const dados = document.querySelector('#dados-alteracao');
  const contexto = [operacoes[evento.operacao], entidades[evento.entidade], evento.idEntidade,
    evento.autor, formatoData.format(new Date(evento.quando))].join(' · ');
  const tabela = elemento('div');
  renderizarTabela(tabela, ['Campo', 'Antes', 'Depois'], evento.camposAlterados.map((campo) => [
    campos[campo] ?? campo, exibirValor(campo, evento.antes?.[campo]),
    exibirValor(campo, evento.depois?.[campo]),
  ]), 'Nenhum campo alterado.');
  dados.replaceChildren(elemento('p', contexto), tabela);
  detalhe.showModal();
}

async function atualizarHistorico() {
  const eventos = await api('historico', { filtro: filtros(filtrosHistorico) });
  document.querySelector('#contagem-historico').textContent = eventos.length;
  const linhas = eventos.reverse().map((item) => [
    formatoData.format(new Date(item.quando)), item.autor,
    etiqueta(operacoes[item.operacao], { EDICAO: 'edicao', EXCLUSAO: 'exclusao' }[item.operacao]),
    entidades[item.entidade] + ' · ' + item.idEntidade,
    botoes([['Ver detalhes', () => mostrarDetalhe(item)]]),
  ]);
  renderizarTabela(document.querySelector('#lista-historico'),
    ['Quando', 'Autor', 'Operação', 'Item', 'Detalhes'], linhas, 'Nenhuma alteração encontrada.');
}

async function atualizar() {
  recursos = await api('recursos');
  renderizarRecursos();
  await Promise.all([atualizarAgenda(), atualizarHistorico()]);
}

function abrirEditor(titulo, modelo, enviar, botao = 'Salvar') {
  document.querySelector('#titulo-editor').textContent = titulo;
  document.querySelector('#salvar-editor').textContent = botao;
  document.querySelector('#campos-editor')
    .replaceChildren(document.querySelector('#' + modelo).content.cloneNode(true));
  mensagem('#erro-editor', '');
  acaoAtual = enviar;
  return formEditor.elements;
}

function abrirRecurso(item) {
  const entradas = abrirEditor(item ? 'Editar recurso' : 'Novo recurso', 'form-recurso', async (dados) => {
    await api('recursos', { metodo: item ? 'PATCH' : 'POST', dados: {
      ...dados, capacidade: Number(dados.capacidade), ativo: dados.ativo === 'true',
    } });
    return item ? 'Recurso atualizado.' : 'Recurso cadastrado.';
  });
  preencherTipos(entradas.tipo);
  if (item) {
    for (const campo of ['codigo', 'nome', 'tipo', 'capacidade', 'ativo']) entradas[campo].value = item[campo];
    entradas.codigo.readOnly = true;
  }
  editor.showModal();
}

function abrirReserva(item) {
  const ativos = recursos.filter((recurso) => recurso.ativo || recurso.codigo === item?.codigoRecurso);
  if (!ativos.length) {
    document.querySelector('[data-pagina="recursos"]').click();
    mensagem('#mensagem', 'Cadastre um recurso ativo antes de criar uma reserva.', true);
    return;
  }
  const entradas = abrirEditor(item ? 'Editar reserva' : 'Nova reserva', 'form-reserva', async (dados) => {
    const { autor, ...camposReserva } = dados;
    await api('reservas', { metodo: item ? 'PATCH' : 'POST', dados: {
      ...camposReserva, participantes: Number(dados.participantes),
      inicio: new Date(dados.inicio).toISOString(), fim: new Date(dados.fim).toISOString(),
      ...(item ? { autor } : { solicitante: autor }),
    } });
    return item ? 'Reserva atualizada.' : 'Reserva confirmada.';
  });
  for (const recurso of ativos) {
    entradas.codigoRecurso.add(new Option(recurso.nome + ' · ' + recurso.codigo, recurso.codigo));
  }
  if (item) {
    for (const campo of ['idReserva', 'codigoRecurso', 'participantes']) entradas[campo].value = item[campo];
    entradas.idReserva.readOnly = true;
    entradas.inicio.value = dataLocal(item.inicio);
    entradas.fim.value = dataLocal(item.fim);
  }
  editor.showModal();
}

function confirmar(titulo, id, caminho, metodo, campo, sucesso) {
  abrirEditor(titulo, 'form-autor', async ({ autor }) => {
    await api(caminho, { metodo, dados: { [campo]: id, autor } });
    return sucesso;
  }, titulo.split(' ')[0]);
  document.querySelector('[data-confirmacao]').textContent = 'Confirme a operação para ' + id + '.';
  editor.showModal();
}

formEditor.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const botao = document.querySelector('#salvar-editor');
  botao.disabled = true;
  try {
    const aviso = await acaoAtual(valores(formEditor));
    editor.close();
    document.querySelector('#disponiveis').hidden = true;
    mensagem('#mensagem', aviso);
    await atualizar();
  } catch (erro) {
    mensagem(editor.open ? '#erro-editor' : '#mensagem', erro.message, true);
  } finally {
    botao.disabled = false;
  }
});

const paginas = [...document.querySelectorAll('[data-pagina]')];
for (const botao of paginas) {
  botao.addEventListener('click', () => {
    for (const aba of paginas) {
      const ativa = aba === botao;
      aba.setAttribute('aria-pressed', String(ativa));
      document.getElementById(aba.dataset.pagina).hidden = !ativa;
    }
    mensagem('#mensagem', '');
  });
}
for (const botao of document.querySelectorAll('[data-fechar]')) {
  botao.addEventListener('click', () => botao.closest('dialog').close());
}
document.querySelector('[data-acao="novo-recurso"]').addEventListener('click', () => abrirRecurso());
document.querySelector('[data-acao="nova-reserva"]').addEventListener('click', () => abrirReserva());

for (const [formulario, atualizarLista] of [
  [filtrosAgenda, atualizarAgenda], [filtrosHistorico, atualizarHistorico],
]) {
  const atualizarFiltros = () => atualizarLista()
    .catch((erro) => mensagem('#mensagem', erro.message, true));
  formulario.addEventListener('submit', (evento) => {
    evento.preventDefault();
    atualizarFiltros();
  });
  formulario.addEventListener('reset', () => setTimeout(atualizarFiltros, 0));
}
preencherTipos(document.querySelector('#disponibilidade [data-tipos]'), true);
document.querySelector('#disponibilidade').addEventListener('submit', async (evento) => {
  evento.preventDefault();
  const dados = filtros(evento.currentTarget);
  try {
    const livres = await api('disponibilidade', { filtro: {
      ...dados, inicio: new Date(dados.inicio).toISOString(), fim: new Date(dados.fim).toISOString(),
    } });
    mensagem('#disponiveis', livres.length
      ? 'Disponíveis: ' + livres.map((item) => item.nome + ' (' + item.codigo + ')').join(', ')
      : 'Nenhum recurso disponível para esse período.');
  } catch (erro) {
    mensagem('#disponiveis', erro.message, true);
  }
});
atualizar().catch((erro) => mensagem('#mensagem', erro.message, true));
