import { createContext, useCallback, useContext, useMemo, useState, type PropsWithChildren } from 'react';

const EspacoBarraContext = createContext({
  espacoInferior: 128,
  atualizarEspaco: (_altura: number, _distanciaInferior: number) => {},
});

export function EspacoBarraNavegacaoProvider({ children }: PropsWithChildren) {
  const [espacoInferior, setEspacoInferior] = useState(128);
  const atualizarEspaco = useCallback((altura: number, distanciaInferior: number) => {
    // A câmera fica um pouco acima da barra; a folga mantém o último botão livre.
    if (altura > 0) setEspacoInferior(Math.ceil(altura + distanciaInferior + 24));
  }, []);
  const valor = useMemo(() => ({
    espacoInferior,
    atualizarEspaco,
  }), [espacoInferior, atualizarEspaco]);

  return <EspacoBarraContext.Provider value={valor}>{children}</EspacoBarraContext.Provider>;
}

export function useEspacoBarraNavegacao() {
  return useContext(EspacoBarraContext).espacoInferior;
}

export function useMedicaoBarraNavegacao() {
  return useContext(EspacoBarraContext).atualizarEspaco;
}
