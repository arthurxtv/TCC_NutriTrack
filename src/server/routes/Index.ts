import { Router } from 'express';
import multer from 'multer';
import { NotificacoesController } from '../controllers/notificacoes';
import { registrarTokenValidation } from '../controllers/notificacoes/RegistrarToken';
import { RefeicoesController } from '../controllers/refeicoes';
import { UsuariosController } from '../controllers/usuarios';
import { completarPerfilValidation } from '../controllers/usuarios/completarPerfil';
import { forgot_PasswordValidation } from '../controllers/usuarios/ForgotPassword';
import { mediaValidation } from '../controllers/usuarios/mediaRefeicao';
import { resetPasswordValidation } from '../controllers/usuarios/resetPassword';
import { signInValidation } from '../controllers/usuarios/SignIn';
import { signUpValidation } from '../controllers/usuarios/SignUp';
import { UsuariosProvider } from '../database/providers/usuarios';
import { autenticacao } from '../shared/middlewares';
import { AguaController } from '../controllers/agua';

const router = Router();
const upload = multer({ storage: multer.memoryStorage() });

router.get('/', (req, res) => {
  return res.send("TESTE DE SERVIDOR");
});

router.post('/entrar', signInValidation, UsuariosController.signIn);
router.post('/cadastrar', signUpValidation, UsuariosController.signUp);
router.get('/usuarios', autenticacao, UsuariosProvider.readAll);
router.delete('/usuarios/:id', autenticacao, UsuariosProvider.remove);
router.post('/esqueciSenha', forgot_PasswordValidation, UsuariosController.forgot_password);
router.post('/redefinirSenha', resetPasswordValidation, UsuariosController.reset_password);

router.post('/refeicoes/analisar', autenticacao, upload.single('imagem'), RefeicoesController.analisarRefeicao);

router.patch('/usuario/completar_cadastro', autenticacao, completarPerfilValidation, UsuariosController.completarPerfil);

router.post('/refeicoes', autenticacao, RefeicoesController.registrarRefeicao);

router.get('/refeicoes', autenticacao, RefeicoesController.listarRefeicoes);

router.post('/notificacoes/registrar-token', autenticacao, registrarTokenValidation, NotificacoesController.registrarToken);
router.get('/perfil', autenticacao, UsuariosController.buscarPerfil);

router.get('/agua', autenticacao, AguaController.listar);
router.post('/agua', autenticacao, AguaController.registrar);
router.delete('/agua/:id', autenticacao, AguaController.remover);

router.get('/mediaRefeicoes', autenticacao, mediaValidation, UsuariosController.mediaRefeicao);

export { router };

