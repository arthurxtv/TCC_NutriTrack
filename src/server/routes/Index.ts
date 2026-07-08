   import { Router } from 'express';
import { StatusCodes } from 'http-status-codes';

const router = Router();

router.get('/', (req, res) => {
  console.log("Entrou na rota");
  return res.send("TESTE DE SERVIDOR");
});


router.post('/teste', (req, res) => {
  console.log(req.body);
  return res.status(StatusCodes.UNAUTHORIZED).json('teste!');
});

export { router };
