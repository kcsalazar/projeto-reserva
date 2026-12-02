import { Reserva, STATUS_RESERVA } from '../domain/Reserva.js';
import { lerPeriodo, paraInstante } from '../domain/datas.js';

export class ReservaService {
  #recursos;
  #reservas;
  #estrategias;
  #agora;
  #historico;

  constructor({ recursos, reservas, estrategias, agora, historico }) {
    this.#recursos = recursos;
    this.#reservas = reservas;
    this.#estrategias = estrategias;
    this.#agora = agora;
    this.#historico = historico;
  }

  agendar(dados) {
    const reserva = new Reserva({ ...dados, status: STATUS_RESERVA.CONFIRMADA });
    if (this.#reservas.buscar(reserva.idReserva)) {
      throw new Error('Já existe uma reserva com este identificador');
    }
    const recurso = this.#recursos.buscar(reserva.codigoRecurso);
    if (!recurso) throw new Error('Recurso não encontrado');
    if (!recurso.ativo) throw new Error('Recurso inativo');
    if (this.#reservas.existeConflito(recurso.codigo, reserva.inicioMs, reserva.fimMs)) {
      throw new Error('Conflito de horário para este recurso');
    }

    const estrategia = this.#estrategias.get(recurso.tipo);
    const solicitacao = paraInstante(dados.dataSolicitacao ?? this.#agora(), 'solicitação');
    estrategia.validar(reserva, recurso, solicitacao);
    return this.#historico.registrar({
      entidade: 'RESERVA', idEntidade: reserva.idReserva, autor: reserva.solicitante, depois: reserva,
    }, () => this.#reservas.salvar(reserva));
  }

  consultarDisponibilidade({ inicio, fim, tipo }) {
    const { inicioMs, fimMs } = lerPeriodo(inicio, fim);
    return this.#recursos.listar().filter((recurso) =>
      recurso.ativo && (tipo === undefined || recurso.tipo === tipo) &&
      !this.#reservas.existeConflito(recurso.codigo, inicioMs, fimMs));
  }

  editar(idReserva, alteracoes, autor) {
    const antes = this.#obterDoTitular(idReserva, autor);
    if (antes.status === STATUS_RESERVA.CANCELADA) throw new Error('Reserva já cancelada');
    const { inicio, fim, codigoRecurso, participantes } = { ...antes, ...alteracoes };
    const depois = new Reserva({ ...antes, inicio, fim, codigoRecurso, participantes });
    if (depois.codigoRecurso === antes.codigoRecurso && depois.inicioMs === antes.inicioMs &&
        depois.fimMs === antes.fimMs && depois.participantes === antes.participantes) return antes;

    const recurso = this.#recursos.buscar(depois.codigoRecurso);
    if (!recurso) throw new Error('Recurso não encontrado');
    if (!recurso.ativo) throw new Error('Recurso inativo');
    if (this.#reservas.existeConflito(recurso.codigo, depois.inicioMs, depois.fimMs, idReserva)) {
      throw new Error('Conflito de horário para este recurso');
    }

    const estrategia = this.#estrategias.get(recurso.tipo);
    const solicitacao = paraInstante(this.#agora(), 'solicitação');
    estrategia.validar(depois, recurso, solicitacao);
    return this.#historico.registrar({
      entidade: 'RESERVA', idEntidade: idReserva, autor, antes, depois,
    }, () => this.#reservas.salvar(depois));
  }

  cancelar(idReserva, solicitante) {
    const antes = this.#obterDoTitular(idReserva, solicitante);
    if (antes.status === STATUS_RESERVA.CANCELADA) throw new Error('Reserva já cancelada');
    const depois = antes.cancelar();
    return this.#historico.registrar({
      entidade: 'RESERVA', idEntidade: idReserva, autor: solicitante, antes, depois,
    }, () => this.#reservas.salvar(depois));
  }

  excluir(idReserva, autor) {
    const antes = this.#obterDoTitular(idReserva, autor);
    return this.#historico.registrar({
      entidade: 'RESERVA', idEntidade: idReserva, autor, antes,
    }, () => {
      this.#reservas.excluir(idReserva);
      return antes;
    });
  }

  agenda({ codigoRecurso, solicitante } = {}) {
    return this.#reservas.listar()
      .filter((reserva) =>
        (codigoRecurso === undefined || reserva.codigoRecurso === codigoRecurso) &&
        (solicitante === undefined || reserva.solicitante === solicitante))
      .sort((primeira, segunda) => primeira.inicioMs - segunda.inicioMs);
  }

  #obterDoTitular(idReserva, autor) {
    const reserva = this.#reservas.buscar(idReserva);
    if (!reserva) throw new Error('Reserva não encontrada');
    if (typeof autor !== 'string' || reserva.solicitante !== autor.trim()) {
      throw new Error('Somente o titular pode alterar a reserva');
    }
    return reserva;
  }
}
