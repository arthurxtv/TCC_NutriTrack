import bcrypt from "bcrypt";
import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { UsuariosProvider } from "../../database/providers/usuarios";
import { Usuario } from "../../database/types/Usuario";
import { validation } from "../../shared/middlewares";
import { JWTservice } from "../../shared/services";

interface IbodyProps extends Omit<Usuario, 'id' | 'nome_completo'>{}

export const signInValidation = validation ((getSchema) =>({
  body:getSchema<IbodyProps>(yup.object().shape({
    email:yup.string().required().email().min(5),
    senha:yup.string().required().min(6),
  }))
}))

export const signIn = async (req: Request<{}, {}, IbodyProps>, res: Response)=>{
  const {email,senha} = req.body;

  const result = await UsuariosProvider.getByEmail(email);

  if(result instanceof Error){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros:{
        default: 'Email ou senha são inválidos',
      }
    });
  }

  const senhaValida = await bcrypt.compare(senha, result.senha);
  if(!senhaValida){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros:{
        default: 'Senha inválida',
      }
    });
  }
  else{
    const accessToken = JWTservice.sign({ uid: result.id });
    if(accessToken === 'JWT_SECRET não foi encontrado'){
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        erros:{
          default: 'Erro ao gerar o token de acesso',
        }
      });
    }
    return res.status (StatusCodes.OK).json({accessToken})
  }
}