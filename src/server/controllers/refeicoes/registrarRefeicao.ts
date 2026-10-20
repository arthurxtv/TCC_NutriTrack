import { Request, Response } from 'express';
import * as yup from 'yup';
import { RefeicoesProvider } from '../../database/providers/refeicoes/Index';

const nutriente = () => yup.number().strict().required().min(0).max(999999.99);
export const refeicaoManualSchema = yup
  .object({
    nomeRefeicao: yup.string().strict().trim().required().min(4).max(255),
    itens: yup
      .array()
      .of(
        yup
          .object({
            nome: yup.string().strict().trim().required().max(255),
            quantidade_estimada: yup
              .string()
              .strict()
              .trim()
              .required()
              .max(255),
            calorias: nutriente(),
            proteinas: nutriente(),
            carboidratos: nutriente(),
            gorduras: nutriente(),
          })
          .noUnknown(true),
      )
      .required()
      .min(1)
      .max(50),
  })
  .noUnknown(true);

export const registrarRefeicao = async (req: Request, res: Response) => {
  if (!req.usuarioId) {
    return res.status(401).json({ erros: { default: 'Não autenticado' } });
  }
  try {
    const dados = await refeicaoManualSchema.validate(req.body, {
      abortEarly: false,
      strict: true,
    });
    const itens = dados.itens.map((item) => ({
      ...item,
      calorias: Math.round(item.calorias * 100) / 100,
      proteinas: Math.round(item.proteinas * 100) / 100,
      carboidratos: Math.round(item.carboidratos * 100) / 100,
      gorduras: Math.round(item.gorduras * 100) / 100,
    }));
    const total = (
      campo: 'calorias' | 'proteinas' | 'carboidratos' | 'gorduras',
    ) =>
      Math.round(itens.reduce((soma, item) => soma + item[campo], 0) * 100) /
      100;
    const totais = {
      total_calorias: total('calorias'),
      total_proteinas: total('proteinas'),
      total_carboidratos: total('carboidratos'),
      total_gorduras: total('gorduras'),
    };
    if (Object.values(totais).some((valor) => valor > 999999.99)) {
      return res
        .status(400)
        .json({
          erros: { default: 'Totais da refeição acima do limite permitido.' },
        });
    }
    const resultado = await RefeicoesProvider.createRefeicao({
      id_usuario: req.usuarioId,
      nomeRefeicao: dados.nomeRefeicao,
      itens,
      ...totais,
    });
    if (resultado instanceof Error) {
      return res.status(500).json({ erros: { default: resultado.message } });
    }
    return res.status(201).json(resultado);
  } catch (erro) {
    if (erro instanceof yup.ValidationError) {
      return res
        .status(400)
        .json({
          erros: {
            default:
              'Confira o nome, a quantidade e os nutrientes de todos os alimentos.',
          },
        });
    }
    console.error('Erro ao registrar refeição manual');
    return res
      .status(500)
      .json({ erros: { default: 'Não foi possível registrar a refeição.' } });
  }
};
