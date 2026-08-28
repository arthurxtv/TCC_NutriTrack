import { Expo, ExpoPushMessage } from 'expo-server-sdk';
import { PushTokensProvider } from '../../database/providers/pushTokens';
import knex from '../../database/config/knex';

const expo = new Expo();

interface EnviarNotificacaoProps {
  usuario_id: number;
  titulo: string;
  mensagem: string;
  tipo: string;
}

async function enviarNotificacao({ usuario_id, titulo, mensagem, tipo }: EnviarNotificacaoProps) {
  await knex('notificacoes').insert({
    usuario_id,
    titulo,
    mensagem,
    tipo,
  });

  const tokens = await PushTokensProvider.getTokensByUsuario(usuario_id);

  if (tokens instanceof Error || tokens.length === 0) {
    console.log('Usuário sem push token cadastrado, notificação salva apenas no histórico.');
    return;
  }

  const mensagensParaEnviar: ExpoPushMessage[] = [];

  for (const { token } of tokens) {
    if (!Expo.isExpoPushToken(token)) {
      console.log(`Token inválido, ignorando: ${token}`);
      continue;
    }

    mensagensParaEnviar.push({
      to: token,
      sound: 'default',
      title: titulo,
      body: mensagem,
      data: { tipo },
    });
  }

  const chunks = expo.chunkPushNotifications(mensagensParaEnviar);

  for (const chunk of chunks) {
    try {
      await expo.sendPushNotificationsAsync(chunk);
    } catch (error) {
      console.error('Erro ao enviar chunk de notificações:', error);
    }
  }
}

export { enviarNotificacao };