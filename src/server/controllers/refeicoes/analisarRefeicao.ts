import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { RefeicoesProvider } from "../../database/providers/refeicoes/Index";
import { UsuariosProvider } from "../../database/providers/usuarios";
import { ItemRefeicao } from "../../database/types/Refeicao";
import {
  analisarImagemRefeicao,
  enviarNotificacao,
} from "../../shared/services";

export const analisarRefeicao = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      erros: { default: "Nenhuma imagem enviada" },
    });
  }

  const { nomeRefeicao } = req.body;
  const usuario_id = req.usuarioId;

  if (!nomeRefeicao) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      erros: { default: "Nome da refeição é obrigatório" },
    });
  }

  if (!usuario_id) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: "Não autenticado" },
    });
  }

  try {
    const totalCaloriasAntes = await RefeicoesProvider.somarCaloriasDoDia(
      Number(usuario_id),
    );

    const imagemBase64 = req.file.buffer.toString("base64");
    const mimeType = req.file.mimetype;
    const analise = await analisarImagemRefeicao(imagemBase64, mimeType);

    console.log("Análise recebida:", JSON.stringify(analise, null, 2));

    const itens: ItemRefeicao[] = analise.alimentos.map((alimento) => ({
      nome: alimento.nome,
      quantidade_estimada: alimento.quantidade_estimada,
      calorias: alimento.calorias,
      proteinas: alimento.proteina_g,
      carboidratos: alimento.carboidrato_g,
      gorduras: alimento.gordura_g,
    }));

    console.log("Itens mapeados:", itens);

    const resultado = await RefeicoesProvider.createRefeicao({
      id_usuario: usuario_id,
      nomeRefeicao,
      total_calorias: analise.total_calorias,
      total_proteinas: analise.total_proteina_g,
      total_carboidratos: analise.total_carboidrato_g,
      total_gorduras: analise.total_gordura_g,
      itens,
    });

    if (resultado instanceof Error) {
      return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
        erros: { default: resultado.message },
      });
    }

    await enviarNotificacao({
      usuario_id: Number(usuario_id),
      titulo: "Refeição registrada! 🍽️",
      mensagem: `${nomeRefeicao} adicionada com ${Math.round(analise.total_calorias)} kcal.`,
      tipo: "feedback",
    });

    const totalCaloriasDepois = totalCaloriasAntes + analise.total_calorias;
    const perfil = await UsuariosProvider.buscarPerfil(Number(usuario_id));

    if (!(perfil instanceof Error) && perfil.meta_calorica) {
      const cruzouAMetaAgora =
        totalCaloriasAntes < perfil.meta_calorica &&
        totalCaloriasDepois >= perfil.meta_calorica;

      if (cruzouAMetaAgora) {
        await enviarNotificacao({
          usuario_id: Number(usuario_id),
          titulo: "Meta atingida! 🎯",
          mensagem: `Você atingiu sua meta de ${Math.round(perfil.meta_calorica)} kcal hoje.`,
          tipo: "meta",
        });
      }
    }

    return res.status(StatusCodes.OK).json(resultado);
  } catch (error) {
    console.error(error);
    return res.status(StatusCodes.INTERNAL_SERVER_ERROR).json({
      erros: { default: "Erro ao analisar imagem" },
    });
  }
};
