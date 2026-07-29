import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as nodemailer from "nodemailer";
import * as yup from 'yup';
import { UsuariosProvider } from "../../database/providers/usuarios";
import { Usuario } from "../../database/types/Usuario";
import { validation } from "../../shared/middlewares";

interface IbodyProps extends Omit<Usuario, 'id' | 'nome_completo' | 'senha'>{}

export const forgot_PasswordValidation  = validation ((getSchema) =>({
  body:getSchema<IbodyProps>(yup.object().shape({
    email:yup.string().required().email().min(5)
  }))
}))

const transported = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT),
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS
  }
})

export const forgot_password = async (req: Request<{}, {}, IbodyProps>, res: Response)=>{
  const {email} = req.body;

  const result = await UsuariosProvider.getByEmail(email);

  if(result instanceof Error){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros:{
        default: 'Email inválido',
      }
    });
  }

  try {
  await transported.sendMail({
    from: "Equipe NutriTrack <NutriTrack@gmail.com>",
    to: email,
    subject: "Recuperação de senha",
    text: "Redefina sua senha"
  })
  return res.status(StatusCodes.OK).json("Email enviado com sucesso");
  } catch (error) {
    console.log(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros:{
        default : "Erro ao enviar o email",
      }
    });
  }
}