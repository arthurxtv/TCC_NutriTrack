import { MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import React, { useCallback, useState } from "react";
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  View,
} from "react-native";
import { buscarPerfil } from "../../services/autenticacao";
import { buscarRefeicoes } from "../../services/refeicoes";
import { cores } from "../../styles/Cores";
import estilos from "../../styles/TelaInicialStyles";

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

function mesmoDia(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

export default function TelaInicial() {
  const [carregando, setCarregando] = useState(true);
  const [mensagemErro, setMensagemErro] = useState("");
  const [metas, setMetas] = useState({
    calorias: 2000,
    proteinas: 150,
    carboidratos: 250,
    gorduras: 65,
  });
  const [resumo, setResumo] = useState({
    caloriasAtuais: 0,
    proteinasAtuais: 0,
    carboidratosAtuais: 0,
    gordurasAtuais: 0,
    refeicoesDeHoje: [],
  });

  useFocusEffect(
      useCallback(() => {
      async function carregarResumoDoDia() {
        try {
          const [refeicoes, perfil] = await Promise.all([
            buscarRefeicoes(),
            buscarPerfil(),
          ]);

          if (perfil.meta_calorica) {
            setMetas({
              calorias: formatarNumero(perfil.meta_calorica),
              proteinas: formatarNumero(perfil.meta_proteina),
              carboidratos: formatarNumero(perfil.meta_carboidrato),
              gorduras: formatarNumero(perfil.meta_gordura),
            });
          }

          const hoje = new Date();

          const refeicoesDeHoje = refeicoes
            .filter((r) => mesmoDia(new Date(r.criada_em), hoje))
            .sort((a, b) => new Date(a.criada_em) - new Date(b.criada_em));

          const totais = refeicoesDeHoje.reduce(
            (acumulado, r) => ({
              calorias: acumulado.calorias + formatarNumero(r.total_calorias),
              proteinas: acumulado.proteinas + formatarNumero(r.total_proteinas),
              carboidratos:
                acumulado.carboidratos + formatarNumero(r.total_carboidratos),
              gorduras: acumulado.gorduras + formatarNumero(r.total_gorduras),
            }),
            { calorias: 0, proteinas: 0, carboidratos: 0, gorduras: 0 },
          );

          setResumo({
            caloriasAtuais: totais.calorias,
            proteinasAtuais: totais.proteinas,
            carboidratosAtuais: totais.carboidratos,
            gordurasAtuais: totais.gorduras,
            refeicoesDeHoje: refeicoesDeHoje.map((r) => ({
              nome: r.nomeRefeicao,
              horario: formatarHorario(new Date(r.criada_em)),
              kcal: formatarNumero(r.total_calorias),
            })),
          });
        } catch (erro) {
          setMensagemErro(erro.message);
        } finally {
          setCarregando(false);
        }
      }

      carregarResumoDoDia();
    }, [])
  );

  const percentualMeta = Math.min(
    100,
    Math.round((resumo.caloriasAtuais / metas.calorias) * 100),
  );

  const macronutrientes = [
    {
      nome: "Proteínas",
      atual: resumo.proteinasAtuais,
      meta: metas.proteinas,
      percentual: Math.min(
        100,
        Math.round((resumo.proteinasAtuais / metas.proteinas) * 100),
      ),
      icone: "food-drumstick",
      corIcone: cores.destaqueAmbar,
      corFundoIcone: cores.fundoAmbarClaro,
    },
    {
      nome: "Carboidratos",
      atual: resumo.carboidratosAtuais,
      meta: metas.carboidratos,
      percentual: Math.min(
        100,
        Math.round((resumo.carboidratosAtuais / metas.carboidratos) * 100),
      ),
      icone: "grain",
      corIcone: cores.primaria,
      corFundoIcone: cores.fundoVerdeClaro,
    },
    {
      nome: "Gorduras",
      atual: resumo.gordurasAtuais,
      meta: metas.gorduras,
      percentual: Math.min(
        100,
        Math.round((resumo.gordurasAtuais / metas.gorduras) * 100),
      ),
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
        <Text style={estilos.saudacao}>Olá, Usuário!</Text>
      </LinearGradient>

      <ScrollView
        style={estilos.conteudo}
        contentContainerStyle={estilos.conteudoInterno}
        showsVerticalScrollIndicator={false}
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

            <View style={estilos.cartaoRefeicoes}>
              <Text style={estilos.tituloCartao}>Refeições de Hoje</Text>

              {resumo.refeicoesDeHoje.length === 0 && (
                <Text style={estilos.textoVazio}>
                  Nenhuma refeição registrada hoje.
                </Text>
              )}

              {resumo.refeicoesDeHoje.map((refeicao, indice) => (
                <View
                  key={`${refeicao.nome}-${indice}`}
                  style={[
                    estilos.linhaRefeicao,
                    indice === resumo.refeicoesDeHoje.length - 1 &&
                      estilos.linhaRefeicaoSemBorda,
                  ]}
                >
                  <View>
                    <Text style={estilos.nomeRefeicao}>{refeicao.nome}</Text>
                    <Text style={estilos.horarioRefeicao}>
                      {refeicao.horario}
                    </Text>
                  </View>
                  <Text style={estilos.kcalRefeicao}>{refeicao.kcal} kcal</Text>
                </View>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
