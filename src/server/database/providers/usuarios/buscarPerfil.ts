import knex from "../../config/knex";
import { Usuario } from "../../types/Usuario";

export async function buscarPerfil(id: number): Promise<Usuario | Error> {
  try {
    const usuario = await knex("usuarios")
      .where({ id })
      .select(
        "id",
        "nome_completo",
        "email",
        "sexo",
        "data_de_nascimento",
        "altura",
        "peso",
        "nivel_de_atividade",
        "objetivo_principal",
        "meta_calorica",
        "meta_proteina",
        "meta_carboidrato",
        "meta_gordura",
        "perfil_completo",
      )
      .first();

    if (!usuario) {
      return new Error("Usuário não encontrado");
    }

    return usuario;
  } catch (error) {
    console.log(error);
    return new Error("Erro ao buscar perfil do usuário");
  }
}
