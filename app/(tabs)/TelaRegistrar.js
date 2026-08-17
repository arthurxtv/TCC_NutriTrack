import React, { useState } from 'react';
import { View, Text, SafeAreaView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons } from '@expo/vector-icons';
import { cores } from '../../styles/Cores';
import estilos from '../../styles/TelaRegistrarStyles';

const opcoesRefeicao = ['Café da Manhã', 'Almoço', 'Lanche', 'Jantar', 'Outro'];

export default function RegistrarRefeicaoScreen() {
  const [tipoSelecionado, setTipoSelecionado] = useState(opcoesRefeicao[0]);
  const [menuAberto, setMenuAberto] = useState(false);

  const selecionarTipo = (tipo) => {
    setTipoSelecionado(tipo);
    setMenuAberto(false);
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <LinearGradient
        colors={[cores.primaria, cores.primariaEscura]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.cabecalho}
      >
        <Text style={estilos.titulo}>Registrar Refeição</Text>
        <Text style={estilos.subtitulo}>Adicione manualmente os alimentos do dia</Text>
      </LinearGradient>

      <View style={estilos.conteudo}>
        <View style={estilos.cartao}>
          <TouchableOpacity
            style={estilos.seletorTipo}
            onPress={() => setMenuAberto(!menuAberto)}
          >
            <Text style={estilos.textoSeletor}>{tipoSelecionado}</Text>
            <Feather
              name={menuAberto ? 'chevron-up' : 'chevron-down'}
              size={18}
              color={cores.textoPrincipal}
            />
          </TouchableOpacity>

          {menuAberto && (
            <View style={estilos.listaOpcoes}>
              {opcoesRefeicao.map((opcao) => (
                <TouchableOpacity
                  key={opcao}
                  style={[
                    estilos.itemOpcao,
                    opcao === tipoSelecionado && estilos.itemOpcaoSelecionado,
                  ]}
                  onPress={() => selecionarTipo(opcao)}
                >
                  <Text style={estilos.textoItemOpcao}>{opcao}</Text>
                </TouchableOpacity>
              ))}
            </View>
          )}

          {!menuAberto && (
            <>
              <View style={estilos.placeholderAlimento}>
                <Ionicons name="restaurant-outline" size={22} color={cores.textoTerciario} />
                <Text style={estilos.textoPlaceholder}>Nenhum alimento adicionado</Text>
              </View>

              <TouchableOpacity style={estilos.botaoAdicionarAlimento}>
                <Feather name="plus" size={16} color={cores.primaria} />
                <Text style={estilos.textoBotaoAdicionar}>Adicionar alimento</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <TouchableOpacity style={estilos.botaoNovaRefeicao}>
          <Feather name="plus" size={18} color={cores.primaria} />
          <Text style={estilos.textoBotaoNovaRefeicao}>Nova refeição</Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}