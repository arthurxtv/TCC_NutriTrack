import { Feather } from "@expo/vector-icons";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { analisarRefeicao } from "../../services/refeicoes";
import criarEstilos from '../../styles/TelaCapturarStyles';
import { useEstilos } from '../../contexts/AppTheme';
import { useEspacoBarraNavegacao } from '../../contexts/EspacoBarraNavegacao';

export default function CapturarRefeicaoScreen() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const router = useRouter();
  const espacoInferior = useEspacoBarraNavegacao();
  const [imagemSelecionada, setImagemSelecionada] = useState(null);
  const [nomeRefeicao, setNomeRefeicao] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [preparandoImagem, setPreparandoImagem] = useState(false);
  const [resultado, setResultado] = useState(null);
  const [mensagemErro, setMensagemErro] = useState('');
  const analiseAtual = useRef(null);
  const selecaoAtual = useRef(0);
  const selecionandoImagem = useRef(false);

  useEffect(() => () => {
    selecaoAtual.current += 1;
    analiseAtual.current?.abort();
    analiseAtual.current = null;
  }, []);

  const removerImagem = () => {
    analiseAtual.current?.abort();
    analiseAtual.current = null;
    setImagemSelecionada(null);
    setResultado(null);
    setCarregando(false);
    setMensagemErro('');
  };

  const prepararImagem = async (imagem) => {
    let largura = Number(imagem.width);
    let altura = Number(imagem.height);
    if (!Number.isFinite(largura) || !Number.isFinite(altura) || largura <= 0 || altura <= 0) {
      const dimensoes = await new Promise((resolve, reject) => {
        Image.getSize(imagem.uri, (width, height) => resolve({ width, height }), reject);
      });
      largura = dimensoes.width;
      altura = dimensoes.height;
    }

    const acoes = Math.max(largura, altura) > 1280
      ? [{ resize: largura >= altura ? { width: 1280 } : { height: 1280 } }]
      : [];
    const resultadoImagem = await ImageManipulator.manipulateAsync(
      imagem.uri,
      acoes,
      { compress: 0.8, format: ImageManipulator.SaveFormat.JPEG },
    );
    return resultadoImagem.uri;
  };

  const selecionarImagem = async (origem) => {
    if (selecionandoImagem.current || carregando) return;
    selecionandoImagem.current = true;
    const selecao = ++selecaoAtual.current;
    setPreparandoImagem(true);
    setMensagemErro('');

    try {
      if (origem === 'camera') {
        const { status } = await ImagePicker.requestCameraPermissionsAsync();
        if (status !== 'granted') {
          if (selecaoAtual.current === selecao) {
            setMensagemErro('Precisamos de acesso à câmera para tirar a foto.');
            Alert.alert('Permissão necessária', 'Precisamos de acesso à câmera para tirar a foto.');
          }
          return;
        }
      }

      const opcoes = { mediaTypes: ['images'], quality: 1 };
      const resposta = origem === 'camera'
        ? await ImagePicker.launchCameraAsync(opcoes)
        : await ImagePicker.launchImageLibraryAsync(opcoes);

      if (resposta.canceled || !resposta.assets?.[0] || selecaoAtual.current !== selecao) return;
      const uriPreparada = await prepararImagem(resposta.assets[0]);
      if (selecaoAtual.current === selecao) setImagemSelecionada(uriPreparada);
    } catch {
      if (selecaoAtual.current === selecao) {
        setMensagemErro('Não foi possível abrir a foto. Tente escolher outra imagem ou tirar uma nova foto.');
        Alert.alert('Não foi possível abrir a foto', 'Tente escolher outra imagem ou tirar uma nova foto.');
      }
    } finally {
      if (selecaoAtual.current === selecao) {
        selecionandoImagem.current = false;
        setPreparandoImagem(false);
      }
    }
  };

  const abrirCamera = () => selecionarImagem('camera');
  const abrirGaleria = () => selecionarImagem('galeria');

  const enviarParaAnalise = async () => {
    if (analiseAtual.current || carregando || preparandoImagem) return;
    if (!imagemSelecionada) {
      setMensagemErro('Selecione ou tire uma foto primeiro.');
      Alert.alert("Atenção", "Selecione ou tire uma foto primeiro.");
      return;
    }

    if (!nomeRefeicao.trim()) {
      setMensagemErro('Informe um nome para a refeição.');
      Alert.alert("Atenção", "Informe um nome para a refeição.");
      return;
    }

    const controle = new AbortController();
    analiseAtual.current = controle;
    setCarregando(true);
    setMensagemErro('');
    try {
      const resposta = await analisarRefeicao(
        imagemSelecionada,
        nomeRefeicao.trim(),
        { signal: controle.signal },
      );
      if (analiseAtual.current !== controle || controle.signal.aborted) return;
      setResultado(resposta);
      setImagemSelecionada(null);
      setNomeRefeicao("");
    } catch (erro) {
      if (analiseAtual.current === controle && !controle.signal.aborted) {
        setMensagemErro(erro.message);
        Alert.alert("Erro", erro.message);
      }
    } finally {
      if (analiseAtual.current === controle) {
        analiseAtual.current = null;
        setCarregando(false);
      }
    }
  };

  const arredondar = (valor) => Math.round(Number(valor) || 0);
  const avisos = Array.isArray(resultado?.avisos)
    ? resultado.avisos.filter((aviso) => typeof aviso === 'string' && aviso.trim())
    : [];

  if (resultado) {
    return (
      <SafeAreaView style={estilos.areaSegura}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[estilos.resultadoInterno, { paddingBottom: espacoInferior }]}
          testID="rolagem-resultado-captura"
        >
          <Text style={estilos.titulo}>{resultado.nomeRefeicao}</Text>

          <View style={estilos.cartaoResultado}>
            <Text style={estilos.tituloEstimativa}>Estimativa nutricional</Text>
            <Text style={estilos.caloriasResultado}>
              ≈ {arredondar(resultado.total_calorias)} kcal
            </Text>
            <Text style={estilos.macrosResultado}>
              Proteínas ≈ {arredondar(resultado.total_proteinas)}g ·{' '}
              Carboidratos ≈ {arredondar(resultado.total_carboidratos)}g ·{' '}
              Gorduras ≈ {arredondar(resultado.total_gorduras)}g
            </Text>
            <Text style={estilos.legendaEstimativa}>
              Os valores e as porções são aproximados.
            </Text>
          </View>

          {avisos.length > 0 && (
            <View style={estilos.cartaoAvisos} testID="avisos-analise-refeicao">
              <View style={estilos.linhaTituloAvisos}>
                <Feather name="info" size={18} color={cores.destaqueAmbar} />
                <Text style={estilos.tituloAvisos} accessibilityRole="header">Observações da análise</Text>
              </View>
              {avisos.map((aviso, indice) => (
                <Text key={`${indice}-${aviso}`} style={estilos.textoAviso}>• {aviso}</Text>
              ))}
            </View>
          )}

          {(resultado.itensNewRefeicao || []).map((item, indice) => (
            <View
              key={`${item.nome}-${indice}`}
              style={estilos.cartaoItemResultado}
            >
              <Text style={estilos.nomeItemResultado}>
                {item.nome}
              </Text>
              <Text style={estilos.quantidadeItemResultado}>
                Porção estimada: {item.quantidade_estimada} · ≈ {arredondar(item.calorias)} kcal
              </Text>
            </View>
          ))}

          <TouchableOpacity
            style={[estilos.botaoAbrirCamera, { marginTop: 20 }]}
            accessibilityRole="button"
            accessibilityLabel="Ver no início"
            onPress={() => {
              setResultado(null);
              router.replace("/TelaInicial");
            }}
          >
            <Text style={estilos.textoBotaoAbrirCamera}>Ver no início</Text>
          </TouchableOpacity>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Registrar Refeição</Text>
      </View>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[estilos.conteudo, { paddingBottom: espacoInferior }]}
        keyboardShouldPersistTaps="handled"
        testID="rolagem-captura"
      >
        {imagemSelecionada ? (
          <View style={estilos.previaFoto}>
            <Image
              source={{ uri: imagemSelecionada }}
              style={estilos.fotoSelecionada}
              resizeMode="contain"
              accessibilityLabel="Foto selecionada para análise"
            />
            <TouchableOpacity
              style={estilos.botaoRemoverFoto}
              onPress={removerImagem}
              accessibilityRole="button"
              accessibilityLabel="Remover foto"
              hitSlop={8}
            >
              <Feather name="x" size={22} color="#fff" />
            </TouchableOpacity>
          </View>
        ) : (
          <View style={estilos.circuloCamera}>
            {preparandoImagem ? <ActivityIndicator color="#fff" /> : <Feather name="camera" size={32} color="#fff" />}
          </View>
        )}

        <Text style={estilos.tituloConteudo}>
          {preparandoImagem
            ? "Preparando foto..."
            : imagemSelecionada
            ? "Foto selecionada!"
            : "Tire uma foto do seu prato"}
        </Text>
        <Text style={estilos.subtituloConteudo}>
          Fotografe o prato inteiro, com boa iluminação e foco. Evite sombras e fotos borradas.
        </Text>

        {mensagemErro ? (
          <Text style={estilos.textoErro} accessibilityRole="alert">{mensagemErro}</Text>
        ) : null}

        <TextInput
          placeholder="Nome da refeição (ex: Almoço)"
          placeholderTextColor={cores.textoTerciario}
          value={nomeRefeicao}
          onChangeText={setNomeRefeicao}
          style={estilos.entradaNomeRefeicao}
          accessibilityLabel="Nome da refeição"
          maxLength={255}
          editable={!carregando}
        />

        {!imagemSelecionada ? (
          <>
            <TouchableOpacity
              style={[estilos.botaoAbrirCamera, preparandoImagem && estilos.botaoDesabilitado]}
              onPress={abrirCamera}
              disabled={preparandoImagem}
              accessibilityRole="button"
              accessibilityLabel="Abrir Câmera"
            >
              <Feather name="camera" size={16} color="#fff" />
              <Text style={estilos.textoBotaoAbrirCamera}>Abrir Câmera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.botaoAbrirCamera,
                { marginTop: 12, backgroundColor: "#666" },
                preparandoImagem && estilos.botaoDesabilitado,
              ]}
              onPress={abrirGaleria}
              disabled={preparandoImagem}
              accessibilityRole="button"
              accessibilityLabel="Escolher da Galeria"
            >
              <Feather name="image" size={16} color="#fff" />
              <Text style={estilos.textoBotaoAbrirCamera}>
                Escolher da Galeria
              </Text>
            </TouchableOpacity>
          </>
        ) : (
          <TouchableOpacity
            style={estilos.botaoAbrirCamera}
            onPress={enviarParaAnalise}
            disabled={carregando}
            accessibilityRole="button"
            accessibilityLabel="Analisar Refeição"
            accessibilityState={{ disabled: carregando, busy: carregando }}
          >
            {carregando ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <>
                <Feather name="check" size={16} color="#fff" />
                <Text style={estilos.textoBotaoAbrirCamera}>
                  Analisar Refeição
                </Text>
              </>
            )}
          </TouchableOpacity>
        )}
      </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
