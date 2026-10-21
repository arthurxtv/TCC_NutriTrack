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
  const [resultado, setResultado] = useState(null);
  const analiseAtual = useRef(null);

  useEffect(() => () => {
    analiseAtual.current?.abort();
    analiseAtual.current = null;
  }, []);

  const removerImagem = () => {
    analiseAtual.current?.abort();
    analiseAtual.current = null;
    setImagemSelecionada(null);
    setResultado(null);
    setCarregando(false);
  };

  const redimensionarImagem = async (uri) => {
    const resultadoImagem = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG },
    );
    return resultadoImagem.uri;
  };

  const abrirCamera = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();

    if (status !== "granted") {
      Alert.alert(
        "Permissão necessária",
        "Precisamos de acesso à câmera para tirar a foto.",
      );
      return;
    }

    const resposta = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!resposta.canceled) {
      const uriRedimensionada = await redimensionarImagem(
        resposta.assets[0].uri,
      );
      setImagemSelecionada(uriRedimensionada);
    }
  };

  const abrirGaleria = async () => {
    const resposta = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!resposta.canceled) {
      const uriRedimensionada = await redimensionarImagem(
        resposta.assets[0].uri,
      );
      setImagemSelecionada(uriRedimensionada);
    }
  };

  const enviarParaAnalise = async () => {
    if (carregando) return;
    if (!imagemSelecionada) {
      Alert.alert("Atenção", "Selecione ou tire uma foto primeiro.");
      return;
    }

    if (!nomeRefeicao.trim()) {
      Alert.alert("Atenção", "Informe um nome para a refeição.");
      return;
    }

    const controle = new AbortController();
    analiseAtual.current = controle;
    setCarregando(true);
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

  if (resultado) {
    return (
      <SafeAreaView style={estilos.areaSegura}>
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={[estilos.resultadoInterno, { paddingBottom: espacoInferior }]}
          testID="rolagem-resultado-captura"
        >
          <Text style={estilos.titulo}>{resultado.nomeRefeicao}</Text>

          <View
            style={{
              backgroundColor: "#fff",
              borderRadius: 16,
              padding: 16,
              marginTop: 16,
            }}
          >
            <Text style={{ color: "#000", fontSize: 32, fontWeight: "bold" }}>
              {arredondar(resultado.total_calorias)} kcal
            </Text>
            <Text style={{ color: "#333", marginTop: 8 }}>
              Proteínas {arredondar(resultado.total_proteinas)}g ·
              Carboidratos {arredondar(resultado.total_carboidratos)}g ·
              Gorduras {arredondar(resultado.total_gorduras)}g
            </Text>
          </View>

          {(resultado.itensNewRefeicao || []).map((item, indice) => (
            <View
              key={`${item.nome}-${indice}`}
              style={{
                backgroundColor: "#fff",
                borderRadius: 12,
                padding: 12,
                marginTop: 10,
              }}
            >
              <Text style={{ color: "#000", fontWeight: "600" }}>
                {item.nome}
              </Text>
              <Text style={{ color: "#555" }}>
                {item.quantidade_estimada} · {arredondar(item.calorias)} kcal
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
            <Feather name="camera" size={32} color="#fff" />
          </View>
        )}

        <Text style={estilos.tituloConteudo}>
          {imagemSelecionada
            ? "Foto selecionada!"
            : "Tire uma foto do seu prato"}
        </Text>
        <Text style={estilos.subtituloConteudo}>
          Posicione o prato dentro do círculo guia para melhor análise
        </Text>

        <TextInput
          placeholder="Nome da refeição (ex: Almoço)"
          placeholderTextColor="#62bd8b"
          value={nomeRefeicao}
          onChangeText={setNomeRefeicao}
          style={{
            borderWidth: 1,
            borderColor: "#ccc",
            borderRadius: 8,
            padding: 12,
            width: "100%",
            marginVertical: 16,
            color: "#000",
            backgroundColor: "#fff",
          }}
          editable={!carregando}
        />

        {!imagemSelecionada ? (
          <>
            <TouchableOpacity
              style={estilos.botaoAbrirCamera}
              onPress={abrirCamera}
            >
              <Feather name="camera" size={16} color="#fff" />
              <Text style={estilos.textoBotaoAbrirCamera}>Abrir Câmera</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                estilos.botaoAbrirCamera,
                { marginTop: 12, backgroundColor: "#666" },
              ]}
              onPress={abrirGaleria}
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
