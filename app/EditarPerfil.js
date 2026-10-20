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
import { buscarPerfil, completarPerfil, montarPayloadPerfil } from '../services/perfil';
import criarEstilos from '../styles/FormularioStyles';
import { useEstilos } from '../contexts/AppTheme';
import {
  dataBRParaISO,
  dataBRValida,
  dataISOParaBR,
  lerNumero,
  mascararData,
  textoNumero,
} from '../utils/formatacao';
import { NIVEIS_ATIVIDADE, SEXOS } from '../utils/opcoesPerfil';

export default function EditarPerfil() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const [perfil, setPerfil] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [mensagemErro, setMensagemErro] = useState('');
  const [mensagemSucesso, setMensagemSucesso] = useState('');

  const [sexo, setSexo] = useState('');
  const [dataNascimento, setDataNascimento] = useState('');
  const [altura, setAltura] = useState('');
  const [peso, setPeso] = useState('');
  const [nivelAtividade, setNivelAtividade] = useState('');

  useEffect(() => {
    const carregar = async () => {
      try {
        const dados = await buscarPerfil();
        setPerfil(dados);
        setSexo(dados.sexo || '');
        setDataNascimento(dataISOParaBR(dados.data_de_nascimento));
        setAltura(textoNumero(dados.altura));
        setPeso(textoNumero(dados.peso));
        setNivelAtividade(dados.nivel_de_atividade || '');
      } catch (erro) {
        setMensagemErro(erro.message);
      } finally {
        setCarregando(false);
      }
    };
    carregar();
  }, []);

  const salvar = async () => {
    setMensagemErro('');
    setMensagemSucesso('');

    const alturaNumero = lerNumero(altura);
    const pesoNumero = lerNumero(peso);

    if (!sexo) {
      setMensagemErro('Selecione o sexo.');
      return;
    }
    if (!dataBRValida(dataNascimento)) {
      setMensagemErro('Informe uma data de nascimento válida (DD/MM/AAAA).');
      return;
    }
    if (!alturaNumero || alturaNumero < 100 || alturaNumero > 250) {
      setMensagemErro('Informe a altura em centímetros (entre 100 e 250).');
      return;
    }
    if (!pesoNumero || pesoNumero < 20 || pesoNumero > 400) {
      setMensagemErro('Informe um peso válido em kg.');
      return;
    }
    if (!nivelAtividade) {
      setMensagemErro('Selecione o nível de atividade.');
      return;
    }

    setSalvando(true);
    try {
      const payload = montarPayloadPerfil(perfil, {
        sexo,
        data_de_nascimento: dataBRParaISO(dataNascimento),
        altura: alturaNumero,
        peso: pesoNumero,
        nivel_de_atividade: nivelAtividade,
      });
      await completarPerfil(payload);
      setPerfil({ ...perfil, ...payload });
      setMensagemSucesso('Perfil atualizado com sucesso!');
    } catch (erro) {
      setMensagemErro(erro.message);
    } finally {
      setSalvando(false);
    }
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <CabecalhoTela titulo="Editar Perfil" />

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
              <Text style={estilos.tituloCartao}>Conta</Text>

              <Text style={estilos.rotulo}>Nome completo</Text>
              <TextInput
                style={[estilos.entrada, estilos.entradaDesabilitada]}
                value={perfil?.nome_completo || ''}
                editable={false}
              />

              <Text style={estilos.rotulo}>E-mail</Text>
              <TextInput
                style={[estilos.entrada, estilos.entradaDesabilitada]}
                value={perfil?.email || ''}
                editable={false}
              />
            </View>

            <View style={estilos.cartao}>
              <Text style={estilos.tituloCartao}>Dados pessoais</Text>

              <Text style={estilos.rotulo}>Sexo</Text>
              <View style={estilos.linhaOpcoes}>
                {SEXOS.map((opcao) => {
                  const ativo = sexo === opcao.valor;
                  return (
                    <TouchableOpacity
                      key={opcao.valor}
                      style={[estilos.chip, ativo && estilos.chipAtivo]}
                      onPress={() => setSexo(opcao.valor)}
                    >
                      <Text style={[estilos.textoChip, ativo && estilos.textoChipAtivo]}>
                        {opcao.rotulo}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={estilos.rotulo}>Data de nascimento</Text>
              <TextInput
                style={estilos.entrada}
                value={dataNascimento}
                onChangeText={(texto) => setDataNascimento(mascararData(texto))}
                placeholder="DD/MM/AAAA"
                placeholderTextColor={cores.textoSecundario}
                keyboardType="numeric"
                maxLength={10}
              />

              <View style={estilos.linhaDupla}>
                <View style={estilos.colunaMetade}>
                  <Text style={estilos.rotulo}>Altura (cm)</Text>
                  <TextInput
                    style={estilos.entrada}
                    value={altura}
                    onChangeText={setAltura}
                    placeholder="175"
                    placeholderTextColor={cores.textoSecundario}
                    keyboardType="numeric"
                  />
                </View>
                <View style={estilos.colunaMetade}>
                  <Text style={estilos.rotulo}>Peso (kg)</Text>
                  <TextInput
                    style={estilos.entrada}
                    value={peso}
                    onChangeText={setPeso}
                    placeholder="70"
                    placeholderTextColor={cores.textoSecundario}
                    keyboardType="decimal-pad"
                  />
                </View>
              </View>
            </View>

            <View style={estilos.cartao}>
              <Text style={[estilos.tituloCartao, { marginBottom: 4 }]}>Nível de atividade</Text>
              {NIVEIS_ATIVIDADE.map((nivel) => {
                const ativo = nivelAtividade === nivel.valor;
                return (
                  <TouchableOpacity
                    key={nivel.valor}
                    style={[
                      estilos.opcaoLista,
                      ativo && estilos.opcaoListaAtiva,
                      { marginTop: nivel.valor === NIVEIS_ATIVIDADE[0].valor ? 12 : 0 },
                    ]}
                    onPress={() => setNivelAtividade(nivel.valor)}
                  >
                    <Text style={estilos.tituloOpcao}>{nivel.rotulo}</Text>
                    <Text style={estilos.descricaoOpcao}>{nivel.descricao}</Text>
                  </TouchableOpacity>
                );
              })}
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
                <Text style={estilos.textoBotaoPrimario}>Salvar alterações</Text>
              )}
            </TouchableOpacity>
          </View>
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
