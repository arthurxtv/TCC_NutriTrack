import { Feather } from '@expo/vector-icons';
import Slider from '@react-native-community/slider';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import CabecalhoTela from '../components/CabecalhoTela';
import MetaAgua from '../components/MetaAgua';
import {
  buscarPerfil,
  completarPerfil,
  dadosCorporaisCompletos,
  montarPayloadPerfil,
} from '../services/perfil';
import criarEstilos from '../styles/FormularioStyles';
import { useEstilos } from '../contexts/AppTheme';
import { lerNumero, textoNumero } from '../utils/formatacao';
import { calcularMacrosEmGramas, OBJETIVOS } from '../utils/opcoesPerfil';
import { calcularHidratacao, formatarLitros, litrosParaMl } from '../utils/hidratacao';

const CALORIAS_MINIMAS = 1200;
const CALORIAS_MAXIMAS = 4500;

export default function MinhasMetas() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [objetivo, setObjetivo] = useState('manter_peso');
  const [calorias, setCalorias] = useState(2000);
  const [proteina, setProteina] = useState('');
  const [carboidrato, setCarboidrato] = useState('');
  const [gordura, setGordura] = useState('');
  const [metaAgua, setMetaAgua] = useState('');
  const hidratacao = calcularHidratacao(perfil?.peso, perfil?.data_de_nascimento);
  const scrollRef = useRef(null);
  const metaAguaRef = useRef(null);
  const metaAguaFocada = useRef(false);
  const frameScroll = useRef(null);

  const cancelarScrollAgendado = useCallback(() => {
    if (frameScroll.current !== null) {
      cancelAnimationFrame(frameScroll.current);
      frameScroll.current = null;
    }
  }, []);

  const revelarMetaAgua = useCallback(() => {
    cancelarScrollAgendado();
    if (!metaAguaFocada.current) return;
    // Measure after the keyboard has resized the available scroll area.
    frameScroll.current = requestAnimationFrame(() => {
      frameScroll.current = requestAnimationFrame(() => {
        frameScroll.current = null;
        const campo = metaAguaRef.current;
        if (!campo || !metaAguaFocada.current) return;
        if (Platform.OS === 'web') {
          campo.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
        } else {
          scrollRef.current?.scrollResponderScrollNativeHandleToKeyboard(campo, 24, true);
        }
      });
    });
  }, [cancelarScrollAgendado]);

  useEffect(() => {
    const mostrar = Keyboard.addListener('keyboardDidShow', revelarMetaAgua);
    const ocultar = Keyboard.addListener('keyboardDidHide', cancelarScrollAgendado);
    return () => {
      mostrar.remove();
      ocultar.remove();
      cancelarScrollAgendado();
    };
  }, [cancelarScrollAgendado, revelarMetaAgua]);

  const aplicarSugestao = (objetivoEscolhido, caloriasEscolhidas) => {
    const macros = calcularMacrosEmGramas(objetivoEscolhido, caloriasEscolhidas);
    setProteina(String(macros.proteina));
    setCarboidrato(String(macros.carboidrato));
    setGordura(String(macros.gordura));
  };

  useEffect(() => {
    const carregar = async () => {
      try {
        const dados = await buscarPerfil();
        setPerfil(dados);
        const sugestaoAgua = calcularHidratacao(dados.peso, dados.data_de_nascimento);
        if (sugestaoAgua) {
          const salva = Number(dados.meta_agua_ml);
          setMetaAgua(formatarLitros(Math.max(sugestaoAgua.minimoMl, Number.isFinite(salva) ? salva : 0)));
        }

        const objetivoSalvo = dados.objetivo_principal || 'manter_peso';
        const caloriasSalvas = Number(dados.meta_calorica) || 2000;
        setObjetivo(objetivoSalvo);
        setCalorias(caloriasSalvas);

        if (dados.meta_proteina && dados.meta_carboidrato && dados.meta_gordura) {
          setProteina(textoNumero(Math.round(Number(dados.meta_proteina))));
          setCarboidrato(textoNumero(Math.round(Number(dados.meta_carboidrato))));
          setGordura(textoNumero(Math.round(Number(dados.meta_gordura))));
        } else {
          aplicarSugestao(objetivoSalvo, caloriasSalvas);
        }
      } catch (erro) {
        setMensagemErro(erro.message);
      } finally {
        setCarregando(false);
      }
    };
    carregar();
  }, []);

  const escolherObjetivo = (valor) => {
    setObjetivo(valor);
    aplicarSugestao(valor, calorias);
  };

  const alterarCalorias = (valor) => {
    const arredondado = Math.round(valor);
    setCalorias(arredondado);
    aplicarSugestao(objetivo, arredondado);
  };

  const caloriasDosMacros =
    Math.round(lerNumero(proteina) || 0) * 4 +
    Math.round(lerNumero(carboidrato) || 0) * 4 +
    Math.round(lerNumero(gordura) || 0) * 9;

  const diferencaMacros = Math.abs(caloriasDosMacros - calorias);
  const macrosDivergentes = diferencaMacros > calorias * 0.1;

  const salvar = async () => {
    if (salvando) return;
    setMensagemErro('');
    setMensagemSucesso('');

    if (!dadosCorporaisCompletos(perfil)) {
      setMensagemErro('Complete seus dados em "Editar Perfil" antes de definir suas metas.');
      return;
    }

    const metaAguaMl = litrosParaMl(metaAgua);
    if (!hidratacao || metaAguaMl === null || metaAguaMl < hidratacao.minimoMl || metaAguaMl > 20000) {
      setMensagemErro(hidratacao
        ? `Informe uma meta de água entre ${formatarLitros(hidratacao.minimoMl)} e 20 L por dia.`
        : 'Confira seu peso e sua data de nascimento em Editar Perfil para calcular a meta de água.');
      return;
    }

    const proteinaNumero = lerNumero(proteina);
    const carboidratoNumero = lerNumero(carboidrato);
    const gorduraNumero = lerNumero(gordura);

    if (!proteinaNumero || !carboidratoNumero || !gorduraNumero) {
      setMensagemErro('Informe a meta de proteínas, carboidratos e gorduras.');
      return;
    }

    setSalvando(true);
    try {
      const payload = montarPayloadPerfil(perfil, {
        objetivo_principal: objetivo,
        meta_calorica: calorias,
        meta_proteina: proteinaNumero,
        meta_carboidrato: carboidratoNumero,
        meta_gordura: gorduraNumero,
        meta_agua_ml: metaAguaMl,
      });
      await completarPerfil(payload);
      setPerfil({ ...perfil, ...payload });
      setMensagemSucesso('Metas atualizadas com sucesso!');
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <CabecalhoTela titulo="Minhas Metas" />

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      {carregando ? (
        <View style={estilos.containerCarregando}>
          <ActivityIndicator size="large" color={cores.primaria} />
        </View>
      ) : (
        <ScrollView
          ref={scrollRef}
          style={{ flex: 1 }}
          contentContainerStyle={estilos.conteudo}
          onLayout={revelarMetaAgua}
          keyboardShouldPersistTaps="handled"
          keyboardDismissMode={Platform.OS === 'ios' ? 'interactive' : 'on-drag'}
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.pagina}>
            <View style={estilos.cartao}>
              <Text style={estilos.tituloCartao}>Objetivo principal</Text>
              <View style={[estilos.linhaOpcoes, { marginTop: 12 }]}>
                {OBJETIVOS.map((opcao) => {
                  const ativo = objetivo === opcao.valor;
                  return (
                    <TouchableOpacity
                      key={opcao.valor}
                      style={[estilos.chip, ativo && estilos.chipAtivo]}
                      onPress={() => escolherObjetivo(opcao.valor)}
                    >
                      <Feather
                        name={opcao.icone}
                        size={16}
                        color={ativo ? cores.primaria : cores.textoSecundario}
                      />
                      <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
                        {opcao.rotulo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </View>

            <View style={estilos.cartao}>
              <Text style={estilos.tituloCartao}>Meta diária de calorias</Text>
              <Text style={estilos.valorGrande}>{calorias}</Text>
              <Text style={estilos.unidadeGrande}>kcal por dia</Text>
              <Slider
                style={estilos.slider}
                minimumValue={CALORIAS_MINIMAS}
                maximumValue={CALORIAS_MAXIMAS}
                step={50}
                value={calorias}
                onValueChange={alterarCalorias}
                minimumTrackTintColor={cores.primaria}
                maximumTrackTintColor={cores.trilhaBarra}
                thumbTintColor={cores.primaria}
              />
            </View>

            <MetaAgua
              hidratacao={hidratacao}
              peso={perfil?.peso}
              value={metaAgua}
              onChangeText={setMetaAgua}
              disabled={salvando}
              inputRef={metaAguaRef}
              onFocus={() => {
                metaAguaFocada.current = true;
                revelarMetaAgua();
              }}
              onBlur={() => {
                metaAguaFocada.current = false;
                cancelarScrollAgendado();
              }}
            />

            <View style={estilos.cartao}>
              <Text style={estilos.tituloCartao}>Macronutrientes (gramas por dia)</Text>

              <View style={estilos.linhaDupla}>
                <View style={estilos.colunaMetade}>
                  <Text style={estilos.rotulo}>Proteínas</Text>
                  <TextInput
                    style={estilos.entrada}
                    value={proteina}
                    onChangeText={setProteina}
                    keyboardType="numeric"
                  />
                </View>
                <View style={estilos.colunaMetade}>
                  <Text style={estilos.rotulo}>Carboidratos</Text>
                  <TextInput
                    style={estilos.entrada}
                    value={carboidrato}
                    onChangeText={setCarboidrato}
                    keyboardType="numeric"
                  />
                </View>
                <View style={estilos.colunaMetade}>
                  <Text style={estilos.rotulo}>Gorduras</Text>
                  <TextInput
                    style={estilos.entrada}
                    value={gordura}
                    onChangeText={setGordura}
                    keyboardType="numeric"
                  />
                </View>
              </View>

              <Text style={estilos.textoAjuda}>
                Esses valores somam {caloriasDosMacros} kcal
                {macrosDivergentes ? ', diferente da sua meta diária.' : '.'}
              </Text>

              <TouchableOpacity
                style={estilos.botaoSecundario}
                onPress={() => aplicarSugestao(objetivo, calorias)}
              >
                <Text style={estilos.textoBotaoSecundario}>Restaurar sugestão para o objetivo</Text>
              </TouchableOpacity>
            </View>

            {mensagemErro ? <Text style={estilos.textoErro}>{mensagemErro}</Text> : null}
            {mensagemSucesso ? <Text style={estilos.textoSucesso}>{mensagemSucesso}</Text> : null}

            <TouchableOpacity
              style={[estilos.botaoPrimario, salvando && estilos.botaoDesabilitado]}
              onPress={salvar}
              disabled={salvando}
            >
              {salvando ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={estilos.textoBotaoPrimario}>Salvar metas</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
