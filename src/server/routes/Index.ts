import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';
import { UsuarioController } from '../controllers/usuarioController';

const router = Router();

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/usuarios', UsuarioController.create);
router.get('/usuarios', UsuarioController.readAll);
router.put('/usuarios/:id', UsuarioController.update);
router.delete('/usuarios/:id', UsuarioController.remove);

export { router };