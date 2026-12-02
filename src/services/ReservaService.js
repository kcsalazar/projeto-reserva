import { Reserva, STATUS_RESERVA } from '../domain/Reserva.js';
import { lerPeriodo, paraInstante } from '../domain/datas.js';

export class ReservaService {
  constructor({ recursos, reservas, estrategias, agora }) {
    this.recursos = recursos;
    this.reservas = reservas;
    this.estrategias = estrategias;
    this.agora = agora;
  }

  agendar(dados) {
    const reserva = new Reserva({ ...dados, status: STATUS_RESERVA.CONFIRMADA });
    if (this.reservas.buscar(reserva.idReserva)) {
      throw new Error('Já existe uma reserva com este identificador');
    }
    const recurso = this.recursos.buscar(reserva.codigoRecurso);
    if (!recurso) throw new Error('Recurso não encontrado');
    if (!recurso.ativo) throw new Error('Recurso inativo');
    if (this.reservas.existeConflito(recurso.codigo, reserva.inicioMs, reserva.fimMs)) {
      throw new Error('Conflito de horário para este recurso');
    }

    const estrategia = this.estrategias.get(recurso.tipo);
    const solicitacao = paraInstante(dados.dataSolicitacao ?? this.agora(), 'solicitação');
    estrategia.validar(reserva, recurso, solicitacao);
    return this.reservas.salvar(reserva);
  }

  consultarDisponibilidade({ inicio, fim, tipo }) {
    const { inicioMs, fimMs } = lerPeriodo(inicio, fim);
    return this.recursos.listar().filter((recurso) =>
      recurso.ativo && (tipo === undefined || recurso.tipo === tipo) &&
      !this.reservas.existeConflito(recurso.codigo, inicioMs, fimMs));
  }

  cancelar(idReserva, solicitante) {
    const reserva = this.reservas.buscar(idReserva);
    if (!reserva) throw new Error('Reserva não encontrada');
    if (reserva.solicitante !== solicitante) {
      throw new Error('Somente o titular pode cancelar a reserva');
    }
    if (reserva.status === STATUS_RESERVA.CANCELADA) throw new Error('Reserva já cancelada');
    return this.reservas.salvar(reserva.cancelar());
  }

  agenda({ codigoRecurso, solicitante } = {}) {
    return this.reservas.listar()
      .filter((reserva) =>
        (codigoRecurso === undefined || reserva.codigoRecurso === codigoRecurso) &&
        (solicitante === undefined || reserva.solicitante === solicitante))
      .sort((primeira, segunda) => primeira.inicioMs - segunda.inicioMs);
  }
}
