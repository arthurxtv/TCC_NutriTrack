import { Router } from 'express';
import { UsuariosController } from '../controllers/usuarios';
import { signInValidation } from '../controllers/usuarios/SignIn';
import { signUpValidation } from '../controllers/usuarios/SignUp';
import { UsuarioController } from '../controllers/usuarios/usuarioController';
import { UsuariosProvider } from '../database/providers/usuarios';
const router = Router();

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/entrar', signInValidation,UsuariosProvider.createUsuario);
router.post('/cadastrar', signUpValidation,UsuariosController.signUp)

router.get('/usuarios', UsuarioController.readAll);
router.put('/usuarios/:id', UsuarioController.update);
router.delete('/usuarios/:id', UsuarioController.remove);
export { router };

