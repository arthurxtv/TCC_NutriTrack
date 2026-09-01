import { StyleSheet } from 'react-native';
import { cores } from './Cores';

const estilos = StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.fundoPagina,
  },
  cabecalho: {
    paddingTop: 24,
    paddingBottom: 40,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  saudacao: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  conteudo: {
    flex: 1,
    marginTop: -28,
  },
  conteudoInterno: {
    paddingHorizontal: 30,
    paddingBottom: 32,
  },
  cartaoCalorias: {
    backgroundColor: cores.cartaoFundo,
    borderRadius: 16,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  linhaTitulo: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  tituloCartao: {
    fontSize: 15,
    fontWeight: '700',
    color: cores.textoPrincipal,
    marginLeft: 8,
  },
  linhaCalorias: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 14,
  },
  numeroCalorias: {
    fontSize: 32,
    fontWeight: '800',
    color: cores.primaria,
  },
  legendaCalorias: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  percentualBox: {
    alignItems: 'flex-end',
  },
  percentualTexto: {
    fontSize: 18,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  trilhaBarra: {
    width: '100%',
    height: 8,
    borderRadius: 4,
    backgroundColor: cores.trilhaBarra,
    overflow: 'hidden',
  },
  barraPreenchida: {
    height: 8,
    borderRadius: 4,
    backgroundColor: cores.primaria,
  },
  tituloSecao: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.textoPrincipal,
    marginBottom: 12,
  },
  cartaoMacro: {
    backgroundColor: cores.cartaoFundo,
    borderRadius: 16,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  linhaMacroTopo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  linhaMacroInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  circuloIconeMacro: {
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  nomeMacro: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  valoresMacro: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  percentualMacro: {
    fontSize: 15,
    fontWeight: '700',
  },
  cartaoRefeicoes: {
    backgroundColor: cores.cartaoFundo,
    borderRadius: 16,
    padding: 20,
    marginTop: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  linhaRefeicao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.bordaClara,
  },
  linhaRefeicaoSemBorda: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  nomeRefeicao: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  horarioRefeicao: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  kcalRefeicao: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.primaria,
  },
  containerCarregando: {
    paddingVertical: 60,
    alignItems: 'center',
  },
  textoErro: {
    color: '#d64545',
    fontSize: 13,
    textAlign: 'center',
    marginTop: 40,
  },
  textoVazio: {
    color: cores.textoSecundario,
    fontSize: 13,
    textAlign: 'center',
    paddingVertical: 12,
  },
});

export default estilos;