import { useCallback, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { buscarPerfil } from '../services/perfil';
import { buscarRefeicoes } from '../services/refeicoes';

// Reload on every tab focus, pull-to-refresh, resume, and local day change.
export function useDadosRefeicoes() {
  const [dados, setDados] = useState({ refeicoes: [], perfil: null });
  const [carregando, setCarregando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState('');
  const sequencia = useRef(0);
  const atualizar = useCallback(async () => {
    const pedido = ++sequencia.current;
    setCarregando(true);
    setMensagemErro('');
    try {
      const [refeicoes, perfil] = await Promise.all([
        buscarRefeicoes(),
        buscarPerfil(),
      ]);
      if (pedido === sequencia.current) setDados({ refeicoes, perfil });
    } catch (erro) {
      if (pedido === sequencia.current) setMensagemErro(erro.message);
    } finally {
      if (pedido === sequencia.current) setCarregando(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      atualizar();
      const assinatura = AppState.addEventListener('change', (estado) => {
        if (estado === 'active') atualizar();
      });
      let timer;
      const agendarViradaDoDia = () => {
        const agora = new Date();
        const amanha = new Date(
          agora.getFullYear(),
          agora.getMonth(),
          agora.getDate() + 1,
        );
        timer = setTimeout(
          () => {
            atualizar();
            agendarViradaDoDia();
          },
          amanha - agora + 100,
        );
      };
      agendarViradaDoDia();
      return () => {
        ++sequencia.current;
        assinatura.remove();
        clearTimeout(timer);
      };
    }, [atualizar]),
  );

  return { ...dados, carregando, mensagemErro, atualizar };
}
