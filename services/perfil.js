import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';

const ENDPOINT_COMPLETAR_PERFIL = '/usuario/completar_cadastro';

export async function completarPerfil(dados) {
  const token = await obterTokenSalvo();

  const resposta = await fetch(`${URL_API}${ENDPOINT_COMPLETAR_PERFIL}`, {
    method: 'PATCH',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(dados),
  });

  const dadosResposta = await resposta.json();

  if (!resposta.ok) {
    const mensagem = dadosResposta?.erros?.default || 'Não foi possível salvar seu perfil.';
    throw new Error(mensagem);
  }

  return dadosResposta;
}