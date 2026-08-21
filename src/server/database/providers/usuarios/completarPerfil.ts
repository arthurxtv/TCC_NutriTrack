import { IbodyPropsPerfil } from "../../../controllers/usuarios/completarPerfil";
import knex from "../../config/knex";
import { Usuario } from "../../types/Usuario";

export async function completarPerfil(id: number, dados: IbodyPropsPerfil): Promise<Usuario | Error> {
  try {
    const [dadosAtt] = await knex("usuarios").where({id}).update({...dados, perfil_completo: true}).returning("*");

    if(typeof dadosAtt === 'object'){
      return dadosAtt;
    }
    else{
      return new Error('Erro ao completar o perfil com essas informações');
    }
  } catch (error) {
    console.log(error);
    return new Error ("Erro ao completar o perfil com essas informações");
  }
}