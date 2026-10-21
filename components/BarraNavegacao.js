import { Feather } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import React, { useEffect, useState } from 'react';
import { Platform, Text, TouchableOpacity, View } from 'react-native';
import criarEstilos from '../styles/BarraNavegacaoStyles';
import { useEstilos } from '../contexts/AppTheme';
import { useMedicaoBarraNavegacao } from '../contexts/EspacoBarraNavegacao';

const configuracaoAbas = {
  TelaInicial: { rotulo: 'Home', icone: 'home' },
  TelaHistorico: { rotulo: 'Histórico', icone: 'clock' },
  TelaCapturar: { rotulo: '', icone: 'camera', destaque: true },
  TelaRegistrar: { rotulo: 'Registrar', icone: 'edit-3' },
  TelaPerfil: { rotulo: 'Perfil', icone: 'user' },
};

export default function BarraNavegacao({ state, navigation, insets }) {
  const { cores, estilos, modoEscuro } = useEstilos(criarEstilos);
  const atualizarEspaco = useMedicaoBarraNavegacao();
  const [altura, setAltura] = useState(0);
  const distanciaInferior = Math.max(Platform.OS === 'ios' ? 28 : 20, insets?.bottom || 0);
  useEffect(() => {
    atualizarEspaco(altura, distanciaInferior);
  }, [altura, distanciaInferior, atualizarEspaco]);
  const rotasVisiveis = state.routes.filter((rota) => configuracaoAbas[rota.name]);
  const rotaDestaque = rotasVisiveis.find((rota) => configuracaoAbas[rota.name].destaque);
  const rotaDestacaFocada = rotaDestaque && state.routes[state.index].key === rotaDestaque.key;

  const navegarPara = (nomeRota) => {
    navigation.navigate(nomeRota);
  };

  return (
    <View
      style={[estilos.container, { bottom: distanciaInferior }]}
      onLayout={(evento) => setAltura(evento.nativeEvent.layout.height)}
      testID="barra-navegacao"
    >
      <BlurView intensity={60} tint={modoEscuro ? 'dark' : 'light'} style={estilos.blur}>
        <View style={estilos.camadaBrilho} />
        <View style={estilos.linhaAbas}>
          {rotasVisiveis.map((rota) => {
            const config = configuracaoAbas[rota.name];
            const focada = state.routes[state.index].key === rota.key;

            if (config.destaque) {
              return <View key={rota.key} style={estilos.espacoDestaque} />;
            }

            return (
              <TouchableOpacity
                key={rota.key}
                style={estilos.itemAba}
                onPress={() => navegarPara(rota.name)}
                activeOpacity={0.7}
              >
                <Feather
                  name={config.icone}
                  size={20}
                  color={focada ? cores.primaria : cores.textoSecundario}
                />
                <Text
                  style={[
                    estilos.rotuloAba,
                    { color: focada ? cores.primaria : cores.textoSecundario },
                  ]}
                >
                  {config.rotulo}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </BlurView>

      {rotaDestaque && (
        <TouchableOpacity
          style={[estilos.botaoDestaque, rotaDestacaFocada && estilos.botaoDestaqueFocado]}
          onPress={() => navegarPara(rotaDestaque.name)}
          activeOpacity={0.85}
        >
          <Feather name={configuracaoAbas[rotaDestaque.name].icone} size={24} color="#fff" />
        </TouchableOpacity>
      )}
    </View>
  );
}
