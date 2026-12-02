// Funções para formatar valores monetários e numéricos

const formatadorMoeda = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
});

const formatadorNumero = new Intl.NumberFormat('pt-BR');

export function formatarMoeda(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return 'R$ 0,00';
  }
  return formatadorMoeda.format(numero);
}

export function formatarNumero(valor) {
  const numero = Number(valor);
  if (!Number.isFinite(numero)) {
    return '0';
  }
  return formatadorNumero.format(numero);
}

export function parsePrecoParaNumero(valor) {
  const texto = String(valor ?? '')
    .replace(/R\$/gi, '')
    .replace(/\s+/g, '')
    .trim();

  if (!texto) {
    return NaN;
  }

  let normalizado = texto;
  const temVirgula = texto.includes(',');
  const temPonto = texto.includes('.');

  if (temVirgula && temPonto) {
    if (texto.lastIndexOf(',') > texto.lastIndexOf('.')) {
      normalizado = texto.replace(/\./g, '').replace(',', '.');
    } else {
      normalizado = texto.replace(/,/g, '');
    }
  } else if (temVirgula) {
    normalizado = texto.replace(',', '.');
  } else if ((texto.match(/\./g) || []).length > 1) {
    normalizado = texto.replace(/\./g, '');
  }

  const numero = Number(normalizado);
  return Number.isFinite(numero) ? numero : NaN;
}

export function formatarDataCurta(dataIso) {
  if (!dataIso) return '';
  return new Date(dataIso).toLocaleString('pt-BR', {
    day: '2-digit',
    month: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatarDataCompleta(dataIso) {
  if (!dataIso) return '';
  return new Date(dataIso).toLocaleString('pt-BR');
}
