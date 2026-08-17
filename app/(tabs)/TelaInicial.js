import { MaterialCommunityIcons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import { SafeAreaView, ScrollView, Text, View } from 'react-native';
import { cores } from '../../styles/Cores';
import estilos from '../../styles/TelaInicialStyles';

const macronutrientes = [
  {
    nome: 'Proteínas',
    atual: 85,
    meta: 150,
    percentual: 57,
    icone: 'food-drumstick',
    corIcone: cores.destaqueAmbar,
    corFundoIcone: cores.fundoAmbarClaro,
  },
  {
    nome: 'Carboidratos',
    atual: 180,
    meta: 250,
    percentual: 72,
    icone: 'grain',
    corIcone: cores.primaria,
    corFundoIcone: cores.fundoVerdeClaro,
  },
  {
    nome: 'Gorduras',
    atual: 45,
    meta: 65,
    percentual: 69,
    icone: 'water',
    corIcone: cores.textoSecundario,
    corFundoIcone: cores.fundoCinzaClaro,
  },
];

const refeicoesDeHoje = [
  { nome: 'Café da Manhã', horario: '08:30', kcal: 450 },
  { nome: 'Almoço', horario: '12:45', kcal: 680 },
  { nome: 'Lanche', horario: '16:00', kcal: 320 },
];

const caloriasAtuais = 1450;
const caloriasMeta = 2000;
const percentualMeta = 73;

export default function HomeScreen() {
  return (
    <SafeAreaView style={estilos.areaSegura}>
      <LinearGradient
        colors={[cores.primaria, cores.primariaEscura]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.cabecalho}
      >
        <Text style={estilos.saudacao}>Olá, Usuário!</Text>
      </LinearGradient>

      <ScrollView
        style={estilos.conteudo}
        contentContainerStyle={estilos.conteudoInterno}
        showsVerticalScrollIndicator={false}
      >
        <View style={estilos.cartaoCalorias}>
          <View style={estilos.linhaTitulo}>
            <MaterialCommunityIcons name="fire" size={18} color={cores.destaqueAmbar} />
            <Text style={estilos.tituloCartao}>Calorias Diárias</Text>
          </View>

          <View style={estilos.linhaCalorias}>
            <View>
              <Text style={estilos.numeroCalorias}>{caloriasAtuais}</Text>
              <Text style={estilos.legendaCalorias}>de {caloriasMeta} kcal</Text>
            </View>
            <View style={estilos.percentualBox}>
              <Text style={estilos.percentualTexto}>{percentualMeta}%</Text>
              <Text style={estilos.legendaCalorias}>do objetivo</Text>
            </View>
          </View>

          <View style={estilos.trilhaBarra}>
            <View style={[estilos.barraPreenchida, { width: `${percentualMeta}%` }]} />
          </View>
        </View>

        <Text style={estilos.tituloSecao}>Macronutrientes</Text>

        {macronutrientes.map((item) => (
          <View key={item.nome} style={estilos.cartaoMacro}>
            <View style={estilos.linhaMacroTopo}>
              <View style={estilos.linhaMacroInfo}>
                <View style={[estilos.circuloIconeMacro, { backgroundColor: item.corFundoIcone }]}>
                  <MaterialCommunityIcons name={item.icone} size={18} color={item.corIcone} />
                </View>
                <View>
                  <Text style={estilos.nomeMacro}>{item.nome}</Text>
                  <Text style={estilos.valoresMacro}>
                    {item.atual}g / {item.meta}g
                  </Text>
                </View>
              </View>
              <Text style={[estilos.percentualMacro, { color: item.corIcone }]}>
                {item.percentual}%
              </Text>
            </View>
            <View style={estilos.trilhaBarra}>
              <View
                style={[
                  estilos.barraPreenchida,
                  { width: `${item.percentual}%`, backgroundColor: item.corIcone },
                ]}
              />
            </View>
          </View>
        ))}

        <View style={estilos.cartaoRefeicoes}>
          <Text style={estilos.tituloCartao}>Refeições de Hoje</Text>
          {refeicoesDeHoje.map((refeicao, indice) => (
            <View
              key={refeicao.nome}
              style={[
                estilos.linhaRefeicao,
                indice === refeicoesDeHoje.length - 1 && estilos.linhaRefeicaoSemBorda,
              ]}
            >
              <View>
                <Text style={estilos.nomeRefeicao}>{refeicao.nome}</Text>
                <Text style={estilos.horarioRefeicao}>{refeicao.horario}</Text>
              </View>
              <Text style={estilos.kcalRefeicao}>{refeicao.kcal} kcal</Text>
            </View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}