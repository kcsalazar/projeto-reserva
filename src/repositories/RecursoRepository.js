export class RecursoRepository {
  #recursos = new Map();

  salvar(recurso) {
    this.#recursos.set(recurso.codigo, recurso);
    return recurso;
  }

  buscar(codigo) {
    return this.#recursos.get(codigo);
  }

  listar() {
    return [...this.#recursos.values()];
  }
}
