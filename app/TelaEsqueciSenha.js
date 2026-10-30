import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { redefinirSenha, solicitarRedefinicaoSenha } from '../services/senha';
import { useEstilos } from '../contexts/AppTheme';
import criarEstilos from '../styles/TelaEsqueciSenhaStyles';

export default function TelaEsqueciSenha() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const router = useRouter();
  const { token: tokenDoLink } = useLocalSearchParams();
  const [passo, setPasso] = useState(1);
  const [concluido, setConcluido] = useState(false);
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const [mensagemInfo, setMensagemInfo] = useState('');

  const [email, setEmail] = useState('');
  const [codigo, setCodigo] = useState('');
  const [novaSenha, setNovaSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  useEffect(() => {
    if (tokenDoLink) {
      setCodigo(String(tokenDoLink));
      setPasso(2);
    }
  }, [tokenDoLink]);

  const percentualProgresso = concluido ? 100 : (passo / 2) * 100;

  const voltarAoLogin = () => {
    router.replace('/TelaLogin');
  };

  const voltar = () => {
    setMensagemErro('');
    setMensagemInfo('');
    if (passo === 2 && !concluido) {
      setPasso(1);
      return;
    }
    if (router.canGoBack()) {
      router.back();
    } else {
      voltarAoLogin();
    }
  };

  const enviarCodigo = async () => {
    setMensagemErro('');
    setMensagemInfo('');

    const emailLimpo = email.trim();
    if (!emailLimpo || !emailLimpo.includes('@')) {
      setMensagemErro('Informe um e-mail válido.');
      return;
    }

    setCarregando(true);
    try {
      await solicitarRedefinicaoSenha(emailLimpo);
      setMensagemInfo(`Enviamos um código para ${emailLimpo}.`);
      setPasso(2);
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
    }
  };

  const reenviarCodigo = async () => {
    setMensagemErro('');
    setMensagemInfo('');
    setCarregando(true);
    try {
      await solicitarRedefinicaoSenha(email.trim());
      setMensagemInfo('Enviamos um novo código para o seu e-mail.');
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
    }
  };

  const salvarNovaSenha = async () => {
    setMensagemErro('');
    setMensagemInfo('');

    if (!codigo.trim() || !novaSenha || !confirmarSenha) {
      setMensagemErro('Preencha todos os campos.');
      return;
    }
    if (novaSenha.length < 6) {
      setMensagemErro('A senha precisa ter pelo menos 6 caracteres.');
      return;
    }
    if (novaSenha !== confirmarSenha) {
      setMensagemErro('As senhas não coincidem.');
      return;
    }

    setCarregando(true);
    try {
      await redefinirSenha(codigo.trim(), novaSenha);
      setConcluido(true);
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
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
        <TouchableOpacity onPress={voltar} style={estilos.botaoVoltarCabecalho}>
          <Feather name="arrow-left" size={22} color="#fff" />
        </TouchableOpacity>
        <Text style={estilos.tituloCabecalho}>Esqueci a Senha</Text>
        <View style={estilos.espacoDireitaCabecalho} />
      </LinearGradient>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={estilos.flex}
      >
        <ScrollView
          contentContainerStyle={estilos.paginaScroll}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          <View style={estilos.cartaoPagina}>
            <Text style={estilos.subtituloPasso}>
              {concluido ? 'Concluído' : `Passo ${passo} de 2`}
            </Text>

            <View style={estilos.trilhaProgresso}>
              <View style={[estilos.progressoPreenchido, { width: `${percentualProgresso}%` }]} />
            </View>

            {mensagemErro ? <Text style={estilos.textoErro}>{mensagemErro}</Text> : null}

            {!concluido && mensagemInfo ? (
              <Text style={estilos.textoInformativo}>{mensagemInfo}</Text>
            ) : null}

            {!concluido && passo === 1 && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.tituloSecao}>Recuperar Acesso</Text>
                <Text style={estilos.subtituloSecao}>
                  Informe o e-mail da sua conta e enviaremos um código de redefinição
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
                  returnKeyType="done"
                  onSubmitEditing={enviarCodigo}
                />
              </View>
            )}

            {!concluido && passo === 2 && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.tituloSecao}>Nova Senha</Text>
                <Text style={estilos.subtituloSecao}>
                  Cole o código recebido por e-mail e escolha uma nova senha
                </Text>

                <Text style={estilos.rotulo}>Código de redefinição</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="Cole o código do e-mail"
                  placeholderTextColor="#9a9a9a"
                  value={codigo}
                  onChangeText={setCodigo}
                  autoCapitalize="none"
                  autoCorrect={false}
                />

                <Text style={estilos.rotulo}>Nova Senha</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="••••••••"
                  placeholderTextColor="#9a9a9a"
                  value={novaSenha}
                  onChangeText={setNovaSenha}
                  secureTextEntry
                />

                <Text style={estilos.rotulo}>Confirmar Nova Senha</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="••••••••"
                  placeholderTextColor="#9a9a9a"
                  value={confirmarSenha}
                  onChangeText={setConfirmarSenha}
                  secureTextEntry
                  returnKeyType="done"
                  onSubmitEditing={salvarNovaSenha}
                />

                {email.trim() ? (
                  <TouchableOpacity
                    style={estilos.linkReenviar}
                    onPress={reenviarCodigo}
                    disabled={carregando}
                  >
                    <Text style={estilos.textoLinkReenviar}>Reenviar código</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            )}

            {concluido && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.textoSucesso}>Senha redefinida com sucesso!</Text>
              </View>
            )}

            <View style={estilos.rodape}>
              {concluido ? (
                <TouchableOpacity style={estilos.botaoPrimario} onPress={voltarAoLogin}>
                  <Text style={estilos.textoBotaoPrimario}>Ir para o login</Text>
                </TouchableOpacity>
              ) : passo === 1 ? (
                <TouchableOpacity
                  style={[estilos.botaoPrimario, carregando && estilos.botaoDesabilitado]}
                  onPress={enviarCodigo}
                  disabled={carregando}
                >
                  <Text style={estilos.textoBotaoPrimario}>
                    {carregando ? 'Enviando...' : 'Enviar código'}
                  </Text>
                </TouchableOpacity>
              ) : (
                <View style={estilos.linhaBotoesRodape}>
                  <TouchableOpacity style={estilos.botaoSecundario} onPress={voltar}>
                    <Text style={estilos.textoBotaoSecundario}>Voltar</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.botaoPrimarioMetade, carregando && estilos.botaoDesabilitado]}
                    onPress={salvarNovaSenha}
                    disabled={carregando}
                  >
                    <Text style={estilos.textoBotaoPrimario}>
                      {carregando ? 'Salvando...' : 'Redefinir'}
                    </Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}