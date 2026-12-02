import { TIPOS_RECURSO } from '../domain/Recurso.js';
import { LaboratorioReservaStrategy } from './LaboratorioReservaStrategy.js';
import { AuditorioReservaStrategy } from './AuditorioReservaStrategy.js';
import { EquipamentoReservaStrategy } from './EquipamentoReservaStrategy.js';

export function criarEstrategiasPadrao() {
  return new Map([
    [TIPOS_RECURSO.LABORATORIO, new LaboratorioReservaStrategy()],
    [TIPOS_RECURSO.AUDITORIO, new AuditorioReservaStrategy()],
    [TIPOS_RECURSO.EQUIPAMENTO, new EquipamentoReservaStrategy()],
  ]);
}
