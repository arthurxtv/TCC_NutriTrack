import { Tabs } from 'expo-router';
import React from 'react';
import BarraNavegacao from '../../components/BarraNavegacao';

export default function TabLayout() {
  return (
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
  );
}