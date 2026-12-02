export class HistoricoRepository {
  #eventos = [];

  anexar(evento) {
    this.#eventos.push(evento);
  }

  listar() {
    return [...this.#eventos];
  }
}
