import React from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { Feather } from '@expo/vector-icons';
import estilos from '../../styles/TelaCapturarStyles';

export default function CapturarRefeicaoScreen({ aoFechar, aoAbrirCamera }) {
  return (
    <SafeAreaView style={estilos.areaSegura}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Registrar Refeição</Text>
        <TouchableOpacity style={estilos.botaoFechar} onPress={aoFechar}>
          <Feather name="x" size={20} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={estilos.conteudo}>
        <View style={estilos.circuloCamera}>
          <Feather name="camera" size={32} color="#fff" />
        </View>
        <Text style={estilos.tituloConteudo}>Tire uma foto do seu prato</Text>
        <Text style={estilos.subtituloConteudo}>
          Posicione o prato dentro do círculo guia para melhor análise
        </Text>

        <TouchableOpacity style={estilos.botaoAbrirCamera} onPress={aoAbrirCamera}>
          <Feather name="camera" size={16} color="#fff" />
          <Text style={estilos.textoBotaoAbrirCamera}>Abrir Câmera</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}