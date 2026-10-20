import Constants from 'expo-constants';
import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import CabecalhoTela from '../components/CabecalhoTela';
import { sairDaConta } from '../services/autenticacao';
import { excluirConta } from '../services/conta';
import { buscarPerfil } from '../services/perfil';
import criarEstilos from '../styles/FormularioStyles';
import { useEstilos } from '../contexts/AppTheme';

const PALAVRA_CONFIRMACAO = 'EXCLUIR';

export default function ConfiguracoesAvancadas() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const router = useRouter();
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);

  const [confirmandoExclusao, setConfirmandoExclusao] = useState(false);
  const [textoConfirmacao, setTextoConfirmacao] = useState('');
  const [excluindo, setExcluindo] = useState(false);
  const [mensagemExclusaoErro, setMensagemExclusaoErro] = useState('');

  useEffect(() => {
    const carregar = async () => {
      try {
        const dados = await buscarPerfil();
        setPerfil(dados);
      } catch (erro) {
        setMensagemExclusaoErro(erro.message);
      } finally {
        setCarregando(false);
      }
    };
    carregar();
  }, []);

  const cancelarExclusao = () => {
    setConfirmandoExclusao(false);
    setTextoConfirmacao('');
    setMensagemExclusaoErro('');
  };

  const confirmarExclusao = async () => {
    setMensagemExclusaoErro('');
    setExcluindo(true);
    try {
      await excluirConta(perfil.id);
      await sairDaConta();
      router.replace('/TelaLogin');
    } catch (erro) {
      setMensagemExclusaoErro(erro.message);
    } finally {
      setExcluindo(false);
    }
  };

  const exclusaoLiberada = textoConfirmacao.trim().toUpperCase() === PALAVRA_CONFIRMACAO;
  const versaoApp = Constants.expoConfig?.version || '1.0.0';

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <CabecalhoTela titulo="Configurações Avançadas" />

      {carregando ? (
        <View style={estilos.containerCarregando}>
          <ActivityIndicator size="large" color={cores.primaria} />
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={estilos.conteudo}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={estilos.pagina}>
            <View style={estilos.cartao}>
              <Text style={estilos.tituloCartao}>Sobre o aplicativo</Text>

              <View style={estilos.linhaAcao}>
                <View style={estilos.textosAcao}>
                  <Text style={estilos.tituloAcao}>Versão</Text>
                </View>
                <Text style={estilos.subtituloAcao}>{versaoApp}</Text>
              </View>

              <View style={[estilos.linhaAcao, estilos.linhaAcaoSemBorda]}>
                <View style={estilos.textosAcao}>
                  <Text style={estilos.tituloAcao}>Conta</Text>
                </View>
                <Text style={estilos.subtituloAcao}>{perfil?.email || '-'}</Text>
              </View>
            </View>

            <View style={[estilos.cartao, estilos.cartaoPerigo]}>
              <Text style={[estilos.tituloCartao, { color: '#C0392B' }]}>ALERTA</Text>
              <Text style={estilos.subtituloCartao}>
                Excluir a conta apaga seu perfil e todo o histórico de refeições. Essa ação não pode
                ser desfeita.
              </Text>

              {!confirmandoExclusao ? (
                <TouchableOpacity
                  style={estilos.botaoPerigoContorno}
                  onPress={() => setConfirmandoExclusao(true)}
                >
                  <Text style={estilos.textoBotaoPerigoContorno}>Excluir minha conta</Text>
                </TouchableOpacity>
              ) : (
                <View>
                  <Text style={estilos.rotulo}>
                    Digite {PALAVRA_CONFIRMACAO} para confirmar
                  </Text>
                  <TextInput
                    style={estilos.entrada}
                    value={textoConfirmacao}
                    onChangeText={setTextoConfirmacao}
                    autoCapitalize="characters"
                    autoCorrect={false}
                  />

                  {mensagemExclusaoErro ? (
                    <Text style={[estilos.textoErro, { marginTop: 12, marginBottom: 0 }]}>
                      {mensagemExclusaoErro}
                    </Text>
                  ) : null}

                  <TouchableOpacity
                    style={[
                      estilos.botaoPerigo,
                      (!exclusaoLiberada || excluindo) && estilos.botaoDesabilitado,
                    ]}
                    onPress={confirmarExclusao}
                    disabled={!exclusaoLiberada || excluindo}
                  >
                    {excluindo ? (
                      <ActivityIndicator color="#fff" />
                    ) : (
                      <Text style={estilos.textoBotaoPrimario}>Excluir definitivamente</Text>
                    )}
                  </TouchableOpacity>

                  <TouchableOpacity style={estilos.botaoSecundario} onPress={cancelarExclusao}>
                    <Text style={estilos.textoBotaoSecundario}>Cancelar</Text>
                  </TouchableOpacity>
                </View>
              )}
            </View>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}