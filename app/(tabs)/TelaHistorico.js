import React, { useMemo, useState } from 'react';
import { ActivityIndicator, RefreshControl, ScrollView, SafeAreaView, Text, TouchableOpacity, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather, Ionicons, MaterialCommunityIcons } from '@expo/vector-icons';
import criarEstilos from '../../styles/TelaHistoricoStyles';
import { useEstilos } from '../../contexts/AppTheme';
import { useEspacoBarraNavegacao } from '../../contexts/EspacoBarraNavegacao';
import { useDadosRefeicoes } from '../../hooks/use-dados-refeicoes';

const DIAS_SEMANA = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
const MESES = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez'];

function formatarNumero(valor) {
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 0;
  return Math.round(numero);
}

function mesmoDia(a, b) {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

function formatarRotuloDia(data) {
  const hoje = new Date();
  const ontem = new Date();
  ontem.setDate(hoje.getDate() - 1);

  if (mesmoDia(data, hoje)) return 'Hoje';
  if (mesmoDia(data, ontem)) return 'Ontem';

  return `${DIAS_SEMANA[data.getDay()]}, ${data.getDate()} ${MESES[data.getMonth()]}`;
}

function formatarHorario(data) {
  const horas = String(data.getHours()).padStart(2, '0');
  const minutos = String(data.getMinutes()).padStart(2, '0');
  return `${horas}:${minutos}`;
}

function agruparPorDia(refeicoes, metaKcalDiaria) {
  const grupos = new Map();

  refeicoes.forEach((refeicao) => {
    const data = new Date(refeicao.criada_em);
    const chave = data.toDateString();

    if (!grupos.has(chave)) {
      grupos.set(chave, { data, refeicoes: [] });
    }
    grupos.get(chave).refeicoes.push(refeicao);
  });

  return Array.from(grupos.values())
    .sort((a, b) => b.data - a.data)
    .map((grupo) => {
      const totalKcal = grupo.refeicoes.reduce(
        (soma, r) => soma + formatarNumero(r.total_calorias),
        0
      );
      const percentual = Math.min(100, Math.round((totalKcal / metaKcalDiaria) * 100));

      return {
        rotulo: formatarRotuloDia(grupo.data),
        totalKcal,
        metaKcal: metaKcalDiaria,
        quantidadeRefeicoes: grupo.refeicoes.length,
        percentual,
        refeicoes: grupo.refeicoes.map((r) => ({
          nome: r.nomeRefeicao,
          horario: formatarHorario(new Date(r.criada_em)),
          kcal: formatarNumero(r.total_calorias),
          proteinas: formatarNumero(r.total_proteinas),
          carboidratos: formatarNumero(r.total_carboidratos),
          gorduras: formatarNumero(r.total_gorduras),
          itens: (r.itens || []).map((item) => ({
            nome: item.nome,
            quantidade: item.quantidade_estimada,
            calorias: formatarNumero(item.calorias),
            proteinas: formatarNumero(item.proteinas),
            carboidratos: formatarNumero(item.carboidratos),
            gorduras: formatarNumero(item.gorduras),
          })),
        })),
      };
    });
}

export default function TelaHistorico() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const espacoInferior = useEspacoBarraNavegacao();
  const { refeicoes, perfil, carregando, mensagemErro, atualizar } = useDadosRefeicoes();
  const diasHistorico = useMemo(() => agruparPorDia(refeicoes, Number(perfil?.meta_calorica) || 2000), [refeicoes, perfil]);
  const [diaExpandido, setDiaExpandido] = useState(undefined);
  const [refeicaoExpandida, setRefeicaoExpandida] = useState(null);

  const alternarDia = (rotulo) => {
    const atual = diaExpandido === undefined ? diasHistorico[0]?.rotulo : diaExpandido;
    setDiaExpandido(atual === rotulo ? null : rotulo);
  };

  const alternarRefeicao = (chave) => {
    setRefeicaoExpandida(refeicaoExpandida === chave ? null : chave);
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
        contentContainerStyle={[estilos.conteudoInterno, { paddingBottom: espacoInferior }]}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={carregando} onRefresh={atualizar} tintColor={cores.primaria} />}
      >
        {carregando && (
          <View style={estilos.containerCarregando}>
            <ActivityIndicator color={cores.primaria} size="large" />
          </View>
        )}

        {!carregando && mensagemErro ? (
          <Text style={estilos.textoErro}>{mensagemErro}</Text>
        ) : null}

        {!carregando && !mensagemErro && diasHistorico.length === 0 && (
          <Text style={estilos.textoVazio}>Nenhuma refeição registrada ainda.</Text>
        )}

        {!carregando &&
          diasHistorico.map((dia) => {
            const expandido = diaExpandido === undefined ? dia === diasHistorico[0] : diaExpandido === dia.rotulo;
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
                    {dia.refeicoes.map((refeicao, indice) => {
                      const chaveRefeicao = `${dia.rotulo}-${refeicao.nome}-${indice}`;
                      const refeicaoAberta = refeicaoExpandida === chaveRefeicao;

                      return (
                        <View key={chaveRefeicao} style={estilos.blocoRefeicao}>
                          <TouchableOpacity
                            style={estilos.linhaRefeicao}
                            onPress={() => alternarRefeicao(chaveRefeicao)}
                          >
                            <View style={estilos.circuloIconeRefeicao}>
                              <Ionicons name="restaurant-outline" size={16} color={cores.primaria} />
                            </View>
                            <View style={estilos.infoRefeicao}>
                              <Text style={estilos.nomeRefeicao}>{refeicao.nome}</Text>
                              <Text style={estilos.horarioRefeicao}>{refeicao.horario}</Text>
                            </View>
                            <Text style={estilos.kcalRefeicao}>{refeicao.kcal} kcal</Text>
                            <Feather
                              name={refeicaoAberta ? 'chevron-up' : 'chevron-down'}
                              size={16}
                              color={cores.textoSecundario}
                            />
                          </TouchableOpacity>

                          {refeicaoAberta && (
                            <View style={estilos.detalhesRefeicao}>
                              <View style={estilos.linhaMacros}>
                                <Text style={estilos.textoMacro}>Prot: {refeicao.proteinas}g</Text>
                                <Text style={estilos.textoMacro}>Carb: {refeicao.carboidratos}g</Text>
                                <Text style={estilos.textoMacro}>Gord: {refeicao.gorduras}g</Text>
                              </View>

                              {refeicao.itens.length > 0 ? (
                                refeicao.itens.map((item, indiceItem) => (
                                  <View key={`${item.nome}-${indiceItem}`} style={estilos.linhaItem}>
                                    <View style={estilos.infoItem}>
                                      <Text style={estilos.nomeItem}>{item.nome}</Text>
                                      {item.quantidade ? (
                                        <Text style={estilos.quantidadeItem}>{item.quantidade}</Text>
                                      ) : null}
                                    </View>
                                    <Text style={estilos.kcalItem}>{item.calorias} kcal</Text>
                                  </View>
                                ))
                              ) : (
                                <Text style={estilos.textoSemItens}>
                                  Nenhum ingrediente detalhado.
                                </Text>
                              )}
                            </View>
                          )}
                        </View>
                      );
                    })}
                  </View>
                )}
              </View>
            );
          })}
      </ScrollView>
    </SafeAreaView>
  );
}
