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
  titulo: {
    fontSize: 20,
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
    paddingHorizontal: 20,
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
  seletorTipo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  textoSeletor: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  listaOpcoes: {
    borderTopWidth: 1,
    borderTopColor: cores.bordaClara,
    paddingTop: 4,
  },
  itemOpcao: {
    paddingVertical: 14,
    paddingHorizontal: 4,
    borderRadius: 8,
  },
  itemOpcaoSelecionado: {
    backgroundColor: cores.fundoVerdeClaro,
  },
  textoItemOpcao: {
    fontSize: 14,
    fontWeight: '600',
    color: cores.textoPrincipal,
  },
  placeholderAlimento: {
    backgroundColor: cores.fundoPagina,
    borderRadius: 12,
    paddingVertical: 24,
    alignItems: 'center',
    marginBottom: 16,
  },
  textoPlaceholder: {
    fontSize: 13,
    color: cores.textoTerciario,
    marginTop: 8,
  },
  botaoAdicionarAlimento: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: cores.primaria,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 14,
  },
  textoBotaoAdicionar: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.primaria,
    marginLeft: 6,
  },
  botaoNovaRefeicao: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: cores.primaria,
    borderStyle: 'dashed',
    borderRadius: 12,
    paddingVertical: 16,
    backgroundColor: cores.fundoVerdeClaro,
  },
  textoBotaoNovaRefeicao: {
    fontSize: 15,
    fontWeight: '700',
    color: cores.primaria,
    marginLeft: 8,
  },
});

export default estilos;