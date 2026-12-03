import { validarCapacidade, validarDuracao } from './regras.js';

const LIMITE_HORAS = 4;

export class LaboratorioReservaStrategy {
  validar(reserva, recurso) {
    validarDuracao(reserva, LIMITE_HORAS);
    validarCapacidade(reserva, recurso);
  }
}
