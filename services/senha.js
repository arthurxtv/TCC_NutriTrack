import { URL_API } from './api';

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

export async function redefinirSenha(token, novaSenha) {
  const resposta = await fetch(`${URL_API}/redefinirSenha`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ token, novaSenha }),
  });
  const dados = await lerResposta(resposta);
  if (!resposta.ok) {
    throw new Error(dados?.erros?.default || 'Não foi possível redefinir a senha.');
  }
  return dados;
}
