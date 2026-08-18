import { StyleSheet } from 'react-native';
import { cores } from './Cores';

const estilos = StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.fundoPagina,
  },
  conteudoInterno: {
    paddingBottom: 32,
  },
  cabecalho: {
    paddingTop: 32,
    paddingBottom: 32,
    alignItems: 'center',
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  circuloAvatar: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderWidth: 2,
    borderColor: 'rgba(255,255,255,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  nomeUsuario: {
    fontSize: 20,
    fontWeight: '700',
    color: '#fff',
  },
  subtituloUsuario: {
    fontSize: 13,
    color: '#d7ece2',
    marginTop: 2,
  },
  corpo: {
    paddingHorizontal: 20,
    marginTop: -20,
  },
  linhaEstatisticas: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  cartaoEstatistica: {
    flex: 1,
    backgroundColor: cores.cartaoFundo,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
    marginHorizontal: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  valorEstatistica: {
    fontSize: 18,
    fontWeight: '800',
    color: cores.textoPrincipal,
    marginTop: 6,
  },
  rotuloEstatistica: {
    fontSize: 11,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  cartao: {
    backgroundColor: cores.cartaoFundo,
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 10,
    elevation: 3,
  },
  linhaTituloCartao: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 14,
  },
  tituloCartao: {
    fontSize: 15,
    fontWeight: '700',
    color: cores.textoPrincipal,
    marginLeft: 8,
  },
  itemDestacado: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: cores.fundoPagina,
    borderRadius: 12,
    padding: 14,
  },
  itemDestacadoTitulo: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  itemDestacadoSubtitulo: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  linhaConfiguracao: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.bordaClara,
  },
  linhaConfiguracaoSemBorda: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  linhaConfiguracaoInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  textosConfiguracao: {
    marginLeft: 12,
  },
  tituloConfiguracao: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloConfiguracao: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  itemConta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.bordaClara,
  },
  itemContaSemBorda: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  textoItemConta: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  botaoSair: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: cores.destaqueAmbar,
    borderRadius: 12,
    paddingVertical: 14,
    marginBottom: 16,
  },
  textoBotaoSair: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.destaqueAmbar,
    marginLeft: 8,
  },
  versaoApp: {
    fontSize: 12,
    color: cores.textoTerciario,
    textAlign: 'center',
  },
});

export default estilos;