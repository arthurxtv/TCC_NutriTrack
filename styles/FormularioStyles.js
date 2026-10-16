import { StyleSheet } from 'react-native';
import { cores } from './Cores';

export default StyleSheet.create({
  areaSegura: {
    flex: 1,
    backgroundColor: '#F2F2F2',
  },
  conteudo: {
    padding: 16,
    paddingBottom: 40,
    alignItems: 'center',
  },
  pagina: {
    width: '100%',
    maxWidth: 560,
  },
  containerCarregando: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cartao: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
  },
  cartaoPerigo: {
    borderWidth: 1,
    borderColor: '#E7B3AD',
  },
  tituloCartao: {
    fontSize: 16,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloCartao: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 4,
  },
  rotulo: {
    fontSize: 13,
    fontWeight: '600',
    color: cores.textoPrincipal,
    marginBottom: 6,
    marginTop: 14,
  },
  entrada: {
    backgroundColor: '#E8F0FE',
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: cores.textoPrincipal,
  },
  entradaDesabilitada: {
    backgroundColor: '#F0ECE5',
    color: cores.textoSecundario,
  },
  linhaDupla: {
    flexDirection: 'row',
    gap: 12,
  },
  colunaMetade: {
    flex: 1,
  },
  linhaOpcoes: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: '#F0ECE5',
    borderWidth: 1,
    borderColor: 'transparent',
  },
  chipAtivo: {
    backgroundColor: '#E3F5EC',
    borderColor: cores.primaria,
  },
  textoChip: {
    fontSize: 14,
    fontWeight: '600',
    color: cores.textoPrincipal,
  },
  textoChipAtivo: {
    color: '#0F3D30',
  },
  opcaoLista: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#F0ECE5',
    marginBottom: 8,
    borderWidth: 1,
    borderColor: 'transparent',
  },
  opcaoListaAtiva: {
    backgroundColor: '#E3F5EC',
    borderColor: cores.primaria,
  },
  tituloOpcao: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  descricaoOpcao: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  valorGrande: {
    fontSize: 32,
    fontWeight: '800',
    color: cores.primaria,
    textAlign: 'center',
    marginTop: 12,
  },
  unidadeGrande: {
    fontSize: 13,
    color: cores.textoSecundario,
    textAlign: 'center',
  },
  slider: {
    width: '100%',
    height: 40,
    marginTop: 8,
  },
  textoAjuda: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 8,
  },
  textoErro: {
    color: '#C0392B',
    fontSize: 13,
    textAlign: 'center',
    marginBottom: 12,
  },
  textoSucesso: {
    color: cores.primaria,
    fontSize: 13,
    fontWeight: '600',
    textAlign: 'center',
    marginBottom: 12,
  },
  botaoPrimario: {
    backgroundColor: cores.primaria,
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 4,
  },
  textoBotaoPrimario: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '700',
  },
  botaoSecundario: {
    borderWidth: 1,
    borderColor: cores.primaria,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  textoBotaoSecundario: {
    color: cores.primaria,
    fontSize: 14,
    fontWeight: '700',
  },
  botaoPerigo: {
    backgroundColor: '#C0392B',
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
    marginTop: 12,
  },
  botaoPerigoContorno: {
    borderWidth: 1,
    borderColor: '#C0392B',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    marginTop: 12,
  },
  textoBotaoPerigoContorno: {
    color: '#C0392B',
    fontSize: 14,
    fontWeight: '700',
  },
  botaoDesabilitado: {
    opacity: 0.6,
  },
  linhaAcao: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 14,
    borderBottomWidth: 1,
    borderBottomColor: cores.trilhaBarra,
  },
  linhaAcaoSemBorda: {
    borderBottomWidth: 0,
    paddingBottom: 0,
  },
  textosAcao: {
    flex: 1,
    marginRight: 12,
  },
  tituloAcao: {
    fontSize: 14,
    fontWeight: '700',
    color: cores.textoPrincipal,
  },
  subtituloAcao: {
    fontSize: 12,
    color: cores.textoSecundario,
    marginTop: 2,
  },
  textoCentralizado: {
    textAlign: 'center',
    color: cores.textoSecundario,
    fontSize: 12,
    marginTop: 4,
  },
});
