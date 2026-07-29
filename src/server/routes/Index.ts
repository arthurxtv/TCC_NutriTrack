import { Router } from 'express';
import { UsuariosController } from '../controllers/usuarios';
import { forgot_PasswordValidation } from '../controllers/usuarios/ForgotPassword';
import { signInValidation } from '../controllers/usuarios/SignIn';
import { signUpValidation } from '../controllers/usuarios/SignUp';
import { UsuariosProvider } from '../database/providers/usuarios';
import { autenticacao } from '../shared/middlewares';
const router = Router();

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/entrar', signInValidation,UsuariosController.signIn);
router.post('/cadastrar',  signUpValidation,UsuariosController.signUp)

router.get('/usuarios', autenticacao,  UsuariosProvider.readAll);
router.put('/usuarios/:id', autenticacao,  UsuariosProvider.update);
router.delete('/usuarios/:id', autenticacao,  UsuariosProvider.remove);

router.post('/esqueciSenha', forgot_PasswordValidation,  UsuariosController.forgot_password);
export { router };

