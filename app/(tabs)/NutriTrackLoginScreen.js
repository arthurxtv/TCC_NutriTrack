import React, { useState } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { AntDesign } from '@expo/vector-icons';
import estilos from './LoginStyles';

export default function NutriTrackLoginScreen({ navigation }) {
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');

  const handleEntrar = () => {
    console.log('login', email, senha);
  };

  const handleGoogle = () => {
    console.log('login com google');
  };

  return (
    <LinearGradient
      colors={['#2fa876', '#0f3d30']}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={estilos.gradiente}
    >
      <SafeAreaView style={estilos.areaSegura}>
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={estilos.flex}
        >
          <ScrollView
            contentContainerStyle={estilos.conteudoScroll}
            keyboardShouldPersistTaps="handled"
          >
            <View style={estilos.cartao}>
              <Image
                source={require('../../assets/images/nutritrack-logo.png')}
                style={estilos.logoImagem}
                resizeMode="contain"
              />

              <Text style={estilos.titulo}>NutriTrack</Text>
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
              />

              <Text style={estilos.rotulo}>Senha</Text>
              <TextInput
                style={estilos.campoTexto}
                placeholder="••••••••"
                placeholderTextColor="#9a9a9a"
                value={senha}
                onChangeText={setSenha}
                secureTextEntry
              />

              <TouchableOpacity style={estilos.botaoEntrar} onPress={handleEntrar}>
                <Text style={estilos.textoEntrar}>Entrar</Text>
              </TouchableOpacity>

              <View style={estilos.linhaDivisora}>
                <View style={estilos.tracoDivisor} />
                <Text style={estilos.textoDivisor}>OU CONTINUE COM</Text>
                <View style={estilos.tracoDivisor} />
              </View>

              <TouchableOpacity style={estilos.botaoGoogle} onPress={handleGoogle}>
                <AntDesign name="google" size={18} color="#000" style={{ marginRight: 8 }} />
                <Text style={estilos.textoGoogle}>Entrar com Google</Text>
              </TouchableOpacity>

              <View style={estilos.linhaRodape}>
                <Text style={estilos.textoRodape}>Não tem uma conta? </Text>
                <TouchableOpacity onPress={() => navigation?.navigate('Cadastro')}>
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