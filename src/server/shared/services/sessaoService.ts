import knex from '../../database/config/knex';

// A versão é incrementada na troca de senha, invalidando todas as sessões anteriores.
export const SessaoService = {
  async validar(uid: number, versao: number): Promise<boolean> {
    const usuario = await knex('usuarios').select('auth_version').where({ id: uid }).first();
    return usuario !== undefined && usuario.auth_version === versao;
  },
};
