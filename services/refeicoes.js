import { URL_API } from "./api";
import { obterTokenSalvo } from "./autenticacao";

export async function buscarRefeicoes() {
  const token = await obterTokenSalvo();

  const resposta = await fetch(`${URL_API}/refeicoes`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem =
      dados?.erros?.default || "Não foi possível carregar o histórico.";
    throw new Error(mensagem);
  }

  return dados;
}

export async function analisarRefeicao(imagemUri, nomeRefeicao, { signal } = {}) {
  const token = await obterTokenSalvo();

  const respostaImagem = await fetch(imagemUri, { signal });
  const blobImagem = await respostaImagem.blob();

  const formData = new FormData();
  formData.append("imagem", blobImagem, "refeicao.jpg");
  formData.append("nomeRefeicao", nomeRefeicao);

  const resposta = await fetch(`${URL_API}/refeicoes/analisar`, {
    method: "POST",
    signal,
    headers: {
      Authorization: `Bearer ${token}`,
    },
    body: formData,
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem =
      dados?.erros?.default || "Não foi possível analisar a refeição.";
    throw new Error(mensagem);
  }

  return dados;
}

export async function registrarRefeicaoManual(nomeRefeicao, itens) {
  const token = await obterTokenSalvo();
  const resposta = await fetch(`${URL_API}/refeicoes`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ nomeRefeicao, itens }),
  });
  const dados = await resposta.json();
  if (!resposta.ok) {
    throw new Error(dados?.erros?.default || dados?.errors?.default || 'Não foi possível salvar a refeição.');
  }
  return dados;
}
