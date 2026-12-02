import { HORA_MS, validarCapacidade } from './regras.js';

const ANTECEDENCIA_HORAS = 24;

export class AuditorioReservaStrategy {
  validar(reserva, recurso, dataSolicitacaoMs) {
    if (reserva.inicioMs - dataSolicitacaoMs < ANTECEDENCIA_HORAS * HORA_MS) {
      throw new Error('O auditório exige antecedência mínima de 24 horas');
    }
    validarCapacidade(reserva, recurso);
  }
}
