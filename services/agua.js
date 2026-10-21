import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';
import { dataLocalAgua } from '../utils/hidratacao';

async function requisitarAgua(caminho, { method = 'GET', body, signal } = {}) {
  const token = await obterTokenSalvo();
  if (!token) throw new Error('Entre na sua conta para registrar a água.');
  const resposta = await fetch(`${URL_API}${caminho}`, {
    method,
    signal,
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    ...(body === undefined ? {} : { body: JSON.stringify(body) }),
  });
  if (resposta.status === 204) return null;
  let dados;
  try {
    dados = await resposta.json();
  } catch {
    throw new Error('Não foi possível carregar o registro de água. Tente novamente.');
  }
  if (!resposta.ok) {
    const erros = dados?.erros;
    const mensagem = erros?.default || Object.values(erros?.body || erros?.query || {})[0];
    throw new Error(mensagem || 'Não foi possível salvar ou carregar a água. Tente novamente.');
  }
  return dados;
}

export function buscarAgua(data = dataLocalAgua(), { signal } = {}) {
  return requisitarAgua(`/agua?data=${encodeURIComponent(data)}`, { signal });
}

export function registrarAgua(quantidadeMl, origem = 'manual', data = dataLocalAgua()) {
  return requisitarAgua('/agua', {
    method: 'POST',
    body: { quantidade_ml: quantidadeMl, origem, data },
  });
}

export function removerRegistroAgua(id) {
  return requisitarAgua(`/agua/${encodeURIComponent(id)}`, { method: 'DELETE' });
}
