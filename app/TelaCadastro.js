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
import { cadastrarUsuario } from "../services/autenticacao";
import estilos from "../styles/LoginStyles";

export default function NutriTrackCadastroScreen() {
  const router = useRouter();
  const referenciaEmail = useRef(null);
  const referenciaSenha = useRef(null);
  const referenciaConfirmarSenha = useRef(null);

  const [nomeCompleto, setNomeCompleto] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmarSenha, setConfirmarSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState("");

  const handleCadastrar = async () => {
    setMensagemErro("");

    if (
      !nomeCompleto.trim() ||
      !email.trim() ||
      !senha.trim() ||
      !confirmarSenha.trim()
    ) {
      setMensagemErro("Preencha todos os campos.");
      return;
    }

    if (senha !== confirmarSenha) {
      setMensagemErro("As senhas não coincidem.");
      return;
    }

    setCarregando(true);
    try {
      await cadastrarUsuario(nomeCompleto.trim(), email.trim(), senha);
      router.replace("/TelaLogin");
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
    }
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
                Crie sua conta e comece a acompanhar sua nutrição
              </Text>

              <Text style={estilos.rotulo}>Nome completo</Text>
              <TextInput
                style={estilos.campoTexto}
                placeholder="Seu nome completo"
                placeholderTextColor="#9a9a9a"
                value={nomeCompleto}
                onChangeText={setNomeCompleto}
                editable={!carregando}
                returnKeyType="next"
                onSubmitEditing={() => referenciaEmail.current?.focus()}
                blurOnSubmit={false}
              />

              <Text style={estilos.rotulo}>E-mail</Text>
              <TextInput
                ref={referenciaEmail}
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
                returnKeyType="next"
                onSubmitEditing={() =>
                  referenciaConfirmarSenha.current?.focus()
                }
                blurOnSubmit={false}
              />

              <Text style={estilos.rotulo}>Confirmar senha</Text>
              <TextInput
                ref={referenciaConfirmarSenha}
                style={estilos.campoTexto}
                placeholder="••••••••"
                placeholderTextColor="#9a9a9a"
                value={confirmarSenha}
                onChangeText={setConfirmarSenha}
                secureTextEntry
                editable={!carregando}
                returnKeyType="done"
                onSubmitEditing={handleCadastrar}
              />

              {mensagemErro ? (
                <Text style={estilos.textoErro}>{mensagemErro}</Text>
              ) : null}

              <TouchableOpacity
                style={[
                  estilos.botaoEntrar,
                  carregando && estilos.botaoDesabilitado,
                ]}
                onPress={handleCadastrar}
                disabled={carregando}
              >
                {carregando ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={estilos.textoEntrar}>Criar conta</Text>
                )}
              </TouchableOpacity>

              <View style={estilos.linhaRodape}>
                <Text style={estilos.textoRodape}>Já tem uma conta? </Text>
                <TouchableOpacity onPress={() => router.push("/TelaLogin")}>
                  <Text style={estilos.linkRodape}>Entrar</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </LinearGradient>
  );
}
