import { Request, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import * as yup from 'yup';
import { UsuariosProvider } from '../../database/providers/usuarios';
import { validation } from "../../shared/middlewares";
interface IQueryProps {
    dias: number
}

export const mediaValidation = validation((getSchema) => ({
    body: getSchema<IQueryProps>(yup.object().shape({
        dias: yup.number().required().oneOf([3, 7, 14, 20, 30]),
    }))
}));

export const mediaRefeicao = async (req: Request<{}, {}, IQueryProps>, res: Response) => {
    const { dias } = req.query;
    const id_usuario = req.usuarioId;

    if (!id_usuario) {
        return res.status(StatusCodes.UNAUTHORIZED).json({
            erros: { default: 'Não autenticado' }
        });
    }

    const resultado = await UsuariosProvider.mediaRefeicao(id_usuario, Number(dias));

    if (resultado instanceof Error) {
        return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
            erros: { default: resultado.message }
        });
    }

    return res.status(StatusCodes.OK).json(resultado);

}