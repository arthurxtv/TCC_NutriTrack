import knex from "./config/knex";
import { Usuario, Usuario_insert, Usuario_update } from "./types/Usuario";

/*async function resultado(){ 
  console.log(await onDatabaseConnect());
}
*/
//resultado();

async function createUsuario(Usuario:Usuario_insert): Promise<Usuario | undefined> {
  const[newUsuario] = await knex("usuarios").insert(Usuario).returning("*");
  console.log(newUsuario);
  return newUsuario;
}
//createUsuario({"Nome Completo": "Teste 3", Email: "teste4@gmail.com", Senha: "67"});

async function readUsuario(): Promise<Usuario[]> {
  const usuarios = await knex("usuarios").select("*");
  console.log(usuarios);
  return usuarios;
}

//readUsuario();

async function updateUsuario(id: Number, Usuario:Usuario_update) {
  const [update] = await knex("usuarios").where({ id }).update(Usuario).returning("*");
}

//updateUsuario(1, {"Nome Completo": "sla"});

async function deleteUsuario(id: Number) {
  const [deletedUsuario] = await knex("usuarios").where({ id }).del().returning("*");
  console.log(deletedUsuario);
  return deletedUsuario;
}

//deleteUsuario(1);