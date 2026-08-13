import * as forgot from './ForgotPassword';
import * as signIn from './SignIn';
import * as signUp from './SignUp';
import * as reset from './resetPassword';

export const UsuariosController = {
  ...signIn,
  ...signUp,
  ...forgot,
  ...reset
}