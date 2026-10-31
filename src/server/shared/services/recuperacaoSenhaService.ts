import { createHash, randomBytes } from 'node:crypto';
import knex from '../../database/config/knex';
import { senhaCriptografada } from '../../database/types/Usuario';

const hashToken = (token: string) => createHash('sha256').update(token).digest('hex');

export const RecuperacaoSenhaService = {
  async criar(email: string): Promise<{ token: string; email: string } | null> {
    return knex.transaction(async (trx) => {
      // Serializa emissões/consumo para a mesma conta, inclusive entre instâncias da API.
      const usuario = await trx('usuarios').select('id', 'email').where({ email }).forUpdate().first();
      if (!usuario) return null;
      const token = randomBytes(32).toString('base64url');
      await trx('tokens_recuperacao_senha').where({ id_usuario: usuario.id }).delete();
      await trx('tokens_recuperacao_senha').insert({
        token_hash: hashToken(token), id_usuario: usuario.id, expira_em: new Date(Date.now() + 15 * 60_000),
      });
      return { token, email: usuario.email };
    });
  },

  async revogar(token: string): Promise<void> {
    await knex('tokens_recuperacao_senha').where({ token_hash: hashToken(token) }).delete();
  },

  async redefinir(token: string, novaSenha: string): Promise<boolean> {
    if (!/^[A-Za-z0-9_-]{43}$/.test(token)) return false;
    const tokenHash = hashToken(token);
    // A pré-consulta evita bcrypt para tokens inexistentes; a transação revalida após o lock.
    const registro = await knex('tokens_recuperacao_senha')
      .where({ token_hash: tokenHash }).where('expira_em', '>', knex.raw('clock_timestamp()')).first();
    if (!registro) return false;
    const senhaHash = await senhaCriptografada(novaSenha);
    return knex.transaction(async (trx) => {
      const usuario = await trx('usuarios').select('id').where({ id: registro.id_usuario }).forUpdate().first();
      if (!usuario) return false;
      const consumidos = await trx('tokens_recuperacao_senha').where({ token_hash: tokenHash })
        .where('expira_em', '>', trx.raw('clock_timestamp()')).delete();
      if (consumidos !== 1) return false;
      await trx('usuarios').where({ id: usuario.id }).update({
        senha: senhaHash, auth_version: trx.raw('?? + 1', ['auth_version']),
      });
      return true;
    });
  },
};
