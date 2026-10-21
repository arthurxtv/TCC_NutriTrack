import { StyleSheet } from 'react-native';

const criarEstilos = (cores) => StyleSheet.create({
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
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: '#fff',
  },
  subtitulo: {
    fontSize: 13,
    color: '#d7ece2',
    marginTop: 4,
  },
  conteudo: {
    flex: 1,
    marginTop: -28,
  },
  conteudoInterno: {
    paddingHorizontal: 20,
    paddingBottom: 32,
  },
  cartaoDia: {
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
  linhaCabecalhoDia: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 4,
  },
  rotuloDia: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  quantidadeRefeicoes: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  linhaKcalDia: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  kcalDia: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.destaqueAmbar,
    marginLeft: 4,
  },
  iconeChevron: {
    marginLeft: 8,
  },
  metaDia: {
    fontSize: 11,
    color: cores.textoTerciario,
    alignSelf: 'flex-end',
    marginBottom: 10,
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
  percentualDia: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 8,
  },
  listaRefeicoes: {
    marginTop: 16,
  },
  linhaRefeicao: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.fundoPagina,
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
  },
  circuloIconeRefeicao: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: cores.fundoVerdeClaro,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 10,
  },
  infoRefeicao: {
    flex: 1,
  },
  nomeRefeicao: {
    fontSize: 13,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  horarioRefeicao: {
    fontSize: 11,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  kcalRefeicao: {
    fontSize: 13,
    fontWeight: '700',
    color: cores.destaqueAmbar,
    marginRight: 6,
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
    marginTop: 40,
  },
  blocoRefeicao: {
    backgroundColor: cores.fundoPagina,
    borderRadius: 12,
    marginBottom: 10,
    overflow: 'hidden',
  },
  detalhesRefeicao: {
    paddingHorizontal: 12,
    paddingBottom: 12,
  },
  linhaMacros: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    rowGap: 4,
    marginBottom: 8,
  },
  textoMacro: {
    fontSize: 11,
    fontWeight: '700',
    color: cores.textoSecundario,
    marginRight: 12,
  },
  linhaItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: cores.bordaClara,
  },
  infoItem: {
    flex: 1,
  },
  nomeItem: {
    fontSize: 12,
    fontWeight: '600',
    color: cores.textoPrincipal,
  },
  quantidadeItem: {
    fontSize: 11,
    color: cores.textoSecundario,
    marginTop: 1,
  },
  kcalItem: {
    fontSize: 12,
    fontWeight: '700',
    color: cores.destaqueAmbar,
  },
  textoSemItens: {
    fontSize: 12,
    color: cores.textoTerciario,
    paddingVertical: 6,
  },
});

export default criarEstilos;
