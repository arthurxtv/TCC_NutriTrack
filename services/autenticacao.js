import AsyncStorage from "@react-native-async-storage/async-storage";
import { URL_API } from "./api";

const ENDPOINT_ENTRAR = "/entrar";
const ENDPOINT_CADASTRAR = "/cadastrar";
const CHAVE_TOKEN = "@nutritrack:accessToken";

export async function entrarComEmailSenha(email, senha) {
  const resposta = await fetch(`${URL_API}${ENDPOINT_ENTRAR}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, senha }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem =
      dados?.erros?.default || "Não foi possível entrar. Tente novamente.";
    throw new Error(mensagem);
  }

  await AsyncStorage.setItem(CHAVE_TOKEN, dados.accessToken);
  return dados.accessToken;
}

export async function cadastrarUsuario(nomeCompleto, email, senha) {
  const resposta = await fetch(`${URL_API}${ENDPOINT_CADASTRAR}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome_completo: nomeCompleto, email, senha }),
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem =
      dados?.erros?.default ||
      "Não foi possível criar a conta. Tente novamente.";
    throw new Error(mensagem);
  }

  return dados;
}

export async function obterTokenSalvo() {
  return AsyncStorage.getItem(CHAVE_TOKEN);
}

export async function sairDaConta() {
  await AsyncStorage.removeItem(CHAVE_TOKEN);
}

export async function buscarPerfil() {
  const token = await obterTokenSalvo();

  const resposta = await fetch(`${URL_API}/perfil`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
  });

  const dados = await resposta.json();

  if (!resposta.ok) {
    const mensagem =
      dados?.erros?.default || "Não foi possível carregar o perfil.";
    throw new Error(mensagem);
  }

  return dados;
}
