import bcrypt from "bcrypt";
import { Knex } from "knex";

export interface Usuario {
  id: number;
  nome_completo: string;
  email: string;
  senha: string;
  auth_version?: number;
  sexo?: string | null;
  data_de_nascimento?: Date | string | null;
  altura?: number | null;
  peso?: number | string | null;
  nivel_de_atividade?: string | null;
  objetivo_principal?: string | null;
  meta_calorica?: number | null;
  meta_agua_ml?: number | null;
  perfil_completo?: boolean;
}
/*
export type DadosPerfil = {
  sexo: string;
  data_de_nascimento: Date;
  altura: number;
  peso: number;
  nivel_de_atividade: string;
  objetivo_principal: string;
  meta_calorica: number;
};*/

export async function senhaCriptografada(senha:string){
  const senhaH = await bcrypt.hash(senha,10);
  return senhaH;
}
export type Usuario_insert = Omit<Usuario, "id">

export type Usuario_update = Partial<Usuario_insert>

declare module "knex/types/tables.js" {
  interface tables {
    usuarios: Knex.CompositeTableType<Usuario | Usuario_insert | Usuario_update>
  }
}
