import { Feather } from '@expo/vector-icons';
import React from 'react';
import { Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useEstilos } from '../contexts/AppTheme';
import criarEstilos from '../styles/MetaAguaStyles';
import { formatarLitros, litrosParaMl } from '../utils/hidratacao';

const META_MAXIMA_ML = 20000;

export default function MetaAgua({
  hidratacao,
  peso,
  value,
  onChangeText,
  disabled = false,
  inputRef,
  onFocus,
  onBlur,
}) {
  const { cores, estilos } = useEstilos(criarEstilos);
  const minimoMl = hidratacao?.minimoMl;
  const quantidadeMl = litrosParaMl(value);
  const abaixoDoMinimo = minimoMl && quantidadeMl !== null && quantidadeMl < minimoMl;
  const acimaDoMaximo = quantidadeMl !== null && quantidadeMl > META_MAXIMA_ML;
  const valorInvalido = value.trim() !== '' && quantidadeMl === null;
  const diminuirDesabilitado = disabled || (quantidadeMl !== null && quantidadeMl <= minimoMl);
  const aumentarDesabilitado = disabled || quantidadeMl >= META_MAXIMA_ML;
  const alterarQuantidade = (variacao) => {
    const atual = quantidadeMl ?? minimoMl;
    onChangeText(formatarLitros(Math.max(minimoMl, Math.min(META_MAXIMA_ML, atual + variacao))));
  };

  return (
    <View style={estilos.cartao} testID="meta-agua">
      <View style={estilos.cabecalho}>
        <View style={estilos.circuloIcone}>
          <Feather name="droplet" size={24} color={cores.agua} />
        </View>
        <View style={estilos.textosCabecalho}>
          <Text style={estilos.titulo}>Meta diária de água</Text>
          <Text style={estilos.subtitulo}>Defina quanto quer beber por dia</Text>
        </View>
      </View>

      {!hidratacao ? (
        <Text style={estilos.textoAjuda}>
          Complete seu peso e sua data de nascimento em Editar Perfil para calcular a meta mínima.
        </Text>
      ) : (
        <>
          <Text style={estilos.rotulo}>Sua meta, em litros</Text>
          <View style={estilos.linhaQuantidade}>
            <TouchableOpacity
              style={[estilos.botaoAjuste, diminuirDesabilitado && estilos.desabilitado]}
              onPress={() => alterarQuantidade(-250)}
              disabled={diminuirDesabilitado}
              accessibilityRole="button"
              accessibilityLabel="Diminuir meta de água em 250 ml"
            >
              <Feather name="minus" size={22} color={cores.agua} />
            </TouchableOpacity>
            <View style={estilos.containerEntrada}>
              <TextInput
                ref={inputRef}
                style={[estilos.entrada, value.length > 4 && estilos.entradaLonga]}
                value={value}
                onChangeText={onChangeText}
                onFocus={onFocus}
                onBlur={onBlur}
                keyboardType="decimal-pad"
                maxLength={8}
                editable={!disabled}
                accessibilityLabel="Meta diária de água em litros"
                placeholder={formatarLitros(minimoMl)}
                placeholderTextColor={cores.textoSecundario}
                selectTextOnFocus
              />
              <Text style={estilos.unidade}>L/dia</Text>
            </View>
            <TouchableOpacity
              style={[estilos.botaoAjuste, aumentarDesabilitado && estilos.desabilitado]}
              onPress={() => alterarQuantidade(250)}
              disabled={aumentarDesabilitado}
              accessibilityRole="button"
              accessibilityLabel="Aumentar meta de água em 250 ml"
            >
              <Feather name="plus" size={22} color={cores.agua} />
            </TouchableOpacity>
          </View>
          <Text style={estilos.minimo}>Mínimo calculado: {formatarLitros(minimoMl)} L por dia</Text>
          <Text style={estilos.calculo}>
            {Number(peso).toLocaleString('pt-BR', { maximumFractionDigits: 3 })} kg × {hidratacao.mlPorKg} ml/kg = {formatarLitros(minimoMl)} L por dia
          </Text>
          <Text style={estilos.textoAjuda}>
            Cálculo pela sua faixa etária ({hidratacao.idade} anos). Você pode escolher uma meta maior.
          </Text>
          {abaixoDoMinimo ? (
            <Text style={estilos.textoErro} accessibilityRole="alert">
              A meta deve ser de pelo menos {formatarLitros(minimoMl)} L por dia.
            </Text>
          ) : acimaDoMaximo ? (
            <Text style={estilos.textoErro} accessibilityRole="alert">Informe uma meta de até 20 L por dia.</Text>
          ) : valorInvalido ? (
            <Text style={estilos.textoErro} accessibilityRole="alert">Informe os litros com até três casas decimais.</Text>
          ) : null}
          <TouchableOpacity
            style={estilos.botaoMinimo}
            onPress={() => onChangeText(formatarLitros(minimoMl))}
            disabled={disabled}
            accessibilityRole="button"
          >
            <Text style={estilos.textoBotaoMinimo}>Usar mínimo calculado</Text>
          </TouchableOpacity>
        </>
      )}
    </View>
  );
}
