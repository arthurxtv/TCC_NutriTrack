import { StyleSheet } from 'react-native';

const criarEstilos = (cores) => StyleSheet.create({
  gradiente: {
    flex: 1,
  },
  areaSegura: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  conteudoScroll: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  cartao: {
    width: '100%',
    maxWidth: 400,
    backgroundColor: cores.cartaoFundo,
    borderRadius: 20,
    paddingVertical: 32,
    paddingHorizontal: 28,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  logoImagem: {
    width: 150,
    height: 150,
  },
  subtitulo: {
    fontSize: 13,
    color: cores.textoSecundario,
    textAlign: 'center',
    marginBottom: 24,
  },
  rotulo: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
    marginBottom: 6,
  },
  campoTexto: {
    width: '100%',
    backgroundColor: cores.fundoPagina,
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: cores.textoPrincipal,
    marginBottom: 16,
  },
  linkEsqueciSenha: {
    alignSelf: 'flex-end',
    marginTop: -8,
    marginBottom: 14,
    fontSize: 13,
    color: '#1f8a5f',
    fontWeight: '600',
  },
  textoErro: {
    color: '#C0392B',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },
  botaoEntrar: {
    width: '100%',
    backgroundColor: '#2fa876',
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
    marginBottom: 20,
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  textoEntrar: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  linhaDivisora: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginBottom: 20,
  },
  tracoDivisor: {
    flex: 1,
    height: 1,
    backgroundColor: cores.bordaClara,
  },
  textoDivisor: {
    fontSize: 11,
    color: cores.textoSecundario,
    marginHorizontal: 10,
    fontWeight: '600',
  },
  botaoGoogle: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: cores.fundoPagina,
    borderRadius: 10,
    paddingVertical: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  textoGoogle: {
    fontSize: 14,
    fontWeight: '600',
    color: cores.textoPrincipal,
  },
  linhaRodape: {
    flexDirection: 'row',
  },
  textoRodape: {
    fontSize: 13,
    color: cores.textoSecundario,
  },
  linkRodape: {
    fontSize: 13,
    color: '#1f8a5f',
    fontWeight: '700',
  },
});

export default criarEstilos;