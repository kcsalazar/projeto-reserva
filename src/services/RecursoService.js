import { Recurso } from '../domain/Recurso.js';
import { STATUS_RESERVA } from '../domain/Reserva.js';

export class RecursoService {
  #repositorio;
  #tipos;
  #reservas;
  #historico;

  constructor(repositorio, tipos, reservas, historico) {
    this.#repositorio = repositorio;
    this.#tipos = tipos;
    this.#reservas = reservas;
    this.#historico = historico;
  }

  cadastrar(dados, autor) {
    const recurso = new Recurso(dados, this.#tipos);
    if (this.#repositorio.buscar(recurso.codigo)) {
      throw new Error('Recurso com este código já existe');
    }
    return this.#historico.registrar({
      entidade: 'RECURSO', idEntidade: recurso.codigo, autor, depois: recurso,
    }, () => this.#repositorio.salvar(recurso));
  }

  listar() {
    return this.#repositorio.listar();
  }

  editar(codigo, alteracoes, autor) {
    const antes = this.#obter(codigo);
    if (alteracoes.codigo !== undefined && alteracoes.codigo !== antes.codigo) {
      throw new Error('O código do recurso é imutável');
    }
    const depois = new Recurso({ ...antes, ...alteracoes, codigo: antes.codigo }, this.#tipos);
    const afetaReservas = depois.tipo !== antes.tipo ||
      depois.capacidade < antes.capacidade || !depois.ativo && antes.ativo;
    if (afetaReservas && this.#reservas.temVinculo(codigo, STATUS_RESERVA.CONFIRMADA)) {
      throw new Error('Esta alteração afeta reservas confirmadas para o recurso');
    }
    return this.#historico.registrar({
      entidade: 'RECURSO', idEntidade: codigo, autor, antes, depois,
    }, () => this.#repositorio.salvar(depois));
  }

  excluir(codigo, autor) {
    const antes = this.#obter(codigo);
    if (this.#reservas.temVinculo(codigo)) throw new Error('Há reservas vinculadas a este recurso');
    return this.#historico.registrar({
      entidade: 'RECURSO', idEntidade: codigo, autor, antes,
    }, () => {
      this.#repositorio.excluir(codigo);
      return antes;
    });
  }

  #obter(codigo) {
    const recurso = this.#repositorio.buscar(codigo);
    if (!recurso) throw new Error('Recurso não encontrado');
    return recurso;
  }
}
