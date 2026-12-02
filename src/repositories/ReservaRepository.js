import { STATUS_RESERVA } from '../domain/Reserva.js';

export class ReservaRepository {
  #reservas = new Map();

  salvar(reserva) {
    this.#reservas.set(reserva.idReserva, reserva);
    return reserva;
  }

  buscar(idReserva) {
    return this.#reservas.get(idReserva);
  }

  existeConflito(codigoRecurso, inicioMs, fimMs, ignorarId) {
    for (const reserva of this.#reservas.values()) {
      if (reserva.idReserva !== ignorarId && reserva.codigoRecurso === codigoRecurso &&
          reserva.status === STATUS_RESERVA.CONFIRMADA &&
          reserva.inicioMs < fimMs && inicioMs < reserva.fimMs) {
        return true;
      }
    }
    return false;
  }

  excluir(idReserva) {
    this.#reservas.delete(idReserva);
  }

  temVinculo(codigoRecurso, status) {
    for (const reserva of this.#reservas.values()) {
      if (reserva.codigoRecurso === codigoRecurso &&
          (status === undefined || reserva.status === status)) return true;
    }
    return false;
  }

  listar() {
    return [...this.#reservas.values()];
  }
}
