import React, { useState } from 'react';
import { View, Text, ScrollView, SafeAreaView, TouchableOpacity } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import { cores } from '../../styles/Cores';
import estilos from '../../styles/TelaHistoricoStyles';

const diasHistorico = [
  {
    rotulo: 'Hoje',
    totalKcal: 1450,
    metaKcal: 2000,
    quantidadeRefeicoes: 3,
    percentual: 73,
    refeicoes: [
      { nome: 'Café da Manhã', horario: '08:30', kcal: 450 },
      { nome: 'Almoço', horario: '12:45', kcal: 680 },
      { nome: 'Lanche', horario: '16:00', kcal: 320 },
    ],
  },
  {
    rotulo: 'Ontem',
    totalKcal: 1920,
    metaKcal: 2000,
    quantidadeRefeicoes: 3,
    percentual: 96,
    refeicoes: [],
  },
  {
    rotulo: 'Sex, 15 Ago',
    totalKcal: 1780,
    metaKcal: 2000,
    quantidadeRefeicoes: 3,
    percentual: 89,
    refeicoes: [],
  },
];

export default function HistoricoScreen() {
  const [diaExpandido, setDiaExpandido] = useState('Hoje');

  const alternarDia = (rotulo) => {
    setDiaExpandido(diaExpandido === rotulo ? null : rotulo);
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <LinearGradient
        colors={[cores.primaria, cores.primariaEscura]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.cabecalho}
      >
        <Text style={estilos.titulo}>Histórico</Text>
        <Text style={estilos.subtitulo}>Refeições dos últimos dias</Text>
      </LinearGradient>

      <ScrollView
        style={estilos.conteudo}
        contentContainerStyle={estilos.conteudoInterno}
        showsVerticalScrollIndicator={false}
      >
        {diasHistorico.map((dia) => {
          const expandido = diaExpandido === dia.rotulo;
          return (
            <View key={dia.rotulo} style={estilos.cartaoDia}>
              <TouchableOpacity
                style={estilos.linhaCabecalhoDia}
                onPress={() => alternarDia(dia.rotulo)}
              >
                <View>
                  <Text style={estilos.rotuloDia}>{dia.rotulo}</Text>
                  <Text style={estilos.quantidadeRefeicoes}>
                    {dia.quantidadeRefeicoes} refeições
                  </Text>
                </View>
                <View style={estilos.linhaKcalDia}>
                  <MaterialCommunityIcons name="fire" size={16} color={cores.destaqueAmbar} />
                  <Text style={estilos.kcalDia}>{dia.totalKcal}</Text>
                  <Feather
                    name={expandido ? 'chevron-up' : 'chevron-down'}
                    size={18}
                    color={cores.textoSecundario}
                    style={estilos.iconeChevron}
                  />
                </View>
              </TouchableOpacity>

              <Text style={estilos.metaDia}>de {dia.metaKcal} kcal</Text>

              <View style={estilos.trilhaBarra}>
                <View style={[estilos.barraPreenchida, { width: `${dia.percentual}%` }]} />
              </View>

              <Text style={estilos.percentualDia}>{dia.percentual}% da meta diária</Text>

              {expandido && dia.refeicoes.length > 0 && (
                <View style={estilos.listaRefeicoes}>
                  {dia.refeicoes.map((refeicao) => (
                    <View key={refeicao.nome} style={estilos.linhaRefeicao}>
                      <View style={estilos.circuloIconeRefeicao}>
                        <Ionicons name="restaurant-outline" size={16} color={cores.primaria} />
                      </View>
                      <View style={estilos.infoRefeicao}>
                        <Text style={estilos.nomeRefeicao}>{refeicao.nome}</Text>
                        <Text style={estilos.horarioRefeicao}>{refeicao.horario}</Text>
                      </View>
                      <Text style={estilos.kcalRefeicao}>{refeicao.kcal} kcal</Text>
                      <Feather name="chevron-down" size={16} color={cores.textoSecundario} />
                    </View>
                  ))}
                </View>
              )}
            </View>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
}