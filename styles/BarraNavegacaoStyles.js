import { Platform, StyleSheet } from 'react-native';
import { cores } from './Cores';

const estilos = StyleSheet.create({
  container: {
    position: 'absolute',
    left: 20,
    right: 20,
    bottom: Platform.OS === 'ios' ? 28 : 20,
    borderRadius: 32,
    overflow: 'visible',
  },
  blur: {
    borderRadius: 32,
    overflow: 'hidden',
    backgroundColor: 'rgba(255,255,255,0.35)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.15,
    shadowRadius: 20,
    elevation: 12,
  },
  camadaBrilho: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: '50%',
    backgroundColor: 'rgba(255,255,255,0.25)',
  },
  linhaAbas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingVertical: 10,
    paddingHorizontal: 8,
  },
  itemAba: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 4,
  },
  rotuloAba: {
    fontSize: 10,
    fontWeight: '600',
    marginTop: 4,
  },
  espacoDestaque: {
    flex: 1,
  },
  botaoDestaque: {
    position: 'absolute',
    top: -6,
    left: '50%',
    marginLeft: -26,
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: cores.primaria,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: cores.primaria,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
    elevation: 8,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.6)',
  },
  botaoDestaqueFocado: {
    backgroundColor: cores.secundaria,
  },
});

export default estilos;