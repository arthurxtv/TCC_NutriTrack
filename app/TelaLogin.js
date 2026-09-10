import { AntDesign } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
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
import { entrarComEmailSenha } from "../services/autenticacao";
import { registrarParaNotificacoes } from "../services/notificacoes";
import estilos from "../styles/LoginStyles";

export default function NutriTrackLoginScreen() {
  const router = useRouter();
  const referenciaSenha = useRef(null);
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");

  const handleEntrar = async () => {
    setMensagemErro("");

    if (!email.trim() || !senha.trim()) {
      setMensagemErro("Preencha e-mail e senha.");
      return;
    }

    setCarregando(true);
    try {
      await entrarComEmailSenha(email.trim(), senha);
      await registrarParaNotificacoes();
      router.replace("/TelaInicial");
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
    }
  };

  const handleGoogle = () => {
    console.log("login com google");
  };

  return (
    <LinearGradient
      colors={["#2fa876", "#0f3d30"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={estilos.gradiente}
    >
      <SafeAreaView style={estilos.areaSegura}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={estilos.flex}
        >
          <ScrollView
            contentContainerStyle={estilos.conteudoScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={estilos.cartao}>
              <Image
                source={require("../assets/images/nutritrack-logo.png")}
                style={estilos.logoImagem}
                resizeMode="contain"
              />

              <Text style={estilos.subtitulo}>
                Acompanhe sua nutrição de forma inteligente
              </Text>

              <Text style={estilos.rotulo}>E-mail</Text>
              <TextInput
                style={estilos.campoTexto}
                placeholder="seu@email.com"
                placeholderTextColor="#9a9a9a"
                value={email}
                onChangeText={setEmail}
                autoCapitalize="none"
                keyboardType="email-address"
                editable={!carregando}
                returnKeyType="next"
                onSubmitEditing={() => referenciaSenha.current?.focus()}
                blurOnSubmit={false}
              />

              <Text style={estilos.rotulo}>Senha</Text>
              <TextInput
                ref={referenciaSenha}
                style={estilos.campoTexto}
                placeholder="••••••••"
                placeholderTextColor="#9a9a9a"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
                editable={!carregando}
                returnKeyType="done"
                onSubmitEditing={handleEntrar}
              />

              {mensagemErro ? (
                <Text style={estilos.textoErro}>{mensagemErro}</Text>
              ) : null}

              <TouchableOpacity
                style={[
                  estilos.botaoEntrar,
                  carregando && estilos.botaoDesabilitado,
                ]}
                onPress={handleEntrar}
                disabled={carregando}
              >
                {carregando ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={estilos.textoEntrar}>Entrar</Text>
                )}
              </TouchableOpacity>

              <View style={estilos.linhaDivisora}>
                <View style={estilos.tracoDivisor} />
                <Text style={estilos.textoDivisor}>OU CONTINUE COM</Text>
                <View style={estilos.tracoDivisor} />
              </View>

              <TouchableOpacity
                style={estilos.botaoGoogle}
                onPress={handleGoogle}
              >
                <AntDesign
                  name="google"
                  size={18}
                  color="#000"
                  style={{ marginRight: 8 }}
                />
                <Text style={estilos.textoGoogle}>Entrar com Google</Text>
              </TouchableOpacity>

              <View style={estilos.linhaRodape}>
                <Text style={estilos.textoRodape}>Não tem uma conta? </Text>
                <TouchableOpacity onPress={() => router.push("/TelaCadastro")}>
                  <Text style={estilos.linkRodape}>Criar conta</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
