import { Knex } from "knex";

export interface Usuario{
  id: Number;
  "Nome Completo": string;
  Email: string;
  Senha:string;
  "Criado em": Date;
}

export type Usuario_insert = Omit<Usuario, "id" | "Criado em">

export type Usuario_update = Partial<Usuario_insert>

declare module "knex/types/tables.js"{
  interface tables{
    usuarios : Knex.CompositeTableType<Usuario | Usuario_insert | Usuario_update>
  }
}