import * as buscar from "../../database/providers/refeicoes/buscarRefeicoes";
import * as buscarPerfil from "./buscarPerfil";
import * as completar from "./completarPerfil";
import * as forgot from "./ForgotPassword";
import * as media from "./mediaRefeicao";
import * as reset from "./resetPassword";
import * as signIn from "./SignIn";
import * as signUp from "./SignUp";

export const UsuariosController = {
  ...signIn,
  ...signUp,
  ...forgot,
  ...reset,
  ...completar,
  ...buscar,
  ...buscarPerfil,
  ...media
};
