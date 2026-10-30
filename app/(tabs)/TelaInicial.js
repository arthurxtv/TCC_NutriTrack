import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React from "react";
import {
  ActivityIndicator,
  RefreshControl,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from "react-native";
import { useDadosRefeicoes } from "../../hooks/use-dados-refeicoes";
import { resumoDoDia, percentual } from "../../utils/resumoRefeicoes";
import criarEstilos from '../../styles/TelaInicialStyles';
import { useEstilos } from '../../contexts/AppTheme';
import ResumoAgua from '../../components/ResumoAgua';
import { useDadosAgua } from '../../hooks/use-dados-agua';

const ESPACO_TOPO = 20;
const ESPACO_BARRA_NAVEGACAO = 140;

function formatarNumero(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 0;
  return Math.round(numero);
}

function formatarHorario(data) {
  const horas = String(data.getHours()).padStart(2, "0");
  const minutos = String(data.getMinutes()).padStart(2, "0");
  return `${horas}:${minutos}`;
}

export default function TelaInicial() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const { refeicoes, perfil, carregando, mensagemErro, atualizar } = useDadosRefeicoes();
  const agua = useDadosAgua();
  const metas = {
    calorias: Number(perfil?.meta_calorica) || 2000,
    proteinas: Number(perfil?.meta_proteina) || 150,
    carboidratos: Number(perfil?.meta_carboidrato) || 200,
    gorduras: Number(perfil?.meta_gordura) || 67,
  };
  const resumo = resumoDoDia(refeicoes);
  const percentualMeta = percentual(resumo.caloriasAtuais, metas.calorias);

  const macronutrientes = [
    {
      nome: "Proteínas",
      atual: resumo.proteinasAtuais,
      meta: metas.proteinas,
      percentual: percentual(resumo.proteinasAtuais, metas.proteinas),
      icone: "food-drumstick",
      corIcone: cores.destaqueAmbar,
      corFundoIcone: cores.fundoAmbarClaro,
    },
    {
      nome: "Carboidratos",
      atual: resumo.carboidratosAtuais,
      meta: metas.carboidratos,
      percentual: percentual(resumo.carboidratosAtuais, metas.carboidratos),
      icone: "grain",
      corIcone: cores.primaria,
      corFundoIcone: cores.fundoVerdeClaro,
    },
    {
      nome: "Gorduras",
      atual: resumo.gordurasAtuais,
      meta: metas.gorduras,
      percentual: percentual(resumo.gordurasAtuais, metas.gorduras),
      icone: "water",
      corIcone: cores.textoSecundario,
      corFundoIcone: cores.fundoCinzaClaro,
    },
  ];

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <LinearGradient
        colors={[cores.primaria, cores.primariaEscura]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.cabecalho}
      >
        <Text style={estilos.saudacao}>Olá, {perfil?.nome_completo?.split(" ")[0] || "Usuário"}!</Text>
      </LinearGradient>

      <ScrollView
        style={[estilos.conteudo, { marginTop: 0 }]}
        contentContainerStyle={[
          estilos.conteudoInterno,
          { paddingTop: ESPACO_TOPO, paddingBottom: ESPACO_BARRA_NAVEGACAO },
        ]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={carregando || agua.carregando} onRefresh={() => { atualizar(); agua.atualizar(); }} tintColor={cores.primaria} />}
      >
        {carregando && (
          <View style={estilos.containerCarregando}>
            <ActivityIndicator color={cores.primaria} size="large" />
          </View>
        )}

        {!carregando && mensagemErro ? (
          <Text style={estilos.textoErro}>{mensagemErro}</Text>
        ) : null}

        {!carregando && !mensagemErro && (
          <>
            <View style={estilos.cartaoCalorias}>
              <View style={estilos.linhaTitulo}>
                <MaterialCommunityIcons
                  name="fire"
                  size={18}
                  color={cores.destaqueAmbar}
                />
                <Text style={estilos.tituloCartao}>Calorias Diárias</Text>
              </View>

              <View style={estilos.linhaCalorias}>
                <View>
                  <Text style={estilos.numeroCalorias}>
                    {resumo.caloriasAtuais}
                  </Text>
                  <Text style={estilos.legendaCalorias}>
                    de {metas.calorias} kcal
                  </Text>
                </View>
                <View style={estilos.percentualBox}>
                  <Text style={estilos.percentualTexto}>{percentualMeta}%</Text>
                  <Text style={estilos.legendaCalorias}>do objetivo</Text>
                </View>
              </View>

              <View style={estilos.trilhaBarra}>
                <View
                  style={[
                    estilos.barraPreenchida,
                    { width: `${percentualMeta}%` },
                  ]}
                />
              </View>
            </View>

            <Text style={estilos.tituloSecao}>Macronutrientes</Text>

            {macronutrientes.map((item) => (
              <View key={item.nome} style={estilos.cartaoMacro}>
                <View style={estilos.linhaMacroTopo}>
                  <View style={estilos.linhaMacroInfo}>
                    <View
                      style={[
                        estilos.circuloIconeMacro,
                        { backgroundColor: item.corFundoIcone },
                      ]}
                    >
                      <MaterialCommunityIcons
                        name={item.icone}
                        size={18}
                        color={item.corIcone}
                      />
                    </View>
                    <View>
                      <Text style={estilos.nomeMacro}>{item.nome}</Text>
                      <Text style={estilos.valoresMacro}>
                        {item.atual}g / {item.meta}g
                      </Text>
                    </View>
                  </View>
                  <Text
                    style={[estilos.percentualMacro, { color: item.corIcone }]}
                  >
                    {item.percentual}%
                  </Text>
                </View>
                <View style={estilos.trilhaBarra}>
                  <View
                    style={[
                      estilos.barraPreenchida,
                      {
                        width: `${item.percentual}%`,
                        backgroundColor: item.corIcone,
                      },
                    ]}
                  />
                </View>
              </View>
            ))}

            <ResumoAgua {...agua} />

            <View style={estilos.cartaoRefeicoes}>
              <Text style={estilos.tituloCartao}>Refeições de Hoje</Text>

              {resumo.refeicoesDeHoje.length === 0 && (
                <Text style={estilos.textoVazio}>
                  Nenhuma refeição registrada hoje.
                </Text>
              )}

              {resumo.refeicoesDeHoje.map((refeicao, indice) => (
                <View
                  key={`${refeicao.nomeRefeicao}-${indice}`}
                  style={[
                    estilos.linhaRefeicao,
                    indice === resumo.refeicoesDeHoje.length - 1 &&
                      estilos.linhaRefeicaoSemBorda,
                  ]}
                >
                  <View>
                    <Text style={estilos.nomeRefeicao}>{refeicao.nomeRefeicao}</Text>
                    <Text style={estilos.horarioRefeicao}>
                      {formatarHorario(new Date(refeicao.criada_em))}
                    </Text>
                  </View>
                  <Text style={estilos.kcalRefeicao}>{formatarNumero(refeicao.total_calorias)} kcal</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}