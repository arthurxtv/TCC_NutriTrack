import { StyleSheet } from 'react-native';

const estilos = StyleSheet.create({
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
    backgroundColor: '#fff',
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
    width: 90,
    height: 90,
    marginBottom: 10,
  },
  titulo: {
    fontSize: 24,
    fontWeight: '700',
    color: '#111',
    marginBottom: 4,
  },
  subtitulo: {
    fontSize: 13,
    color: '#8a8a8a',
    textAlign: 'center',
    marginBottom: 24,
  },
  rotulo: {
    alignSelf: 'flex-start',
    fontSize: 13,
    fontWeight: '600',
    color: '#333',
    marginBottom: 6,
  },
  campoTexto: {
    width: '100%',
    backgroundColor: '#f2f2f2',
    borderRadius: 10,
    paddingVertical: 12,
    paddingHorizontal: 14,
    fontSize: 14,
    color: '#111',
    marginBottom: 16,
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
    backgroundColor: '#e0e0e0',
  },
  textoDivisor: {
    fontSize: 11,
    color: '#9a9a9a',
    marginHorizontal: 10,
    fontWeight: '600',
  },
  botaoGoogle: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#f2ede4',
    borderRadius: 10,
    paddingVertical: 13,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  textoGoogle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#222',
  },
  linhaRodape: {
    flexDirection: 'row',
  },
  textoRodape: {
    fontSize: 13,
    color: '#666',
  },
  linkRodape: {
    fontSize: 13,
    color: '#1f8a5f',
    fontWeight: '700',
  },
});

export default estilos;