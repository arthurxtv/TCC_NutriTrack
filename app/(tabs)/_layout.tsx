import { Tabs } from 'expo-router/js-tabs';
import React, { useEffect } from 'react';
import BarraNavegacao from '../../components/BarraNavegacao';
import { registrarParaNotificacoes } from '../../services/notificacoes';
import { EspacoBarraNavegacaoProvider } from '../../contexts/EspacoBarraNavegacao';

export default function TabLayout() {
  useEffect(() => {
    registrarParaNotificacoes().catch(() => {});
  }, []);

  return (
    <EspacoBarraNavegacaoProvider>
      <Tabs
        screenOptions={{ headerShown: false }}
        tabBar={(props) => <BarraNavegacao {...props} />}
      >
        <Tabs.Screen name="TelaInicial" />
        <Tabs.Screen name="TelaHistorico" />
        <Tabs.Screen name="TelaCapturar" />
        <Tabs.Screen name="TelaRegistrar" />
        <Tabs.Screen name="TelaPerfil" />
      </Tabs>
    </EspacoBarraNavegacaoProvider>
  );
}
