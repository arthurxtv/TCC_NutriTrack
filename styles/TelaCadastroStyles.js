import { StyleSheet } from 'react-native';
import { cores } from './Cores';

const estilos = StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.fundoPagina,
  },
  flex: {
    flex: 1,
  },
  flex1: {
    flex: 1,
  },
  paginaScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 32,
  },
  cartaoPagina: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: cores.cartaoFundo,
    borderRadius: 20,
    paddingVertical: 28,
    paddingHorizontal: 28,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.1,
    shadowRadius: 20,
    elevation: 6,
  },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  botaoVoltarIcone: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  titulo: {
    fontSize: 18,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloPasso: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  trilhaProgresso: {
    width: '100%',
    height: 4,
    borderRadius: 2,
    backgroundColor: cores.trilhaBarra,
    overflow: 'hidden',
  },
  progressoPreenchido: {
    height: 4,
    borderRadius: 2,
    backgroundColor: cores.primariaEscura,
  },
  corpoPasso: {
    marginTop: 20,
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: '700',
    color: cores.textoPrincipal,
    marginBottom: 4,
  },
  subtituloSecao: {
    fontSize: 13,
    color: cores.textoSecundario,
    marginBottom: 20,
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
    marginBottom: 6,
    marginTop: 4,
  },
  campoTexto: {
    width: '100%',
    backgroundColor: cores.fundoPagina,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: cores.bordaClara,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: cores.textoPrincipal,
    marginBottom: 16,
  },
  textoErro: {
    color: '#d64545',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 12,
  },
  linhaOpcoesDuplas: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 4,
  },
  metadeCampo: {
    flex: 1,
  },
  cartaoOpcaoMetade: {
    flex: 1,
    borderWidth: 1,
    borderColor: cores.bordaClara,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  textoOpcaoMetade: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
    marginTop: 8,
  },
  cartaoOpcaoLista: {
    borderWidth: 1,
    borderColor: cores.bordaClara,
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 16,
    marginBottom: 12,
  },
  cartaoOpcaoComIcone: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cartaoOpcaoSelecionada: {
    borderColor: cores.primaria,
    borderWidth: 1.5,
    backgroundColor: cores.fundoVerdeClaro,
  },
  textoOpcaoSelecionada: {
    color: cores.primaria,
  },
  tituloOpcaoLista: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloOpcaoLista: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  circuloIconeObjetivo: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: cores.fundoPagina,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  cartaoCalorias: {
    backgroundColor: cores.fundoPagina,
    borderRadius: 14,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 20,
  },
  numeroCalorias: {
    fontSize: 30,
    fontWeight: '800',
    color: cores.textoPrincipal,
  },
  legendaCalorias: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginBottom: 10,
  },
  slider: {
    width: '90%',
    height: 36,
  },
  linhaLimitesSlider: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '90%',
  },
  textoLimiteSlider: {
    fontSize: 11,
    color: cores.textoSecundario,
  },
  cartaoMacrosResumo: {
    backgroundColor: cores.fundoPagina,
    borderRadius: 14,
    padding: 16,
  },
  linhaMacroResumo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  nomeMacroResumo: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
  },
  percentualMacroResumo: {
    fontSize: 13,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  trilhaBarraMacro: {
    width: '100%',
    height: 6,
    borderRadius: 3,
    backgroundColor: cores.trilhaBarra,
    overflow: 'hidden',
    marginBottom: 14,
  },
  barraMacroPreenchida: {
    height: 6,
    borderRadius: 3,
  },
  rodape: {
    marginTop: 24,
  },
  linhaBotoesRodape: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoPrimario: {
    backgroundColor: cores.primariaEscura,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  botaoPrimarioMetade: {
    flex: 1,
    backgroundColor: cores.primariaEscura,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  textoBotaoPrimario: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
  },
  botaoSecundario: {
    flex: 1,
    borderWidth: 1,
    borderColor: cores.bordaClara,
    borderRadius: 10,
    paddingVertical: 15,
    alignItems: 'center',
  },
  textoBotaoSecundario: {
    color: cores.textoPrincipal,
    fontSize: 14,
    fontWeight: '700',
  },
});

export default estilos;