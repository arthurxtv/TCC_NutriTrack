import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { obterTokenSalvo } from "../services/autenticacao";

export default function Index() {
  const [carregando, setCarregando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);

  useEffect(() => {
    async function verificarAutenticacao() {
      const token = await obterTokenSalvo();
      setAutenticado(!!token);
      setCarregando(false);
    }

    verificarAutenticacao();
  }, []);

  if (carregando) {
    return null;
  }

  return autenticado ? (
    <Redirect href="/(tabs)/TelaInicial" />
  ) : (
    <Redirect href="/TelaLogin" />
  );
}
