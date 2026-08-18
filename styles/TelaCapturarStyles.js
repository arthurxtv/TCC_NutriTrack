import { StyleSheet } from 'react-native';
import { cores } from './Cores';

const estilos = StyleSheet.create({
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
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  circuloCamera: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: cores.primaria,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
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

export default estilos;