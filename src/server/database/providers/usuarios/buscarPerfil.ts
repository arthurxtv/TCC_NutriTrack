import knex from "../../config/knex";
import { Usuario } from "../../types/Usuario";
import { calcularHidratacao } from '../../../../shared/hidratacao';
import { erroSchemaHidratacao } from '../../../shared/services/hidratacaoSchema';

export async function buscarPerfil(id: number): Promise<Usuario | Error> {
  const consultar = (incluirAgua: boolean) => knex("usuarios")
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
        ...(incluirAgua ? ['meta_agua_ml'] : []),
      )
      .first();
  try {
    let usuario;
    try { usuario = await consultar(true); }
    catch (erro) {
      if (!erroSchemaHidratacao(erro)) throw erro;
      usuario = await consultar(false);
    }

    if (!usuario) {
      return new Error("Usuário não encontrado");
    }

    const calculo = calcularHidratacao(usuario.peso, usuario.data_de_nascimento);
    usuario.meta_agua_ml = calculo
      ? Math.max(Number(usuario.meta_agua_ml) || 0, calculo.minimoMl)
      : (Number(usuario.meta_agua_ml) || null);
    return usuario;
  } catch {
    return new Error("Erro ao buscar perfil do usuário");
  }
}
