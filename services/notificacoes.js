import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { URL_API } from './api';
import { obterTokenSalvo } from './autenticacao';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export async function registrarParaNotificacoes() {
  try {
    if (Platform.OS !== 'web' && !Device.isDevice) {
      console.log('Notificações push só funcionam em dispositivos físicos.');
      return;
    }

    const { status: statusExistente } = await Notifications.getPermissionsAsync();
    let statusFinal = statusExistente;

    if (statusExistente !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      statusFinal = status;
    }

    if (statusFinal !== 'granted') {
      console.log('Permissão de notificação negada pelo usuário.');
      return;
    }

    let tokenParaEnviar;

    if (Platform.OS === 'web') {
      const tokenWeb = await Notifications.getDevicePushTokenAsync();
      tokenParaEnviar = JSON.stringify(tokenWeb.data);
    } else {
      const projectId = Constants.expoConfig?.extra?.eas?.projectId;
      const { data: pushToken } = await Notifications.getExpoPushTokenAsync({ projectId });
      tokenParaEnviar = pushToken;
    }

    if (Platform.OS === 'android') {
      Notifications.setNotificationChannelAsync('default', {
        name: 'default',
        importance: Notifications.AndroidImportance.MAX,
      });
    }

    await enviarTokenParaBackend(tokenParaEnviar);
  } catch (erro) {
    console.log('Falha ao registrar notificações:', erro.message);
  }
}

async function enviarTokenParaBackend(token) {
  const tokenAcesso = await obterTokenSalvo();

  const resposta = await fetch(`${URL_API}/notificacoes/registrar-token`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${tokenAcesso}`,
    },
    body: JSON.stringify({ token }),
  });

  if (!resposta.ok) {
    console.log('Erro ao registrar push token no backend.');
  }
}