/// <reference path= "../../database/types/index.d.ts" />

import { RequestHandler } from "express";
import { StatusCodes } from "http-status-codes";
import { JWTservice } from "../services";

export const autenticacao : RequestHandler = async(req, res, next) => {
  const { authorization } = req.headers;
  console.log(req.headers);
  if(!authorization){
    return res.status(StatusCodes.UNAUTHORIZED).json({
      errors : {default : "Não autenticado"}
    })
  }

  const [type, token] = authorization.split(' ');

  if(type !== 'Bearer'){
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
  console.log(jwtData);
  req.usuarioId = Number(jwtData.uid);
  return next();
}