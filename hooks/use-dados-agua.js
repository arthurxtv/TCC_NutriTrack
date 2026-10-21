import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { buscarAgua, registrarAgua, removerRegistroAgua } from '../services/agua';
import { dataLocalAgua } from '../utils/hidratacao';
import { notificarAlteracaoAgua, observarAlteracoesAgua } from '../utils/eventosAgua';

export function useDadosAgua() {
  const [dados, setDados] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const montado = useRef(true);
  const focado = useRef(false);
  const sequencia = useRef(0);
  const leitura = useRef(null);
  const mutacao = useRef(false);
  const identidade = useRef({});

  useEffect(() => {
    montado.current = true;
    return () => {
      montado.current = false;
      leitura.current?.abort();
    };
  }, []);

  const atualizar = useCallback(async () => {
    const pedido = ++sequencia.current;
    leitura.current?.abort();
    const controller = new AbortController();
    leitura.current = controller;
    const data = dataLocalAgua();
    if (montado.current && focado.current) {
      setCarregando(true);
      setMensagemErro('');
      setDados((anterior) => anterior?.data === data ? anterior : null);
    }
    try {
      const recebido = await buscarAgua(data, { signal: controller.signal });
      if (montado.current && focado.current && pedido === sequencia.current) {
        setDados(recebido);
      }
      return true;
    } catch (erro) {
      if (controller.signal.aborted || pedido !== sequencia.current || !montado.current || !focado.current) return null;
      setMensagemErro(erro.message || 'Não foi possível carregar a água de hoje.');
      return false;
    } finally {
      if (montado.current && focado.current && pedido === sequencia.current) {
        setCarregando(false);
      }
    }
  }, []);

  useFocusEffect(useCallback(() => {
    focado.current = true;
    atualizar();
    const pararObservacao = observarAlteracoesAgua((origem) => {
      if (origem !== identidade.current) atualizar();
    });
    const assinatura = AppState.addEventListener('change', (estado) => {
      if (estado === 'active') atualizar();
    });
    let timer;
    const agendarVirada = () => {
      const agora = new Date();
      const amanha = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate() + 1);
      timer = setTimeout(() => {
        atualizar();
        agendarVirada();
      }, amanha.getTime() - agora.getTime() + 100);
    };
    agendarVirada();
    return () => {
      focado.current = false;
      ++sequencia.current;
      leitura.current?.abort();
      pararObservacao();
      assinatura.remove();
      clearTimeout(timer);
    };
  }, [atualizar]));

  const salvar = useCallback(async (operacao, sucessoParcial) => {
    if (mutacao.current) return false;
    mutacao.current = true;
    if (montado.current) {
      setSalvando(true);
      setMensagemErro('');
    }
    try {
      await operacao();
      // O POST pode terminar depois de sair de Registrar; a Home deve recarregar.
      notificarAlteracaoAgua(identidade.current);
      if (montado.current && focado.current) {
        const atualizado = await atualizar();
        if (atualizado === false && montado.current && focado.current) setMensagemErro(sucessoParcial);
      }
      return true;
    } catch (erro) {
      if (montado.current && focado.current) {
        setMensagemErro(erro.message || 'Não foi possível salvar o registro de água.');
      }
      return false;
    } finally {
      mutacao.current = false;
      if (montado.current) setSalvando(false);
    }
  }, [atualizar]);

  const registrar = useCallback((quantidadeMl, origem) => salvar(
    () => registrarAgua(quantidadeMl, origem, dataLocalAgua()),
    'Água registrada. Não foi possível atualizar o total; tente carregar novamente.',
  ), [salvar]);

  const remover = useCallback((id) => salvar(
    () => removerRegistroAgua(id),
    'Registro removido. Não foi possível atualizar o total; tente carregar novamente.',
  ), [salvar]);

  return { dados, carregando, salvando, mensagemErro, atualizar, registrar, remover };
}
