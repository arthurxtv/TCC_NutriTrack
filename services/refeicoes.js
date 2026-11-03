import { URL_API } from "./api";
import { obterTokenSalvo } from "./autenticacao";
import { Platform } from "react-native";
import { File } from "expo-file-system";
import { fetch as fetchExpo } from "expo/fetch";

function verificarCancelamento(signal) {
  if (signal?.aborted) {
    const erro = new Error("Análise cancelada.");
    erro.name = "AbortError";
    throw erro;
  }
}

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
  verificarCancelamento(signal);
  const token = await obterTokenSalvo();
  verificarCancelamento(signal);

  const formData = new FormData();
  if (Platform.OS === "web") {
    const respostaImagem = await fetch(imagemUri, { signal });
    const blobImagem = await respostaImagem.blob();
    verificarCancelamento(signal);
    formData.append("imagem", blobImagem, "refeicao.jpg");
  } else {
    // O transporte do Expo 57 lê os bytes do File; descritores { uri } são rejeitados.
    formData.append("imagem", new File(imagemUri));
  }
  formData.append("nomeRefeicao", nomeRefeicao);

  const resposta = await fetchExpo(`${URL_API}/refeicoes/analisar`, {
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
