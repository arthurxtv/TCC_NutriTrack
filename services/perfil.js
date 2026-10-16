import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';

const ENDPOINT_COMPLETAR_PERFIL = '/usuario/completar_cadastro';

const METAS_PADRAO = {
  objetivo_principal: 'manter_peso',
  meta_calorica: 2000,
  meta_proteina: 150,
  meta_carboidrato: 200,
  meta_gordura: 67,
};

export async function buscarPerfil() {
  const token = await obterTokenSalvo();
  const resposta = await fetch(`${URL_API}/perfil`, {
    method: 'GET',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
  });
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados?.erros?.default || 'Não foi possível carregar o perfil.');
  }
  return dados?.usuario || dados;
}

export async function completarPerfil(dados) {
  const token = await obterTokenSalvo();
  const resposta = await fetch(`${URL_API}${ENDPOINT_COMPLETAR_PERFIL}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify(dados),
  });
  const dadosResposta = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dadosResposta?.erros?.default || 'Não foi possível salvar seu perfil.');
  }
  return dadosResposta;
}

export function montarPayloadPerfil(perfilAtual, alteracoes) {
  const dataNascimento = perfilAtual?.data_de_nascimento
    ? new Date(perfilAtual.data_de_nascimento).toISOString().slice(0, 10)
    : undefined;

  const base = {
    sexo: perfilAtual?.sexo || undefined,
    data_de_nascimento: dataNascimento,
    altura: Number(perfilAtual?.altura) || undefined,
    peso: Number(perfilAtual?.peso) || undefined,
    nivel_de_atividade: perfilAtual?.nivel_de_atividade || undefined,
    objetivo_principal: perfilAtual?.objetivo_principal || METAS_PADRAO.objetivo_principal,
    meta_calorica: Number(perfilAtual?.meta_calorica) || METAS_PADRAO.meta_calorica,
    meta_proteina: Number(perfilAtual?.meta_proteina) || METAS_PADRAO.meta_proteina,
    meta_carboidrato: Number(perfilAtual?.meta_carboidrato) || METAS_PADRAO.meta_carboidrato,
    meta_gordura: Number(perfilAtual?.meta_gordura) || METAS_PADRAO.meta_gordura,
  };

  return { ...base, ...alteracoes };
}

export function dadosCorporaisCompletos(perfil) {
  return Boolean(
    perfil?.sexo &&
      perfil?.data_de_nascimento &&
      Number(perfil?.altura) &&
      Number(perfil?.peso) &&
      perfil?.nivel_de_atividade
  );
}
