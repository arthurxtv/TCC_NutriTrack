/// <reference path= "../../database/types/index.d.ts" />

import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { JWTservice } from "../services";
import { SessaoService } from '../services/sessaoService';

export const autenticacao : RequestHandler = async(req, res, next) => {
  const { authorization } = req.headers;
  if(!authorization){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      errors : {default : "Não autenticado"}
    })
  }

  const [type, token, extra] = authorization.split(' ');

  if(type !== 'Bearer' || !token || extra !== undefined){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      errors : {default : "Não autenticado"}
    })
  }

  const jwtData = JWTservice.verify(token);

  if(jwtData === 'JWT_SECRET não foi encontrado'){
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      errors : {default : "Erro ao verificar o token"}
    })
  }
  else if(jwtData === 'Token inválido'){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      errors : {default : "Não autenticado"}
    })
  }
  try {
    if (!await SessaoService.validar(jwtData.uid, jwtData.authVersion!)) {
      return res.status(StatusCodes.UNAUTHORIZED).json({ errors: { default: 'Não autenticado' } });
    }
  } catch {
    return res.status(StatusCodes.SERVICE_UNAVAILABLE).json({ errors: { default: 'Não foi possível validar a sessão' } });
  }
  req.usuarioId = jwtData.uid;
  return next();
}
