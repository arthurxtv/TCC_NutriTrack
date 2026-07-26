import { Router } from 'express';
import { UsuariosController } from '../controllers/usuarios';
import { signInValidation } from '../controllers/usuarios/SignIn';
import { signUpValidation } from '../controllers/usuarios/SignUp';
import { UsuarioController } from '../controllers/usuarios/usuarioController';
import { autenticacao } from '../shared/middlewares';
const router = Router();

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/entrar', signInValidation,UsuariosController.signIn);
router.post('/cadastrar',  signUpValidation,UsuariosController.signUp)

router.get('/usuarios', autenticacao,  UsuarioController.readAll);
router.put('/usuarios/:id', autenticacao,  UsuarioController.update);
router.delete('/usuarios/:id', autenticacao,  UsuarioController.remove);
export { router };

