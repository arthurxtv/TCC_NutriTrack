import * as forgot from './ForgotPassword';
import * as signIn from './SignIn';
import * as signUp from './SignUp';
import * as buscar from './buscarRefeicoes';
import * as completar from './completarPerfil';
import * as reset from './resetPassword';

export const UsuariosController = {
  ...signIn,
  ...signUp,
  ...forgot,
  ...reset,
  ...completar,
  ...buscar
}