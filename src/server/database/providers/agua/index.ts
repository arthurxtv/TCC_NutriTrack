import knex from '../../config/knex';
import { erroSchemaHidratacao, HidratacaoIndisponivelError } from '../../../shared/services/hidratacaoSchema';

export interface RegistroAgua {
  id: number;
  id_usuario: number;
  quantidade_ml: number;
  data_consumo: string;
  origem: 'manual' | 'garrafa';
  criada_em: string | Date;
}

async function listar(idUsuario: number, data: string): Promise<RegistroAgua[] | Error> {
  try {
    return await knex('registros_agua')
      .where({ id_usuario: idUsuario, data_consumo: data })
      .select('id', 'quantidade_ml', 'origem', 'criada_em')
      .orderBy('criada_em', 'desc').orderBy('id', 'desc');
  } catch (erro) {
    if (erroSchemaHidratacao(erro)) return new HidratacaoIndisponivelError();
    return new Error('Não foi possível carregar os registros de água.');
  }
}

async function criar(dados: Omit<RegistroAgua, 'id' | 'criada_em'>): Promise<RegistroAgua | Error> {
  try {
    const [registro] = await knex('registros_agua').insert(dados)
      .returning(['id', 'quantidade_ml', 'origem', 'criada_em']);
    return registro || new Error('Não foi possível salvar o consumo de água.');
  } catch (erro) {
    if (erroSchemaHidratacao(erro)) return new HidratacaoIndisponivelError();
    return new Error('Não foi possível salvar o consumo de água.');
  }
}

async function remover(idUsuario: number, id: number): Promise<boolean | Error> {
  try {
    const quantidade = await knex('registros_agua').where({ id, id_usuario: idUsuario }).del();
    return quantidade > 0;
  } catch (erro) {
    if (erroSchemaHidratacao(erro)) return new HidratacaoIndisponivelError();
    return new Error('Não foi possível remover o registro de água.');
  }
}

export const AguaProvider = { listar, criar, remover };
