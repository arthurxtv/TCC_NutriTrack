import { Feather, MaterialCommunityIcons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  Alert,
  SafeAreaView,
  ScrollView,
  Switch,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { sairDaConta } from "../../services/autenticacao";
import { buscarPerfil } from "../../services/perfil";
import { buscarRefeicoes } from "../../services/refeicoes";
import criarEstilos from '../../styles/TelaPerfilStyles';
import { useEstilos } from '../../contexts/AppTheme';
import { OBJETIVOS } from "../../utils/opcoesPerfil";
import { useEspacoBarraNavegacao } from '../../contexts/EspacoBarraNavegacao';

const itensConta = [
  { rotulo: "Editar Perfil", rota: "/EditarPerfil" },
  { rotulo: "Histórico de Refeições", rota: "/TelaHistorico" },
  { rotulo: "Minhas Metas", rota: "/MinhasMetas" },
  { rotulo: "Configurações Avançadas", rota: "/ConfiguracoesAvancadas" },
];

function calcularIdade(dataNascimento) {
  if (!dataNascimento) return null;
  const nascimento = new Date(dataNascimento);
  if (Number.isNaN(nascimento.getTime())) return null;
  const hoje = new Date();
  let idade = hoje.getFullYear() - nascimento.getFullYear();
  const aindaNaoFezAniversario =
    hoje.getMonth() < nascimento.getMonth() ||
    (hoje.getMonth() === nascimento.getMonth() &&
      hoje.getDate() < nascimento.getDate());
  if (aindaNaoFezAniversario) idade -= 1;
  return idade;
}

function calcularImc(peso, altura) {
  const pesoNumero = Number(peso);
  let alturaMetros = Number(altura);
  if (!pesoNumero || !alturaMetros) return null;
  if (alturaMetros > 3) alturaMetros = alturaMetros / 100;
  return pesoNumero / (alturaMetros * alturaMetros);
}

function formatarDecimal(valor) {
  return Number(valor).toLocaleString("pt-BR", {
    minimumFractionDigits: 0,
    maximumFractionDigits: 1,
  });
}

function contarDiasMonitorados(refeicoes) {
  const dias = new Set(
    refeicoes.map((refeicao) => new Date(refeicao.criada_em).toDateString())
  );
  return dias.size;
}

export default function PerfilScreen() {
  const { cores, estilos, modoEscuro, alterarModoEscuro } = useEstilos(criarEstilos);
  const router = useRouter();
  const espacoInferior = useEspacoBarraNavegacao();
  const [notificacoesAtivas, setNotificacoesAtivas] = useState(true);
  const [perfil, setPerfil] = useState(null);
  const [diasMonitorados, setDiasMonitorados] = useState(null);

  useFocusEffect(
    useCallback(() => {
      let ativo = true;

      const carregar = async () => {
        const [resultadoPerfil, resultadoRefeicoes] = await Promise.allSettled([
          buscarPerfil(),
          buscarRefeicoes(),
        ]);

        if (!ativo) return;

        if (resultadoPerfil.status === "fulfilled") {
          setPerfil(resultadoPerfil.value);
        }

        if (resultadoRefeicoes.status === "fulfilled") {
          setDiasMonitorados(contarDiasMonitorados(resultadoRefeicoes.value));
        }
      };

      carregar();

      return () => {
        ativo = false;
      };
    }, [])
  );

  const handleSair = async () => {
    await sairDaConta();
    router.replace("/TelaLogin");
  };

  const idade = calcularIdade(perfil?.data_de_nascimento);
  const imc = calcularImc(perfil?.peso, perfil?.altura);
  const objetivoAtual = OBJETIVOS.find(
    (objetivo) => objetivo.valor === perfil?.objetivo_principal
  );
  const metaCalorica = Number(perfil?.meta_calorica) || 2000;

  const textoNome = perfil?.nome_completo || "Usuário";
  const textoIdade = idade !== null ? `${idade} anos` : "";
  const textoPeso = perfil?.peso ? formatarDecimal(perfil.peso) : "-";
  const textoImc = imc !== null ? formatarDecimal(imc) : "-";
  const textoDias = diasMonitorados !== null ? String(diasMonitorados) : "-";

  return (
    <SafeAreaView style={estilos.areaSegura}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[estilos.conteudoInterno, { paddingBottom: espacoInferior }]}
        showsVerticalScrollIndicator={false}
        testID="rolagem-perfil"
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
          <Text style={estilos.nomeUsuario}>{textoNome}</Text>
          <Text style={estilos.subtituloUsuario}>{textoIdade}</Text>
        </LinearGradient>

        <View style={estilos.corpo}>
          <View style={estilos.linhaEstatisticas}>
            <View style={estilos.cartaoEstatistica}>
              <MaterialCommunityIcons
                name="scale-bathroom"
                size={20}
                color={cores.primaria}
              />
              <Text style={estilos.valorEstatistica}>{textoPeso}</Text>
              <Text style={estilos.rotuloEstatistica}>kg</Text>
            </View>
            <View style={estilos.cartaoEstatistica}>
              <Feather name="award" size={20} color={cores.primaria} />
              <Text style={estilos.valorEstatistica}>{textoImc}</Text>
              <Text style={estilos.rotuloEstatistica}>IMC</Text>
            </View>
            <View style={estilos.cartaoEstatistica}>
              <Feather name="calendar" size={20} color={cores.primaria} />
              <Text style={estilos.valorEstatistica}>{textoDias}</Text>
              <Text style={estilos.rotuloEstatistica}>dias</Text>
            </View>
          </View>

          <View style={estilos.cartao}>
            <View style={estilos.linhaTituloCartao}>
              <Feather name="target" size={18} color={cores.primaria} />
              <Text style={estilos.tituloCartao}>Meu Objetivo</Text>
            </View>
            <TouchableOpacity
              style={estilos.itemDestacado}
              onPress={() => router.push("/MinhasMetas")}
            >
              <View>
                <Text style={estilos.itemDestacadoTitulo}>
                  {objetivoAtual ? objetivoAtual.rotulo : "Definir objetivo"}
                </Text>
                <Text style={estilos.itemDestacadoSubtitulo}>
                  Meta diária: {metaCalorica} kcal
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
                value={modoEscuro}
                onValueChange={(ativo) => alterarModoEscuro(ativo).catch(() => Alert.alert("Tema", "Não foi possível salvar a preferência. Tente novamente."))}
                trackColor={{ false: cores.trilhaBarra, true: cores.primaria }}
                thumbColor="#fff"
              />
            </View>
          </View>

          <View style={estilos.cartao}>
            <Text style={estilos.tituloCartao}>Conta</Text>
            {itensConta.map((item, indice) => (
              <TouchableOpacity
                key={item.rotulo}
                style={[
                  estilos.itemConta,
                  indice === itensConta.length - 1 && estilos.itemContaSemBorda,
                ]}
                onPress={() => router.push(item.rota)}
              >
                <Text style={estilos.textoItemConta}>{item.rotulo}</Text>
                <Feather
                  name="chevron-right"
                  size={18}
                  color={cores.textoSecundario}
                />
              </TouchableOpacity>
            ))}
          </View>

          <TouchableOpacity style={estilos.botaoSair} onPress={handleSair} accessibilityRole="button" accessibilityLabel="Sair da Conta">
            <Feather name="log-out" size={16} color={cores.destaqueAmbar} />
            <Text style={estilos.textoBotaoSair}>Sair da Conta</Text>
          </TouchableOpacity>

          <Text style={estilos.versaoApp}>NutriTrack v1.0.0</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
