export const TIPOS_RECURSO = Object.freeze({
  LABORATORIO: 'LABORATORIO',
  AUDITORIO: 'AUDITORIO',
  EQUIPAMENTO: 'EQUIPAMENTO',
});

export class Recurso {
  constructor({ codigo, nome, tipo, capacidade, ativo }, tipos = Object.values(TIPOS_RECURSO)) {
    if (typeof codigo !== 'string' || !codigo.trim()) {
      throw new Error('Código do recurso obrigatório');
    }
    if (typeof nome !== 'string' || !nome.trim()) throw new Error('Nome do recurso obrigatório');
    if (!tipos.includes(tipo)) throw new Error('Tipo de recurso inválido');
    if (!Number.isInteger(capacidade) || capacidade < 1) throw new Error('Capacidade inválida');
    if (typeof ativo !== 'boolean') throw new Error('O estado ativo deve ser booleano');

    this.codigo = codigo.trim();
    this.nome = nome.trim();
    this.tipo = tipo;
    this.capacidade = capacidade;
    this.ativo = ativo;
    Object.freeze(this);
  }
}
