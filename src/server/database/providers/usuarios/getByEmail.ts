import Knex from "../../config/knex";
import { Usuario } from '../../types/Usuario';


export const getByEmail = async (email: string): Promise<Usuario | Error> => {
  try {
    const result = await Knex('usuarios').select('*').where('email', '=', email).first();

    if (result) return result;

    return new Error('Registro não encontrado');
  } catch (error) {
    console.log(error);
    return new Error('Erro ao consultar o registro');
  }
};