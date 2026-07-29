import * as forgot from './ForgotPassword';
import * as signIn from './SignIn';
import * as signUp from './SignUp';

export const UsuariosController = {
  ...signIn,
  ...signUp,
  ...forgot
}