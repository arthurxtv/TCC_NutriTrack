import { useAppTheme } from '../contexts/AppTheme';

export function useColorScheme(): 'light' | 'dark' {
  return useAppTheme().modoEscuro ? 'dark' : 'light';
}
