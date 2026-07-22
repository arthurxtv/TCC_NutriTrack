import { Router } from 'express';
import { signUpValidation } from '../controllers/usuarios/SignUp';
import { UsuarioController } from '../controllers/usuarios/usuarioController';
const router = Router();

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/usuarios', signUpValidation,UsuarioController.create);
router.get('/usuarios', UsuarioController.readAll);
router.put('/usuarios/:id', UsuarioController.update);
router.delete('/usuarios/:id', UsuarioController.remove);
export { router };
