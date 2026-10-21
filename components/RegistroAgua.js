import { Feather, MaterialCommunityIcons } from '@expo/vector-icons';
import React, { useRef, useState } from 'react';
import { ActivityIndicator, Keyboard, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useEstilos } from '../contexts/AppTheme';
import { useDadosAgua } from '../hooks/use-dados-agua';
import criarEstilos from '../styles/AguaStyles';
import { formatarLitros, litrosParaMl } from '../utils/hidratacao';
import { ProgressoAgua } from './ResumoAgua';

function lerLitros(texto) {
  const mililitros = litrosParaMl(texto);
  return mililitros !== null && mililitros <= 10000
    ? mililitros
    : null;
}

function horario(data) {
  const valor = new Date(data);
  if (Number.isNaN(valor.getTime())) return '';
  return `${String(valor.getHours()).padStart(2, '0')}:${String(valor.getMinutes()).padStart(2, '0')}`;
}

export default function RegistroAgua() {
  const { cores, estilos } = useEstilos(criarEstilos);
  const { dados, carregando, salvando, mensagemErro, atualizar, registrar, remover } = useDadosAgua();
  const [manualAberto, setManualAberto] = useState(false);
  const [litros, setLitros] = useState('');
  const [erroLocal, setErroLocal] = useState('');
  const [sucesso, setSucesso] = useState('');
  const operacaoAtual = useRef(false);
  const bloqueado = salvando || !dados;
  const azul = cores.agua || '#1678bd';

  const salvarQuantidade = async (quantidade, origem) => {
    if (bloqueado || operacaoAtual.current) return;
    operacaoAtual.current = true;
    setErroLocal('');
    setSucesso('');
    try {
      const salvo = await registrar(quantidade, origem);
      if (salvo) {
        setSucesso(`${formatarLitros(quantidade)} L adicionados ao consumo de hoje.`);
        if (origem === 'manual') {
          setLitros('');
          setManualAberto(false);
          Keyboard.dismiss();
        }
      }
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível registrar a água. Tente novamente.');
    } finally {
      operacaoAtual.current = false;
    }
  };

  const salvarManual = () => {
    const quantidade = lerLitros(litros);
    if (quantidade === null) {
      setErroLocal('Informe uma quantidade maior que 0 e até 10 litros, com no máximo três casas decimais. Ex.: 0,25 L.');
      setSucesso('');
      return;
    }
    salvarQuantidade(quantidade, 'manual');
  };

  const removerRegistro = async (registro) => {
    if (bloqueado || operacaoAtual.current) return;
    operacaoAtual.current = true;
    setErroLocal('');
    setSucesso('');
    try {
      if (await remover(registro.id)) setSucesso('Registro de água removido.');
    } catch (erro) {
      setErroLocal(erro.message || 'Não foi possível remover o registro.');
    } finally {
      operacaoAtual.current = false;
    }
  };

  return (
    <View style={estilos.cartao} testID="registro-agua">
      {dados ? <ProgressoAgua dados={dados} /> : (
        <Text style={estilos.titulo} accessibilityRole="header">Água de hoje</Text>
      )}
      {carregando && !dados && (
        <View style={estilos.carregando}><ActivityIndicator color={azul} /></View>
      )}

      <View style={estilos.areaGarrafa}>
        <TouchableOpacity
          style={[estilos.botaoGarrafa, bloqueado && estilos.desabilitado]}
          onPress={() => salvarQuantidade(500, 'garrafa')}
          disabled={bloqueado}
          accessibilityRole="button"
          accessibilityLabel="Registrar uma garrafa de água de 500 mililitros"
          accessibilityState={{ disabled: bloqueado, busy: salvando }}
          testID="registrar-garrafa"
        >
          {salvando ? <ActivityIndicator color="#fff" /> : (
            <View style={estilos.iconeGarrafa}>
              <MaterialCommunityIcons name="bottle-soda-classic-outline" size={44} color="#fff" />
              <View style={estilos.gotaGarrafa}>
                <MaterialCommunityIcons name="water" size={17} color="#fff" />
              </View>
            </View>
          )}
          <Text style={estilos.textoGarrafa}>+1 garrafa</Text>
        </TouchableOpacity>
        <Text style={estilos.legendaGarrafa}>1 garrafa = 500 ml (0,5 L)</Text>
      </View>

      {manualAberto ? (
        <View style={estilos.formulario}>
          <Text style={estilos.rotulo}>Quantidade de água (litros)</Text>
          <TextInput
            value={litros}
            onChangeText={(valor) => { setLitros(valor); setErroLocal(''); setSucesso(''); }}
            keyboardType="decimal-pad"
            style={estilos.entrada}
            placeholder="Ex.: 0,25"
            placeholderTextColor={cores.textoTerciario}
            accessibilityLabel="Quantidade de água em litros"
            editable={!salvando}
            maxLength={8}
            testID="quantidade-agua-litros"
          />
          <Text style={estilos.ajuda}>Digite em litros: 0,25 L equivale a 250 ml.</Text>
          <TouchableOpacity
            onPress={salvarManual}
            disabled={bloqueado}
            style={[estilos.botaoSalvar, bloqueado && estilos.desabilitado]}
            accessibilityRole="button"
            accessibilityLabel="Salvar quantidade de água"
            testID="salvar-agua-manual"
          >
            {salvando ? <ActivityIndicator color="#fff" /> : <Text style={estilos.textoSalvar}>Registrar água</Text>}
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => { setManualAberto(false); setLitros(''); setErroLocal(''); }}
            disabled={salvando}
            style={estilos.botaoCancelar}
            accessibilityRole="button"
          >
            <Text style={estilos.textoCancelar}>Cancelar</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <TouchableOpacity
          style={[estilos.botaoManual, bloqueado && estilos.desabilitado]}
          onPress={() => { setManualAberto(true); setErroLocal(''); setSucesso(''); }}
          disabled={bloqueado}
          accessibilityRole="button"
          accessibilityLabel="Adicionar água manualmente em litros"
          testID="adicionar-agua-manual"
        >
          <Feather name="plus" size={18} color={azul} />
          <Text style={estilos.textoManual}>Adicionar água manualmente</Text>
        </TouchableOpacity>
      )}

      {erroLocal || mensagemErro ? (
        <View>
          <Text style={estilos.erro} accessibilityRole="alert">{erroLocal || mensagemErro}</Text>
          {mensagemErro && !erroLocal ? (
            <TouchableOpacity
              onPress={atualizar}
              disabled={salvando || carregando}
              style={estilos.tentarNovamente}
              accessibilityRole="button"
              accessibilityLabel="Tentar carregar os registros de água novamente"
            >
              <Text style={estilos.textoTentarNovamente}>Tentar novamente</Text>
            </TouchableOpacity>
          ) : null}
        </View>
      ) : null}
      {sucesso ? <Text style={estilos.sucesso} accessibilityLiveRegion="polite">{sucesso}</Text> : null}

      {dados && (
        <View>
          <Text style={estilos.tituloRegistros}>Registros de hoje</Text>
          {!dados.registros?.length ? <Text style={estilos.vazio}>Nenhum consumo de água registrado hoje.</Text> : null}
          {(dados.registros || []).map((registro) => (
            <View key={registro.id} style={estilos.linhaRegistro}>
              <View style={estilos.iconeRegistro}>
                <MaterialCommunityIcons name={registro.origem === 'garrafa' ? 'bottle-soda-classic-outline' : 'water-outline'} size={20} color={azul} />
              </View>
              <View style={estilos.informacoesResumo}>
                <Text style={estilos.volumeRegistro}>{formatarLitros(registro.quantidade_ml)} L</Text>
                <Text style={estilos.horarioRegistro}>
                  {horario(registro.criada_em)}{registro.origem === 'garrafa' ? ' · Garrafa de 500 ml' : ' · Registro manual'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={() => removerRegistro(registro)}
                disabled={bloqueado}
                style={[estilos.remover, bloqueado && estilos.desabilitado]}
                accessibilityRole="button"
                accessibilityLabel={`Remover registro de ${formatarLitros(registro.quantidade_ml)} litros às ${horario(registro.criada_em)}`}
              >
                <Feather name="trash-2" size={18} color={cores.textoSecundario} />
              </TouchableOpacity>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
