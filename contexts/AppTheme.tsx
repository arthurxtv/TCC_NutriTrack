import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type PropsWithChildren,
} from 'react';
import { useColorScheme } from 'react-native';
import { cores as coresClaras, coresEscuras } from '../styles/Cores';

const CHAVE_TEMA = '@nutritrack:modoEscuro';
const ThemeContext = createContext<{
  cores: typeof coresClaras;
  modoEscuro: boolean;
  alterarModoEscuro: (ativo: boolean) => Promise<void>;
} | null>(null);

export function AppThemeProvider({ children }: PropsWithChildren) {
  const sistema = useColorScheme();
  const [hidratado, setHidratado] = useState(false);
  const [preferencia, setPreferencia] = useState<boolean | null>(null);
  const alterado = useRef(false);

  useEffect(() => {
    let ativo = true;
    setHidratado(true);
    AsyncStorage.getItem(CHAVE_TEMA)
      .then((valor) => {
        if (
          ativo &&
          !alterado.current &&
          (valor === 'true' || valor === 'false')
        ) {
          setPreferencia(valor === 'true');
        }
      })
      .catch(() => {});
    return () => {
      ativo = false;
    };
  }, []);

  const modoEscuro = preferencia ?? (hidratado && sistema === 'dark');
  const value = useMemo(
    () => ({
      modoEscuro,
      cores: modoEscuro ? coresEscuras : coresClaras,
      alterarModoEscuro: async (ativo: boolean) => {
        // Persist before updating the UI; report storage failures to the caller.
        alterado.current = true;
        await AsyncStorage.setItem(CHAVE_TEMA, String(ativo));
        setPreferencia(ativo);
      },
    }),
    [modoEscuro],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useAppTheme() {
  const tema = useContext(ThemeContext);
  if (!tema) throw new Error('AppThemeProvider ausente');
  return tema;
}

export function useEstilos<T>(criarEstilos: (cores: typeof coresClaras) => T) {
  const tema = useAppTheme();
  const estilos = useMemo(
    () => criarEstilos(tema.cores),
    [criarEstilos, tema.cores],
  );
  return { ...tema, estilos };
}
