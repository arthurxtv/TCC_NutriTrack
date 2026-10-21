import { MaterialCommunityIcons } from '@expo/vector-icons';
import React from 'react';
import { ActivityIndicator, Text, TouchableOpacity, View } from 'react-native';
import { useEstilos } from '../contexts/AppTheme';
import criarEstilos from '../styles/AguaStyles';
import { formatarLitros } from '../utils/hidratacao';

export function ProgressoAgua({ dados }) {
  const { cores, estilos } = useEstilos(criarEstilos);
  const consumido = Math.max(0, Number(dados?.total_ml) || 0);
  const meta = Math.max(0, Number(dados?.meta_agua_ml) || 0);
  const percentual = meta > 0 ? Math.min(100, Math.round((consumido / meta) * 100)) : 0;
  const restante = Math.max(0, meta - consumido);

  return (
    <View>
      <View style={estilos.linhaResumo}>
        <View style={estilos.circuloIcone}>
          <MaterialCommunityIcons name="water-outline" size={25} color={cores.agua || '#1678bd'} />
        </View>
        <View style={estilos.informacoesResumo}>
          <Text style={estilos.titulo} accessibilityRole="header">Água de hoje</Text>
          <Text style={estilos.subtitulo}>Sua hidratação ao longo do dia</Text>
        </View>
        {meta > 0 && <Text style={estilos.percentual}>{percentual}%</Text>}
      </View>
      <View style={estilos.linhaValores}>
        <Text style={estilos.valorAtual} testID="agua-total-hoje">{formatarLitros(consumido)} L</Text>
        <Text style={estilos.valorMeta}>
          {meta > 0 ? `/ ${formatarLitros(meta)} L` : 'consumidos hoje'}
        </Text>
      </View>
      <View
        style={estilos.trilha}
        accessibilityRole="progressbar"
        accessibilityLabel="Progresso da meta diária de água"
        accessibilityValue={{ min: 0, max: 100, now: percentual, text: `${formatarLitros(consumido)} litros de ${formatarLitros(meta)} litros` }}
      >
        <View style={[estilos.progresso, { width: `${percentual}%` }]} />
      </View>
      <Text style={estilos.legendaProgresso}>
        {meta <= 0
          ? 'Complete seu perfil para calcular a meta diária.'
          : restante > 0
            ? `Faltam ${formatarLitros(restante)} L para sua meta.`
            : 'Meta diária alcançada!'}
      </Text>
    </View>
  );
}

export default function ResumoAgua({ dados, carregando, mensagemErro, atualizar }) {
  const { cores, estilos } = useEstilos(criarEstilos);

  return (
    <View style={estilos.cartao} testID="resumo-agua-home">
      {dados ? <ProgressoAgua dados={dados} /> : (
        <Text style={estilos.titulo} accessibilityRole="header">Água de hoje</Text>
      )}
      {carregando && !dados && (
        <View style={estilos.carregando}><ActivityIndicator color={cores.agua || '#1678bd'} /></View>
      )}
      {mensagemErro ? (
        <View>
          <Text style={estilos.erro} accessibilityRole="alert">{mensagemErro}</Text>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Tentar carregar o consumo de água novamente"
            style={estilos.tentarNovamente}
            onPress={atualizar}
            disabled={carregando}
          >
            <Text style={estilos.textoTentarNovamente}>Tentar novamente</Text>
          </TouchableOpacity>
        </View>
      ) : null}
    </View>
  );
}
