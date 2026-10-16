import { Feather } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import { Text, TouchableOpacity, View } from 'react-native';
import { cores } from '../styles/Cores';
import estilos from '../styles/CabecalhoTelaStyles';

export default function CabecalhoTela({ titulo }) {
  const router = useRouter();

  const voltar = () => {
    if (router.canGoBack()) {
      router.back();
    } else {
      router.replace('/TelaPerfil');
    }
  };

  return (
    <LinearGradient
      colors={[cores.primaria, cores.primariaEscura]}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={estilos.cabecalho}
    >
      <TouchableOpacity style={estilos.botaoVoltar} onPress={voltar}>
        <Feather name="arrow-left" size={22} color="#fff" />
      </TouchableOpacity>
      <Text style={estilos.titulo}>{titulo}</Text>
      <View style={estilos.espacoDireita} />
    </LinearGradient>
  );
}
