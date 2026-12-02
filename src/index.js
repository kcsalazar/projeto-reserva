// Módulo principal do sistema UniReserva (UEPG - Engenharia de Software 2026)

export const SISTEMA = 'UniReserva';

export function obterInfoSistema() {
  return {
    nome: SISTEMA,
    versao: '0.1.0',
  };
}

import { RecursoRepository } from './repositories/RecursoRepository.js';
import { ReservaRepository } from './repositories/ReservaRepository.js';
import { RecursoService } from './services/RecursoService.js';
import { ReservaService } from './services/ReservaService.js';
import { criarEstrategiasPadrao } from './strategies/estrategias.js';

export { Recurso, TIPOS_RECURSO } from './domain/Recurso.js';
export { Reserva, STATUS_RESERVA } from './domain/Reserva.js';
export { RecursoRepository, ReservaRepository, RecursoService, ReservaService, criarEstrategiasPadrao };

export function criarSistema({
  agora = () => new Date(),
  estrategias = criarEstrategiasPadrao(),
} = {}) {
  const recursos = new RecursoRepository();
  const reservas = new ReservaRepository();
  const registroEstrategias = new Map(estrategias);

  return {
    recursos: new RecursoService(recursos, [...registroEstrategias.keys()]),
    reservas: new ReservaService({ recursos, reservas, estrategias: registroEstrategias, agora }),
  };
}
