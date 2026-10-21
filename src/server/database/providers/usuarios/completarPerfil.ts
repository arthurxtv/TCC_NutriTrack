import { calcularHidratacao, normalizarDataNascimento } from '../../../../shared/hidratacao';
import type { IbodyPropsPerfil } from '../../../controllers/usuarios/completarPerfil';
import { erroSchemaHidratacao, HidratacaoIndisponivelError } from '../../../shared/services/hidratacaoSchema';
import knex from '../../config/knex';
import type { Usuario } from '../../types/Usuario';

export async function completarPerfil(id: number, dados: IbodyPropsPerfil): Promise<Usuario | Error> {
  const calculo = calcularHidratacao(dados.peso, dados.data_de_nascimento);
  const nascimento = normalizarDataNascimento(dados.data_de_nascimento);
  if (!calculo || !nascimento) return new Error('Confira o peso e a data de nascimento.');
  try {
    let metaAgua = dados.meta_agua_ml;
    if (metaAgua === undefined) {
      // Clientes antigos não enviam esta propriedade: preservar uma meta maior já salva.
      const atual = await knex('usuarios').where({ id }).first('meta_agua_ml');
      metaAgua = Math.max(Number(atual?.meta_agua_ml) || 0, calculo.minimoMl);
    }
    const [usuario] = await knex('usuarios').where({ id }).update({
      ...dados, data_de_nascimento: nascimento, meta_agua_ml: metaAgua, perfil_completo: true,
    }).returning('*');
    return usuario || new Error('Usuário não encontrado.');
  } catch (erro) {
    if (erroSchemaHidratacao(erro)) {
      if (dados.meta_agua_ml !== undefined) return new HidratacaoIndisponivelError();
      // Durante o rollout, clientes antigos ainda podem editar campos anteriores à água.
      try {
        const [usuario] = await knex('usuarios').where({ id }).update({
          ...dados, data_de_nascimento: nascimento, perfil_completo: true,
        }).returning('*');
        return usuario || new Error('Usuário não encontrado.');
      } catch { return new Error('Erro ao completar o perfil com essas informações.'); }
    }
    return new Error('Erro ao completar o perfil com essas informações.');
  }
}
