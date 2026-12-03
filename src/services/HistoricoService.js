import { paraInstante } from '../domain/datas.js';

const ENTIDADES = ['RECURSO', 'RESERVA'];
const OPERACOES = ['CRIACAO', 'EDICAO', 'EXCLUSAO'];

export class HistoricoService {
  #repositorio;
  #agora;
  #sequencia = 0;

  constructor(repositorio, agora) {
    this.#repositorio = repositorio;
    this.#agora = agora;
  }

  registrar({ entidade, idEntidade, autor, antes = null, depois = null }, aplicar) {
    if (typeof autor !== 'string' || !autor.trim()) {
      throw new Error('Autor da alteração obrigatório');
    }

    const campos = Object.keys(depois ?? antes);
    const camposAlterados = campos.filter((campo) => antes?.[campo] !== depois?.[campo]);
    if (camposAlterados.length === 0) return antes;

    const instante = paraInstante(this.#agora(), 'histórico');
    const evento = Object.freeze({
      sequencia: this.#sequencia + 1,
      entidade,
      idEntidade,
      operacao: antes === null ? 'CRIACAO' : depois === null ? 'EXCLUSAO' : 'EDICAO',
      autor: autor.trim(),
      quando: new Date(instante).toISOString(),
      antes: antes === null ? null : Object.freeze({ ...antes }),
      depois: depois === null ? null : Object.freeze({ ...depois }),
      camposAlterados: Object.freeze(camposAlterados),
    });

    const resultado = aplicar();
    this.#repositorio.anexar(evento);
    this.#sequencia = evento.sequencia;
    return resultado;
  }

  consultar({ entidade, idEntidade, autor, operacao } = {}) {
    if (entidade !== undefined && !ENTIDADES.includes(entidade)) {
      throw new Error('Entidade inválida para consulta de histórico');
    }
    if (operacao !== undefined && !OPERACOES.includes(operacao)) {
      throw new Error('Operação inválida para consulta de histórico');
    }

    return this.#repositorio.listar()
      .filter((evento) =>
        (entidade === undefined || evento.entidade === entidade) &&
        (idEntidade === undefined || evento.idEntidade === idEntidade) &&
        (autor === undefined || evento.autor === autor) &&
        (operacao === undefined || evento.operacao === operacao))
      .sort((primeiro, segundo) =>
        Date.parse(primeiro.quando) - Date.parse(segundo.quando) ||
        primeiro.sequencia - segundo.sequencia);
  }
}
