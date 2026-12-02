import { Recurso } from '../domain/Recurso.js';

export class RecursoService {
  constructor(repositorio, tipos) {
    this.repositorio = repositorio;
    this.tipos = tipos;
  }

  cadastrar(dados) {
    const recurso = new Recurso(dados, this.tipos);
    if (this.repositorio.buscar(recurso.codigo)) {
      throw new Error('Recurso com este código já existe');
    }
    return this.repositorio.salvar(recurso);
  }

  listar() {
    return this.repositorio.listar();
  }
}
