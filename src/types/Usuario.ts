import { Knex } from "knex";

export interface Usuario{
  id: Number;
  nome_completo: string;
  email: string;
  senha:string;
}

export type Usuario_insert = Omit<Usuario, "id">

export type Usuario_update = Partial<Usuario_insert>

declare module "knex/types/tables.js"{
  interface tables{
    usuarios : Knex.CompositeTableType<Usuario | Usuario_insert | Usuario_update>
  }
}