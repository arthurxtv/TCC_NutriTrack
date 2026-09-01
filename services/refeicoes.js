import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';

export async function buscarRefeicoes() {
  const token = await obterTokenSalvo();

  const resposta = await fetch(`${URL_API}/refeicoes`, {
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem = dados?.erros?.default || 'Não foi possível carregar o histórico.';
    throw new Error(mensagem);
  }

  return dados;
}