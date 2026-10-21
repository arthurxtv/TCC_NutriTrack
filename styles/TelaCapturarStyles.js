import { StyleSheet } from 'react-native';

const criarEstilos = (cores) => StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: cores.pretoModal,
  },
  cabecalho: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 20,
  },
  titulo: {
    fontSize: 16,
    fontWeight: '700',
    color: '#fff',
  },
  botaoFechar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  conteudo: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
    paddingTop: 24,
  },
  resultadoInterno: { padding: 20 },
  circuloCamera: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: cores.primaria,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  previaFoto: {
    width: 200,
    height: 200,
    marginBottom: 20,
    position: 'relative',
  },
  fotoSelecionada: {
    width: '100%',
    height: '100%',
    borderRadius: 16,
  },
  botaoRemoverFoto: {
    position: 'absolute',
    top: 8,
    right: 8,
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(0,0,0,0.75)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tituloConteudo: {
    fontSize: 18,
    fontWeight: '700',
    color: '#fff',
    marginBottom: 8,
  },
  subtituloConteudo: {
    fontSize: 13,
    color: '#c9c9c9',
    textAlign: 'center',
    marginBottom: 28,
  },
  botaoAbrirCamera: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: cores.primaria,
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 24,
  },
  textoBotaoAbrirCamera: {
    fontSize: 14,
    fontWeight: '700',
    color: '#fff',
    marginLeft: 8,
  },
});

export default criarEstilos;
