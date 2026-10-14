import * as create from "../usuarios/Create";
import * as get from "../usuarios/getByEmail";
import * as read from "../usuarios/Read";
import * as remove from "../usuarios/Remove";
import * as buscarPerfil from "./buscarPerfil";
import * as buscarRefeicoes from "./buscarRefeicoes";
import * as completar from "./completarPerfil";
import * as mediaRefeicao from "./mediaRefeicao";
import * as updateSenha from "./UpdateSenha";

export const UsuariosProvider = {
  ...create,
  ...get,
  ...read,
  ...updateSenha,
  ...remove,
  ...completar,
  ...buscarRefeicoes,
  ...buscarPerfil,
  ...mediaRefeicao,
};
