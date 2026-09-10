import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import * as yup from "yup";
import { UsuariosProvider } from "../../database/providers/usuarios";
import { validation } from "../../shared/middlewares";

export interface IbodyPropsPerfil {
  sexo: string;
  data_de_nascimento: Date;
  altura: number;
  peso: number;
  nivel_de_atividade: string;
  objetivo_principal: string;
  meta_calorica: number;
  meta_proteina: number;
  meta_carboidrato: number;
  meta_gordura: number;
}

export const completarPerfilValidation = validation((getSchema) => ({
  body: getSchema<IbodyPropsPerfil>(
    yup.object().shape({
      sexo: yup.string().required(),
      data_de_nascimento: yup.date().required(),
      altura: yup.number().required(),
      peso: yup.number().required(),
      nivel_de_atividade: yup.string().required(),
      objetivo_principal: yup.string().required(),
      meta_calorica: yup.number().required(),
      meta_proteina: yup.number().required(),
      meta_carboidrato: yup.number().required(),
      meta_gordura: yup.number().required(),
    }),
  ),
}));

export const completarPerfil = async (
  req: Request<{}, {}, IbodyPropsPerfil>,
  res: Response,
) => {
  const result_ = await UsuariosProvider.completarPerfil(
    Number(req.usuarioId),
    req.body,
  );
  if (result_ instanceof Error) {
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: {
        default: result_.message,
      },
    });
  }
  return res.status(StatusCodes.OK).json(result_);
};
