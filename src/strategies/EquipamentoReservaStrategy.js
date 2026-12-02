import { validarDuracao } from './regras.js';

const LIMITE_HORAS = 8;

export class EquipamentoReservaStrategy {
  validar(reserva) {
    validarDuracao(reserva, LIMITE_HORAS);
    if (reserva.participantes > 1) throw new Error('Equipamento de uso individual');
  }
}
