export const HORA_MS = 60 * 60 * 1000;

export function validarCapacidade(reserva, recurso) {
  if (reserva.participantes > recurso.capacidade) {
    throw new Error('Número de participantes excede a capacidade do recurso');
  }
}

export function validarDuracao(reserva, limiteHoras) {
  if (reserva.fimMs - reserva.inicioMs > limiteHoras * HORA_MS) {
    throw new Error('Duração máxima de ' + limiteHoras + ' horas excedida');
  }
}
