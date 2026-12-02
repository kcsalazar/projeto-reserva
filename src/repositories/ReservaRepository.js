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

  existeConflito(codigoRecurso, inicioMs, fimMs) {
    for (const reserva of this.#reservas.values()) {
      if (reserva.codigoRecurso === codigoRecurso &&
          reserva.status === STATUS_RESERVA.CONFIRMADA &&
          reserva.inicioMs < fimMs && inicioMs < reserva.fimMs) {
        return true;
      }
    }
    return false;
  }

  listar() {
    return [...this.#reservas.values()];
  }
}
