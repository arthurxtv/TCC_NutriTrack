import { Request, RequestHandler, Response } from 'express';
import * as yup from 'yup';
import { calcularHidratacao } from '../../../shared/hidratacao';
import { UsuariosProvider } from '../../database/providers/usuarios';
import { erroHidratacaoIndisponivel } from '../../shared/services/hidratacaoSchema';

export interface IbodyPropsPerfil {
  sexo: string;
  data_de_nascimento: string | Date;
  altura: number;
  peso: number;
  nivel_de_atividade: string;
  objetivo_principal: string;
  meta_calorica: number;
  meta_proteina: number;
  meta_carboidrato: number;
  meta_gordura: number;
  meta_agua_ml?: number;
}

export const perfilSchema = yup.object({
  sexo: yup.string().required(),
  data_de_nascimento: yup.mixed<string | Date>().required(),
  altura: yup.number().positive().required(),
  peso: yup.number().positive().max(500).required(),
  nivel_de_atividade: yup.string().required(),
  objetivo_principal: yup.string().required(),
  meta_calorica: yup.number().required(),
  meta_proteina: yup.number().required(),
  meta_carboidrato: yup.number().required(),
  meta_gordura: yup.number().required(),
  meta_agua_ml: yup.number().integer().min(1).max(20000).optional(),
}).noUnknown(true).test('meta-agua-minima', function (dados) {
  const calculo = calcularHidratacao(dados.peso, dados.data_de_nascimento);
  if (!calculo) return this.createError({ message: 'Confira o peso e a data de nascimento.' });
  if (dados.meta_agua_ml !== undefined && dados.meta_agua_ml < calculo.minimoMl) {
    return this.createError({ path: 'meta_agua_ml', message: `A meta de água deve ser de pelo menos ${calculo.minimoMl} ml por dia.` });
  }
  return true;
});

export const completarPerfilValidation: RequestHandler = async (req, res, next) => {
  try {
    req.body = await perfilSchema.validate(req.body, { abortEarly: false, strict: true });
    return next();
  } catch (erro) {
    if (erro instanceof yup.ValidationError) {
      return res.status(400).json({ erros: { default: erro.errors[0] || 'Confira os dados do perfil.' } });
    }
    return res.status(500).json({ erros: { default: 'Não foi possível validar seu perfil.' } });
  }
};

export const completarPerfil = async (req: Request<{}, {}, IbodyPropsPerfil>, res: Response) => {
  const resultado = await UsuariosProvider.completarPerfil(Number(req.usuarioId), req.body);
  if (resultado instanceof Error) {
    return res.status(erroHidratacaoIndisponivel(resultado) ? 503 : 500).json({ erros: { default: resultado.message } });
  }
  return res.status(200).json(resultado);
};
