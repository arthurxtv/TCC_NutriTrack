import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { UsuariosProvider } from "../../database/providers/usuarios";
import { Usuario } from "../../database/types/Usuario";
import { validation } from "../../shared/middlewares";

interface IbodyProps extends Omit<Usuario, 'id'>{}
UsuariosProvider;
export const signUpValidation = validation ((getSchema) =>({
  body:getSchema<IbodyProps>(yup.object().shape({
    nome_completo: yup.string().required().min(3),
    email:yup.string().required().min(5),
    senha:yup.string().required().email().min(6),
  }))
}))

export const signUp = async (req: Request<{}, {}, Usuario>, res: Response)=>{
  const result = await UsuariosProvider.createUsuario(req.body);

  if(result instanceof Error){
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros:{
        default: result.message,
      }
    });
  }

  return res.send(StatusCodes.CREATED).json(result);
}