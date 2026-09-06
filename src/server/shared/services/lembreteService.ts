import cron from 'node-cron';
import knex from '../../database/config/knex';
import { enviarNotificacao } from './notificationService';

async function buscarUsuariosSemRefeicaoHoje(): Promise<number[]> {
  const hoje = new Date();
  const inicioDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());

  const usuarios = await knex('usuarios').select('id');

  const usuariosComRefeicaoHoje = await knex('refeicao')
    .where('criada_em', '>=', inicioDia)
    .distinct('id_usuario')
    .pluck('id_usuario');

  const idsComRefeicao = new Set(usuariosComRefeicaoHoje);

  return usuarios
    .map((usuario) => usuario.id)
    .filter((id) => !idsComRefeicao.has(id));
}

async function enviarLembretesDiarios() {
  console.log('Executando job de lembrete diario...');

  const usuariosSemRegistro = await buscarUsuariosSemRefeicaoHoje();

  for (const usuario_id of usuariosSemRegistro) {
    await enviarNotificacao({
      usuario_id,
      titulo: 'Não esqueça de registrar sua alimentação!',
      mensagem: 'Você ainda não registrou nenhuma refeição hoje. Que tal começar agora?',
      tipo: 'lembrete',
    });
  }

  console.log(`Lembretes enviados para ${usuariosSemRegistro.length} usuario(s).`);
}

function iniciarAgendamentoLembretes() {
  // Roda todo dia às 19h (horário do servidor)
  cron.schedule('0 19 * * *', () => {
    enviarLembretesDiarios();
  });

  console.log('Agendamento de lembretes diarios configurado (19h).');
}

export { iniciarAgendamentoLembretes };