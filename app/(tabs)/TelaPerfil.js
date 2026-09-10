import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useRouter } from "expo-router";
import { useState } from "react";
import {
  SafeAreaView,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { sairDaConta } from "../../services/autenticacao";
import { cores } from "../../styles/Cores";
import estilos from "../../styles/TelaPerfilStyles";

const itensConta = [
  "Editar Perfil",
  "Histórico de Refeições",
  "Minhas Metas",
  "Configurações Avançadas",
];

export default function PerfilScreen() {
  const router = useRouter();
  const [notificacoesAtivas, setNotificacoesAtivas] = useState(true);
  const [modoEscuroAtivo, setModoEscuroAtivo] = useState(false);

  const handleSair = async () => {
    await sairDaConta();
    router.replace("/TelaLogin");
  };

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <ScrollView
        contentContainerStyle={estilos.conteudoInterno}
        showsVerticalScrollIndicator={false}
      >
        <LinearGradient
          colors={[cores.primaria, cores.primariaEscura]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={estilos.cabecalho}
        >
          <View style={estilos.circuloAvatar}>
            <Feather name="user" size={40} color="#fff" />
          </View>
          <Text style={estilos.nomeUsuario}>Usuário</Text>
          <Text style={estilos.subtituloUsuario}>anos</Text>
        </LinearGradient>

        <View style={estilos.corpo}>
          <View style={estilos.linhaEstatisticas}>
            <View style={estilos.cartaoEstatistica}>
              <MaterialCommunityIcons
                name="scale-bathroom"
                size={20}
                color={cores.primaria}
              />
              <Text style={estilos.valorEstatistica} />
              <Text style={estilos.rotuloEstatistica}>kg</Text>
            </View>
            <View style={estilos.cartaoEstatistica}>
              <Feather name="award" size={20} color={cores.primaria} />
              <Text style={estilos.valorEstatistica}>0</Text>
              <Text style={estilos.rotuloEstatistica}>IMC</Text>
            </View>
            <View style={estilos.cartaoEstatistica}>
              <Feather name="calendar" size={20} color={cores.primaria} />
              <Text style={estilos.valorEstatistica}>15</Text>
              <Text style={estilos.rotuloEstatistica}>dias</Text>
            </View>
          </View>

          <View style={estilos.cartao}>
            <View style={estilos.linhaTituloCartao}>
              <Feather name="target" size={18} color={cores.primaria} />
              <Text style={estilos.tituloCartao}>Meu Objetivo</Text>
            </View>
            <TouchableOpacity style={estilos.itemDestacado}>
              <View>
                <Text style={estilos.itemDestacadoTitulo}>
                  Definir objetivo
                </Text>
                <Text style={estilos.itemDestacadoSubtitulo}>
                  Meta diária: 2000 kcal
                </Text>
              </View>
              <Feather
                name="chevron-right"
                size={18}
                color={cores.textoSecundario}
              />
            </TouchableOpacity>
          </View>

          <View style={estilos.cartao}>
            <Text style={estilos.tituloCartao}>Configurações</Text>

            <View style={estilos.linhaConfiguracao}>
              <View style={estilos.linhaConfiguracaoInfo}>
                <Feather name="bell" size={18} color={cores.textoPrincipal} />
                <View style={estilos.textosConfiguracao}>
                  <Text style={estilos.tituloConfiguracao}>Notificações</Text>
                  <Text style={estilos.subtituloConfiguracao}>
                    Lembretes de refeições
                  </Text>
                </View>
              </View>
              <Switch
                value={notificacoesAtivas}
                onValueChange={setNotificacoesAtivas}
                trackColor={{ false: cores.trilhaBarra, true: cores.primaria }}
                thumbColor="#fff"
              />
            </View>

            <View
              style={[
                estilos.linhaConfiguracao,
                estilos.linhaConfiguracaoSemBorda,
              ]}
            >
              <View style={estilos.linhaConfiguracaoInfo}>
                <Feather name="moon" size={18} color={cores.textoPrincipal} />
                <View style={estilos.textosConfiguracao}>
                  <Text style={estilos.tituloConfiguracao}>Modo Escuro</Text>
                  <Text style={estilos.subtituloConfiguracao}>
                    Tema escuro do app
                  </Text>
                </View>
              </View>
              <Switch
                value={modoEscuroAtivo}
                onValueChange={setModoEscuroAtivo}
                trackColor={{ false: cores.trilhaBarra, true: cores.primaria }}
                thumbColor="#fff"
              />
            </View>
          </View>

          <View style={estilos.cartao}>
            <Text style={estilos.tituloCartao}>Conta</Text>
            {itensConta.map((item, indice) => (
              <TouchableOpacity
                key={item}
                style={[
                  estilos.itemConta,
                  indice === itensConta.length - 1 && estilos.itemContaSemBorda,
                ]}
              >
                <Text style={estilos.textoItemConta}>{item}</Text>
                <Feather
                  name="chevron-right"
                  size={18}
                  color={cores.textoSecundario}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={estilos.botaoSair} onPress={handleSair}>
            <Feather name="log-out" size={16} color={cores.destaqueAmbar} />
            <Text style={estilos.textoBotaoSair}>Sair da Conta</Text>
          </TouchableOpacity>

          <Text style={estilos.versaoApp}>NutriTrack v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
