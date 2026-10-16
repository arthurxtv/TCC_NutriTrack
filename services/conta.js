import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';

async function lerResposta(resposta) {
  try {
    return await resposta.json();
  } catch (erro) {
    return {};
  }
}

export async function solicitarRedefinicaoSenha(email) {
  const resposta = await fetch(`${URL_API}/esqueciSenha`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });
  const dados = await lerResposta(resposta);
  if (!resposta.ok) {
    throw new Error(dados?.erros?.default || 'Não foi possível enviar o e-mail de redefinição.');
  }
  return dados;
}

export async function excluirConta(idUsuario) {
  const token = await obterTokenSalvo();
  const resposta = await fetch(`${URL_API}/usuarios/${idUsuario}`, {
    method: 'DELETE',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  const dados = await lerResposta(resposta);
  if (!resposta.ok) {
    throw new Error(dados?.erros?.default || 'Não foi possível excluir a conta.');
  }
  return dados;
}
