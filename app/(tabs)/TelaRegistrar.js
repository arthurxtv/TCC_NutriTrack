import React, { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Feather } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useEstilos } from '../../contexts/AppTheme';
import criarEstilos from '../../styles/TelaRegistrarStyles';
import { registrarRefeicaoManual } from '../../services/refeicoes';
import RegistroAgua from '../../components/RegistroAgua';

const opcoesRefeicao = ['Café da Manhã', 'Almoço', 'Lanche', 'Jantar', 'Outro'];
const camposNutrientes = [
  ['calorias', 'Calorias (kcal)'],
  ['proteinas', 'Proteínas (g)'],
  ['carboidratos', 'Carboidratos (g)'],
  ['gorduras', 'Gorduras (g)'],
];
const alimentoVazio = () => ({
  nome: '',
  quantidade_estimada: '',
  calorias: '',
  proteinas: '',
  carboidratos: '',
  gorduras: '',
});

export default function RegistrarRefeicaoScreen() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const router = useRouter();
  const [tipoSelecionado, setTipoSelecionado] = useState(opcoesRefeicao[0]);
  const [menuAberto, setMenuAberto] = useState(false);
  const [itens, setItens] = useState([]);
  const [alimento, setAlimento] = useState(null);
  const [mensagemErro, setMensagemErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const adicionarAlimento = () => {
    const numeros = Object.fromEntries(
      camposNutrientes.map(([campo]) => [
        campo,
        Number(alimento[campo].trim().replace(',', '.')),
      ]),
    );
    if (
      !alimento.nome.trim() ||
      !alimento.quantidade_estimada.trim() ||
      alimento.nome.trim().length > 255 ||
      alimento.quantidade_estimada.trim().length > 255 ||
      camposNutrientes.some(
        ([campo]) =>
          !alimento[campo].trim() ||
          !Number.isFinite(numeros[campo]) ||
          numeros[campo] < 0 ||
          numeros[campo] > 999999.99,
      )
    ) {
      setMensagemErro(
        'Preencha nome, quantidade e todos os nutrientes com valores válidos. Use 0 quando não houver o nutriente.',
      );
      return;
    }
    setItens((atuais) => [
      ...atuais,
      {
        nome: alimento.nome.trim(),
        quantidade_estimada: alimento.quantidade_estimada.trim(),
        ...numeros,
      },
    ]);
    setAlimento(null);
    setMensagemErro('');
  };

  const salvar = async () => {
    if (!itens.length || salvando || alimento) return;
    setSalvando(true);
    setMensagemErro('');
    try {
      await registrarRefeicaoManual(tipoSelecionado, itens);
      setItens([]);
      router.navigate('/(tabs)/TelaInicial');
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <LinearGradient
        colors={[cores.primaria, cores.primariaEscura]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={estilos.cabecalho}
      >
        <Text style={estilos.titulo}>Registrar</Text>
        <Text style={estilos.subtitulo}>
          Registre suas refeições e a água do dia
        </Text>
      </LinearGradient>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          style={estilos.conteudo}
          contentContainerStyle={estilos.conteudoInterno}
          keyboardShouldPersistTaps="handled"
        >
          <RegistroAgua />
          <View style={estilos.cartao}>
            <TouchableOpacity
              style={estilos.seletorTipo}
              disabled={salvando}
              onPress={() => setMenuAberto(!menuAberto)}
              accessibilityRole="button"
              accessibilityLabel="Selecionar tipo de refeição"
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
                    onPress={() => {
                      setTipoSelecionado(opcao);
                      setMenuAberto(false);
                    }}
                    accessibilityRole="button"
                  >
                    <Text style={estilos.textoItemOpcao}>{opcao}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}
            {!itens.length && !alimento && (
              <View style={estilos.placeholderAlimento}>
                <Text style={estilos.textoPlaceholder}>
                  Nenhum alimento adicionado
                </Text>
              </View>
            )}
            {itens.map((item, indice) => (
              <View key={indice} style={estilos.linhaAlimento}>
                <View style={{ flex: 1 }}>
                  <Text style={estilos.textoSeletor}>{item.nome}</Text>
                  <Text style={estilos.rotulo}>
                    {item.quantidade_estimada} · {item.calorias} kcal
                  </Text>
                  <Text style={estilos.rotulo}>
                    P: {item.proteinas}g · C: {item.carboidratos}g · G:{' '}
                    {item.gorduras}g
                  </Text>
                </View>
                <TouchableOpacity
                  disabled={salvando}
                  onPress={() =>
                    setItens((atuais) => atuais.filter((_, i) => i !== indice))
                  }
                  accessibilityRole="button"
                  accessibilityLabel={`Remover ${item.nome}`}
                  style={{ padding: 10 }}
                >
                  <Feather
                    name="trash-2"
                    size={20}
                    color={cores.textoPrincipal}
                  />
                </TouchableOpacity>
              </View>
            ))}
            {alimento && (
              <View style={estilos.formulario}>
                <Text style={estilos.textoSeletor}>Adicionar alimento</Text>
                <Text style={estilos.rotulo}>Nome do alimento</Text>
                <TextInput
                  accessibilityLabel="Nome do alimento"
                  maxLength={255}
                  style={estilos.entrada}
                  value={alimento.nome}
                  onChangeText={(nome) => setAlimento((a) => ({ ...a, nome }))}
                  placeholder="Ex.: arroz cozido"
                  placeholderTextColor={cores.textoTerciario}
                />
                <Text style={estilos.rotulo}>Quantidade consumida</Text>
                <TextInput
                  accessibilityLabel="Quantidade consumida"
                  maxLength={255}
                  style={estilos.entrada}
                  value={alimento.quantidade_estimada}
                  onChangeText={(quantidade_estimada) =>
                    setAlimento((a) => ({ ...a, quantidade_estimada }))
                  }
                  placeholder="Ex.: 100 g ou 1 unidade"
                  placeholderTextColor={cores.textoTerciario}
                />
                <Text style={estilos.rotulo}>
                  Informe os nutrientes da porção consumida, não de 100 g.
                </Text>
                {camposNutrientes.map(([campo, rotulo]) => (
                  <View key={campo}>
                    <Text style={estilos.rotulo}>{rotulo}</Text>
                    <TextInput
                      accessibilityLabel={rotulo}
                      keyboardType="decimal-pad"
                      maxLength={12}
                      style={estilos.entrada}
                      value={alimento[campo]}
                      onChangeText={(valor) =>
                        setAlimento((a) => ({ ...a, [campo]: valor }))
                      }
                      placeholder="0"
                      placeholderTextColor={cores.textoTerciario}
                    />
                  </View>
                ))}
                <TouchableOpacity
                  style={estilos.botaoSalvar}
                  onPress={adicionarAlimento}
                  accessibilityRole="button"
                >
                  <Text style={estilos.textoSalvar}>Confirmar alimento</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={estilos.botaoAdicionarAlimento}
                  onPress={() => {
                    setAlimento(null);
                    setMensagemErro('');
                  }}
                  accessibilityRole="button"
                >
                  <Text style={estilos.textoBotaoAdicionar}>
                    Cancelar alimento
                  </Text>
                </TouchableOpacity>
              </View>
            )}
            {!alimento && itens.length < 50 && (
              <TouchableOpacity
                disabled={salvando}
                style={estilos.botaoAdicionarAlimento}
                onPress={() => {
                  setAlimento(alimentoVazio());
                  setMensagemErro('');
                }}
                accessibilityRole="button"
              >
                <Feather name="plus" size={16} color={cores.primaria} />
                <Text style={estilos.textoBotaoAdicionar}>
                  Adicionar alimento
                </Text>
              </TouchableOpacity>
            )}
            {!!itens.length && (
              <Text style={estilos.rotulo}>
                Total:{' '}
                {itens
                  .reduce((soma, item) => soma + item.calorias, 0)
                  .toFixed(1)}{' '}
                kcal
              </Text>
            )}
            {!!mensagemErro && (
              <Text accessibilityRole="alert" style={estilos.textoErro}>
                {mensagemErro}
              </Text>
            )}
            <TouchableOpacity
              style={[
                estilos.botaoSalvar,
                (!itens.length || alimento || salvando) && { opacity: 0.5 },
              ]}
              disabled={!itens.length || !!alimento || salvando}
              onPress={salvar}
              accessibilityRole="button"
            >
              {salvando ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={estilos.textoSalvar}>Salvar refeição</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
