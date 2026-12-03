export class RecursoRepository {
  #recursos = new Map();

  salvar(recurso) {
    this.#recursos.set(recurso.codigo, recurso);
    return recurso;
  }

  buscar(codigo) {
    return this.#recursos.get(codigo);
  }

  excluir(codigo) {
    this.#recursos.delete(codigo);
  }

  listar() {
    return [...this.#recursos.values()];
  }
}
