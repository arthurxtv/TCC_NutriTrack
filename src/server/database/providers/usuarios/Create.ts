import knex from "../../config/knex";
import { senhaCriptografada, Usuario, Usuario_insert } from "../../types/Usuario";

export async function createUsuario(Usuario:Usuario_insert): Promise<Usuario | Error > {
  try {
    const senhaHash = await senhaCriptografada(Usuario.senha);
    const [newUsuario] = await knex("usuarios").insert({...Usuario, senha:senhaHash}).returning("*"); 

    if(typeof newUsuario === 'object'){
      return newUsuario;
    }

    return new Error('Erro ao cadastrar o registro');
  } catch (error) {
    console.log(error);
    return new Error('Erro ao cadastrar o registro');
  }
}

//createUsuario({nome_completo: "Teste 4", email: "teste4@gmail.com", senha: "7309300"});