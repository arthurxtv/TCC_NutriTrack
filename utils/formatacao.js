export function dataISOParaBR(dataISO) {
  if (!dataISO) return '';
  const data = new Date(dataISO);
  if (Number.isNaN(data.getTime())) return '';
  const dia = String(data.getUTCDate()).padStart(2, '0');
  const mes = String(data.getUTCMonth() + 1).padStart(2, '0');
  return `${dia}/${mes}/${data.getUTCFullYear()}`;
}

export function dataBRParaISO(dataTexto) {
  const [dia, mes, ano] = dataTexto.split('/');
  return `${ano}-${mes}-${dia}`;
}

export function dataBRValida(dataTexto) {
  if (!/^\d{2}\/\d{2}\/\d{4}$/.test(dataTexto)) return false;
  const [dia, mes, ano] = dataTexto.split('/').map(Number);
  const data = new Date(Date.UTC(ano, mes - 1, dia));
  return (
    data.getUTCFullYear() === ano &&
    data.getUTCMonth() === mes - 1 &&
    data.getUTCDate() === dia &&
    ano > 1900 &&
    data <= new Date()
  );
}

export function mascararData(texto) {
  const numeros = texto.replace(/\D/g, '').slice(0, 8);
  if (numeros.length > 4) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2, 4)}/${numeros.slice(4)}`;
  }
  if (numeros.length > 2) {
    return `${numeros.slice(0, 2)}/${numeros.slice(2)}`;
  }
  return numeros;
}

export function textoNumero(valor) {
  const numero = Number(valor);
  if (!valor || Number.isNaN(numero)) return '';
  return String(numero);
}

export function lerNumero(texto) {
  return Number(String(texto).replace(',', '.'));
}
