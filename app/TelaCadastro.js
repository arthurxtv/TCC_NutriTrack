import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useRouter } from 'expo-router';
import React, { useState } from 'react';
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
import { cadastrarUsuario, entrarComEmailSenha } from '../services/autenticacao';
import { completarPerfil } from '../services/perfil';
import criarEstilos from '../styles/TelaCadastroStyles';
import { useEstilos } from '../contexts/AppTheme';
import { dataBRValida, mascararData } from '../utils/formatacao';

const NIVEIS_ATIVIDADE = [
  { chave: 'sedentario', titulo: 'Sedentário', subtitulo: 'Pouco ou nenhum exercício' },
  { chave: 'levemente_ativo', titulo: 'Levemente Ativo', subtitulo: 'Exercício 1-3 dias/semana' },
  { chave: 'moderadamente_ativo', titulo: 'Moderadamente Ativo', subtitulo: 'Exercício 3-5 dias/semana' },
  { chave: 'muito_ativo', titulo: 'Muito Ativo', subtitulo: 'Exercício 6-7 dias/semana' },
  { chave: 'extremamente_ativo', titulo: 'Extremamente Ativo', subtitulo: 'Exercício intenso diário' },
];

const OBJETIVOS = [
  { chave: 'perder_peso', titulo: 'Perder Peso', subtitulo: 'Criar déficit calórico', icone: 'arrow-down' },
  { chave: 'manter_peso', titulo: 'Manter Peso', subtitulo: 'Manutenção calórica', icone: 'minus' },
  { chave: 'ganhar_massa', titulo: 'Ganhar Massa', subtitulo: 'Criar superávit calórico', icone: 'arrow-up' },
];

const MACROS_POR_OBJETIVO = {
  perder_peso: { proteinas: 35, carboidratos: 35, gorduras: 30 },
  manter_peso: { proteinas: 30, carboidratos: 40, gorduras: 30 },
  ganhar_massa: { proteinas: 30, carboidratos: 45, gorduras: 25 },
};

function converterDataParaISO(dataTexto) {
  const [dia, mes, ano] = dataTexto.split('/');
  return `${ano}-${mes}-${dia}`;
}

function converterPercentualParaGramas(percentual, calorias, caloriasPorGrama) {
  return Math.round((calorias * (percentual / 100)) / caloriasPorGrama);
}

export default function TelaCadastro() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const router = useRouter();
  const [passo, setPasso] = useState(1);
  const [carregando, setCarregando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');

  const [nomeCompleto, setNomeCompleto] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');

  const [sexo, setSexo] = useState(null);
  const [dataNascimento, setDataNascimento] = useState('');
  const [altura, setAltura] = useState('');
  const [peso, setPeso] = useState('');
  const [nivelAtividade, setNivelAtividade] = useState(null);

  const [objetivoPrincipal, setObjetivoPrincipal] = useState(null);
  const [metaCalorias, setMetaCalorias] = useState(2000);

  const percentualProgresso = (passo / 3) * 100;

  const validarPasso1 = () => {
    if (!nomeCompleto.trim() || !email.trim() || !senha || !confirmarSenha) {
      setMensagemErro('Preencha todos os campos.');
      return false;
    }
    if (senha.length < 6) {
      setMensagemErro('A senha precisa ter pelo menos 6 caracteres.');
      return false;
    }
    if (senha !== confirmarSenha) {
      setMensagemErro('As senhas não coincidem.');
      return false;
    }
    return true;
  };

  const validarPasso2 = () => {
    if (!sexo || !dataNascimento.trim() || !altura.trim() || !peso.trim() || !nivelAtividade) {
      setMensagemErro('Preencha todos os campos.');
      return false;
    }
    if (!dataBRValida(dataNascimento)) {
      setMensagemErro('Informe uma data de nascimento válida (DD/MM/AAAA).');
      return false;
    }
    return true;
  };

  const avancar = () => {
    setMensagemErro('');
    if (passo === 1 && !validarPasso1()) return;
    if (passo === 2 && !validarPasso2()) return;
    setPasso(passo + 1);
  };

  const voltar = () => {
    setMensagemErro('');
    if (passo === 1) {
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/TelaLogin');
      }
      return;
    }
    setPasso(passo - 1);
  };

  const finalizar = async () => {
    setMensagemErro('');
    if (!objetivoPrincipal) {
      setMensagemErro('Selecione um objetivo principal.');
      return;
    }

    setCarregando(true);
    try {
      await cadastrarUsuario(nomeCompleto.trim(), email.trim(), senha);
      await entrarComEmailSenha(email.trim(), senha);

      const distribuicao = MACROS_POR_OBJETIVO[objetivoPrincipal];

      await completarPerfil({
        sexo,
        data_de_nascimento: converterDataParaISO(dataNascimento),
        altura: Number(altura),
        peso: Number(peso),
        nivel_de_atividade: nivelAtividade,
        objetivo_principal: objetivoPrincipal,
        meta_calorica: metaCalorias,
        meta_proteina: converterPercentualParaGramas(distribuicao.proteinas, metaCalorias, 4),
        meta_carboidrato: converterPercentualParaGramas(distribuicao.carboidratos, metaCalorias, 4),
        meta_gordura: converterPercentualParaGramas(distribuicao.gorduras, metaCalorias, 9),
      });

      router.replace('/TelaInicial');
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setCarregando(false);
    }
  };

  const macrosAtuais = objetivoPrincipal ? MACROS_POR_OBJETIVO[objetivoPrincipal] : null;

  return (
    <SafeAreaView style={estilos.areaSegura}>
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
            <View style={estilos.linhaTitulo}>
              <TouchableOpacity onPress={voltar} style={estilos.botaoVoltarIcone}>
                <Feather name="chevron-left" size={22} color={cores.textoPrincipal} />
              </TouchableOpacity>
              <View>
                <Text style={estilos.titulo}>Criar Conta</Text>
                <Text style={estilos.subtituloPasso}>Passo {passo} de 3</Text>
              </View>
            </View>

            <View style={estilos.trilhaProgresso}>
              <View style={[estilos.progressoPreenchido, { width: `${percentualProgresso}%` }]} />
            </View>

            {mensagemErro ? <Text style={estilos.textoErro}>{mensagemErro}</Text> : null}

            {passo === 1 && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.tituloSecao}>Informações Básicas</Text>
                <Text style={estilos.subtituloSecao}>Vamos começar com seus dados</Text>

                <Text style={estilos.rotulo}>Nome Completo</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="João Silva"
                  placeholderTextColor="#9a9a9a"
                  value={nomeCompleto}
                  onChangeText={setNomeCompleto}
                />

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

                <Text style={estilos.rotulo}>Confirmar Senha</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="••••••••"
                  placeholderTextColor="#9a9a9a"
                  value={confirmarSenha}
                  onChangeText={setConfirmarSenha}
                  secureTextEntry
                />
              </View>
            )}

            {passo === 2 && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.tituloSecao}>Dados Corporais</Text>
                <Text style={estilos.subtituloSecao}>Ajude-nos a personalizar sua experiência</Text>

                <Text style={estilos.rotulo}>Sexo</Text>
                <View style={estilos.linhaOpcoesDuplas}>
                  <TouchableOpacity
                    style={[estilos.cartaoOpcaoMetade, sexo === 'masculino' && estilos.cartaoOpcaoSelecionada]}
                    onPress={() => setSexo('masculino')}
                  >
                    <MaterialCommunityIcons
                      name="gender-male"
                      size={22}
                      color={sexo === 'masculino' ? cores.primaria : cores.textoSecundario}
                    />
                    <Text
                      style={[
                        estilos.textoOpcaoMetade,
                        sexo === 'masculino' && estilos.textoOpcaoSelecionada,
                      ]}
                    >
                      Masculino
                    </Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={[estilos.cartaoOpcaoMetade, sexo === 'feminino' && estilos.cartaoOpcaoSelecionada]}
                    onPress={() => setSexo('feminino')}
                  >
                    <MaterialCommunityIcons
                      name="gender-female"
                      size={22}
                      color={sexo === 'feminino' ? cores.primaria : cores.textoSecundario}
                    />
                    <Text
                      style={[
                        estilos.textoOpcaoMetade,
                        sexo === 'feminino' && estilos.textoOpcaoSelecionada,
                      ]}
                    >
                      Feminino
                    </Text>
                  </TouchableOpacity>
                </View>

                <Text style={estilos.rotulo}>Data de Nascimento</Text>
                <TextInput
                  style={estilos.campoTexto}
                  placeholder="dd/mm/aaaa"
                  placeholderTextColor="#9a9a9a"
                  value={dataNascimento}
                  onChangeText={(texto) => setDataNascimento(mascararData(texto))}
                  keyboardType="numeric"
                  maxLength={10}
                />

                <View style={estilos.linhaOpcoesDuplas}>
                  <View style={estilos.metadeCampo}>
                    <Text style={estilos.rotulo}>Altura (cm)</Text>
                    <TextInput
                      style={estilos.campoTexto}
                      placeholder="178"
                      placeholderTextColor="#9a9a9a"
                      value={altura}
                      onChangeText={setAltura}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={estilos.metadeCampo}>
                    <Text style={estilos.rotulo}>Peso (kg)</Text>
                    <TextInput
                      style={estilos.campoTexto}
                      placeholder="75"
                      placeholderTextColor="#9a9a9a"
                      value={peso}
                      onChangeText={setPeso}
                      keyboardType="numeric"
                    />
                  </View>
                </View>

                <Text style={estilos.rotulo}>Nível de Atividade</Text>
                {NIVEIS_ATIVIDADE.map((nivel) => (
                  <TouchableOpacity
                    key={nivel.chave}
                    style={[
                      estilos.cartaoOpcaoLista,
                      nivelAtividade === nivel.chave && estilos.cartaoOpcaoSelecionada,
                    ]}
                    onPress={() => setNivelAtividade(nivel.chave)}
                  >
                    <Text
                      style={[
                        estilos.tituloOpcaoLista,
                        nivelAtividade === nivel.chave && estilos.textoOpcaoSelecionada,
                      ]}
                    >
                      {nivel.titulo}
                    </Text>
                    <Text style={estilos.subtituloOpcaoLista}>{nivel.subtitulo}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            {passo === 3 && (
              <View style={estilos.corpoPasso}>
                <Text style={estilos.tituloSecao}>Suas Metas</Text>
                <Text style={estilos.subtituloSecao}>Defina seus objetivos nutricionais</Text>

                <Text style={estilos.rotulo}>Objetivo Principal</Text>
                {OBJETIVOS.map((objetivo) => (
                  <TouchableOpacity
                    key={objetivo.chave}
                    style={[
                      estilos.cartaoOpcaoLista,
                      estilos.cartaoOpcaoComIcone,
                      objetivoPrincipal === objetivo.chave && estilos.cartaoOpcaoSelecionada,
                    ]}
                    onPress={() => setObjetivoPrincipal(objetivo.chave)}
                  >
                    <View style={estilos.circuloIconeObjetivo}>
                      <Feather
                        name={objetivo.icone}
                        size={16}
                        color={objetivoPrincipal === objetivo.chave ? cores.primaria : cores.textoSecundario}
                      />
                    </View>
                    <View style={estilos.flex1}>
                      <Text
                        style={[
                          estilos.tituloOpcaoLista,
                          objetivoPrincipal === objetivo.chave && estilos.textoOpcaoSelecionada,
                        ]}
                      >
                        {objetivo.titulo}
                      </Text>
                      <Text style={estilos.subtituloOpcaoLista}>{objetivo.subtitulo}</Text>
                    </View>
                  </TouchableOpacity>
                ))}

                <Text style={estilos.rotulo}>Meta de Calorias Diárias</Text>
                <View style={estilos.cartaoCalorias}>
                  <Text style={estilos.numeroCalorias}>
                    {metaCalorias.toLocaleString('pt-BR')}
                  </Text>
                  <Text style={estilos.legendaCalorias}>kcal/dia</Text>

                  <Slider
                    style={estilos.slider}
                    minimumValue={1200}
                    maximumValue={3500}
                    step={50}
                    value={metaCalorias}
                    onValueChange={setMetaCalorias}
                    minimumTrackTintColor={cores.primaria}
                    maximumTrackTintColor={cores.trilhaBarra}
                    thumbTintColor={cores.primaria}
                  />

                  <View style={estilos.linhaLimitesSlider}>
                    <Text style={estilos.textoLimiteSlider}>1.200</Text>
                    <Text style={estilos.textoLimiteSlider}>3.500</Text>
                  </View>
                </View>

                {macrosAtuais && (
                  <>
                    <Text style={estilos.rotulo}>Distribuição de Macros</Text>
                    <View style={estilos.cartaoMacrosResumo}>
                      <View style={estilos.linhaMacroResumo}>
                        <Text style={estilos.nomeMacroResumo}>Proteínas</Text>
                        <Text style={estilos.percentualMacroResumo}>{macrosAtuais.proteinas}%</Text>
                      </View>
                      <View style={estilos.trilhaBarraMacro}>
                        <View
                          style={[
                            estilos.barraMacroPreenchida,
                            { width: `${macrosAtuais.proteinas}%`, backgroundColor: cores.destaqueAmbar },
                          ]}
                        />
                      </View>

                      <View style={estilos.linhaMacroResumo}>
                        <Text style={estilos.nomeMacroResumo}>Carboidratos</Text>
                        <Text style={estilos.percentualMacroResumo}>{macrosAtuais.carboidratos}%</Text>
                      </View>
                      <View style={estilos.trilhaBarraMacro}>
                        <View
                          style={[
                            estilos.barraMacroPreenchida,
                            { width: `${macrosAtuais.carboidratos}%`, backgroundColor: cores.primaria },
                          ]}
                        />
                      </View>

                      <View style={estilos.linhaMacroResumo}>
                        <Text style={estilos.nomeMacroResumo}>Gorduras</Text>
                        <Text style={estilos.percentualMacroResumo}>{macrosAtuais.gorduras}%</Text>
                      </View>
                      <View style={estilos.trilhaBarraMacro}>
                        <View
                          style={[
                            estilos.barraMacroPreenchida,
                            { width: `${macrosAtuais.gorduras}%`, backgroundColor: cores.textoSecundario },
                          ]}
                        />
                      </View>
                    </View>
                  </>
                )}
              </View>
            )}

            <View style={estilos.rodape}>
              {passo === 1 ? (
                <TouchableOpacity style={estilos.botaoPrimario} onPress={avancar}>
                  <Text style={estilos.textoBotaoPrimario}>Próximo</Text>
                </TouchableOpacity>
              ) : (
                <View style={estilos.linhaBotoesRodape}>
                  <TouchableOpacity style={estilos.botaoSecundario} onPress={voltar}>
                    <Text style={estilos.textoBotaoSecundario}>Voltar</Text>
                  </TouchableOpacity>

                  {passo === 2 ? (
                    <TouchableOpacity style={estilos.botaoPrimarioMetade} onPress={avancar}>
                      <Text style={estilos.textoBotaoPrimario}>Próximo</Text>
                    </TouchableOpacity>
                  ) : (
                    <TouchableOpacity
                      style={estilos.botaoPrimarioMetade}
                      onPress={finalizar}
                      disabled={carregando}
                    >
                      <Text style={estilos.textoBotaoPrimario}>
                        {carregando ? 'Criando...' : 'Finalizar'}
                      </Text>
                    </TouchableOpacity>
                  )}
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}