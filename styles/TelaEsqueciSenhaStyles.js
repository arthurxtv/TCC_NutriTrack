import { StyleSheet } from 'react-native';

const criarEstilos = (cores) => StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.fundoPagina,
  },
  flex: {
    flex: 1,
  },
  cabecalho: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 20,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  botaoVoltarCabecalho: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  tituloCabecalho: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
  },
  espacoDireitaCabecalho: {
    width: 40,
  },
  paginaScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
  },
  cartaoPagina: {
    width: '100%',
    maxWidth: 480,
    backgroundColor: cores.cartaoFundo,
    borderRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 12,
    elevation: 4,
  },
  subtituloPasso: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginBottom: 8,
  },
  trilhaProgresso: {
    height: 6,
    borderRadius: 3,
    backgroundColor: cores.bordaClara,
    overflow: 'hidden',
    marginBottom: 16,
  },
  progressoPreenchido: {
    height: '100%',
    borderRadius: 3,
    backgroundColor: '#2fa876',
  },
  textoErro: {
    color: '#C0392B',
    fontSize: 13,
    marginBottom: 8,
  },
  textoInformativo: {
    color: '#2fa876',
    fontSize: 13,
    fontWeight: '600',
    marginBottom: 8,
  },
  corpoPasso: {
    marginTop: 8,
  },
  tituloSecao: {
    fontSize: 20,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloSecao: {
    fontSize: 13,
    color: cores.textoSecundario,
    marginTop: 4,
    marginBottom: 8,
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
    marginTop: 16,
    marginBottom: 6,
  },
  campoTexto: {
    backgroundColor: cores.fundoPagina,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: cores.textoPrincipal,
  },
  rodape: {
    marginTop: 28,
  },
  botaoPrimario: {
    backgroundColor: '#2fa876',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotaoPrimario: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  linhaBotoesRodape: {
    flexDirection: 'row',
    gap: 12,
  },
  botaoSecundario: {
    flex: 1,
    borderWidth: 1,
    borderColor: cores.bordaClara,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoBotaoSecundario: {
    color: cores.textoPrincipal,
    fontSize: 15,
    fontWeight: '600',
  },
  botaoPrimarioMetade: {
    flex: 1,
    backgroundColor: '#2fa876',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  textoSucesso: {
    color: '#2fa876',
    fontSize: 14,
    fontWeight: '600',
    textAlign: 'center',
    marginTop: 24,
  },
  linkReenviar: {
    alignSelf: 'center',
    marginTop: 20,
  },
  textoLinkReenviar: {
    color: '#2fa876',
    fontSize: 13,
    fontWeight: '700',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
});

export default criarEstilos;