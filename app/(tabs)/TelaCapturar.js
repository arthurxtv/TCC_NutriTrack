import { Feather } from "@expo/vector-icons";
import * as ImageManipulator from "expo-image-manipulator";
import * as ImagePicker from "expo-image-picker";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Image,
  SafeAreaView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { analisarRefeicao } from "../../services/refeicoes";
import estilos from "../../styles/TelaCapturarStyles";

export default function CapturarRefeicaoScreen() {
  const router = useRouter();
  const [imagemSelecionada, setImagemSelecionada] = useState(null);
  const [nomeRefeicao, setNomeRefeicao] = useState("");
  const [carregando, setCarregando] = useState(false);

  const redimensionarImagem = async (uri) => {
    const resultado = await ImageManipulator.manipulateAsync(
      uri,
      [{ resize: { width: 800 } }],
      { compress: 0.6, format: ImageManipulator.SaveFormat.JPEG },
    );
    return resultado.uri;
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

    const resultado = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!resultado.canceled) {
      const uriRedimensionada = await redimensionarImagem(
        resultado.assets[0].uri,
      );
      setImagemSelecionada(uriRedimensionada);
    }
  };

  const abrirGaleria = async () => {
    const resultado = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 0.5,
    });

    if (!resultado.canceled) {
      const uriRedimensionada = await redimensionarImagem(
        resultado.assets[0].uri,
      );
      setImagemSelecionada(uriRedimensionada);
    }
  };

  const enviarParaAnalise = async () => {
    if (!imagemSelecionada) {
      Alert.alert("Atenção", "Selecione ou tire uma foto primeiro.");
      return;
    }

    if (!nomeRefeicao.trim()) {
      Alert.alert("Atenção", "Informe um nome para a refeição.");
      return;
    }

    setCarregando(true);
    try {
      await analisarRefeicao(imagemSelecionada, nomeRefeicao.trim());
      Alert.alert("Sucesso", "Refeição analisada e registrada!");
      setImagemSelecionada(null);
      setNomeRefeicao("");
      router.replace("/TelaInicial");
    } catch (erro) {
      Alert.alert("Erro", erro.message);
    } finally {
      setCarregando(false);
    }
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <View style={estilos.cabecalho}>
        <Text style={estilos.titulo}>Registrar Refeição</Text>
      </View>

      <View style={estilos.conteudo}>
        {imagemSelecionada ? (
          <Image
            source={{ uri: imagemSelecionada }}
            style={{
              width: 200,
              height: 200,
              borderRadius: 16,
              marginBottom: 20,
            }}
          />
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
      </View>
    </SafeAreaView>
  );
}