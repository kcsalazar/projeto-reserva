const ISO_DATA_HORA = /^(\d{4})-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d(?:\.\d+)?)?(Z|[+-]\d{2}:\d{2})?$/;

function diasNoMes(ano, mes) {
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  return [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][mes - 1];
}

export function paraInstante(valor, campo) {
  let instante = NaN;
  if (valor instanceof Date) {
    instante = valor.getTime();
  } else if (typeof valor === 'string') {
    const partes = ISO_DATA_HORA.exec(valor);
    if (partes && Number(partes[3]) <= diasNoMes(Number(partes[1]), Number(partes[2]))) {
      instante = Date.parse(partes[4] ? valor : valor + 'Z');
    }
  }
  if (!Number.isFinite(instante)) throw new Error('Data/hora inválida em ' + campo);
  return instante;
}

export function lerPeriodo(inicio, fim) {
  const inicioMs = paraInstante(inicio, 'início');
  const fimMs = paraInstante(fim, 'fim');
  if (fimMs <= inicioMs) throw new Error('O fim deve ser posterior ao início');
  return { inicioMs, fimMs };
}
