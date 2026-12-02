import { lerPeriodo } from './datas.js';

export const STATUS_RESERVA = Object.freeze({
  CONFIRMADA: 'CONFIRMADA',
  CANCELADA: 'CANCELADA',
});

export class Reserva {
  #inicioMs;
  #fimMs;

  constructor({
    idReserva, codigoRecurso, solicitante, inicio, fim, participantes,
    status = STATUS_RESERVA.CONFIRMADA,
  }) {
    if (typeof idReserva !== 'string' || !idReserva.trim()) {
      throw new Error('Identificador da reserva obrigatório');
    }
    if (typeof codigoRecurso !== 'string' || !codigoRecurso.trim()) {
      throw new Error('Código do recurso obrigatório');
    }
    if (typeof solicitante !== 'string' || !solicitante.trim()) {
      throw new Error('Solicitante obrigatório');
    }
    if (!Number.isInteger(participantes) || participantes < 1) {
      throw new Error('Número de participantes inválido');
    }
    if (!Object.values(STATUS_RESERVA).includes(status)) throw new Error('Status da reserva inválido');

    const periodo = lerPeriodo(inicio, fim);
    this.#inicioMs = periodo.inicioMs;
    this.#fimMs = periodo.fimMs;
    this.idReserva = idReserva.trim();
    this.codigoRecurso = codigoRecurso.trim();
    this.solicitante = solicitante.trim();
    this.inicio = new Date(this.#inicioMs).toISOString();
    this.fim = new Date(this.#fimMs).toISOString();
    this.participantes = participantes;
    this.status = status;
    Object.freeze(this);
  }

  get inicioMs() {
    return this.#inicioMs;
  }

  get fimMs() {
    return this.#fimMs;
  }

  cancelar() {
    return new Reserva({ ...this, status: STATUS_RESERVA.CANCELADA });
  }
}
