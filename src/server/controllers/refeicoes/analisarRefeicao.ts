import { Request, Response } from "express";
import { StatusCodes } from "http-status-codes";
import { randomUUID } from "node:crypto";
import { RefeicoesProvider } from "../../database/providers/refeicoes/Index";
import { UsuariosProvider } from "../../database/providers/usuarios";
import { ItemRefeicao } from "../../database/types/Refeicao";
import {
  analisarImagemRefeicao,
  ErroAnaliseRefeicao,
  FalhaServicoGemini,
  MODELO_GEMINI,
  enviarNotificacao,
} from "../../shared/services";
import { diagnosticarErroGemini } from "../../shared/services/geminiErrors";

export const analisarRefeicao = async (req: Request, res: Response) => {
  if (!req.file) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      erros: { default: "Nenhuma imagem enviada" },
    });
  }

  const { nomeRefeicao } = req.body;
  const usuario_id = req.usuarioId;

  if (typeof nomeRefeicao !== "string" || !nomeRefeicao.trim() || nomeRefeicao.trim().length > 255) {
    return res.status(StatusCodes.BAD_REQUEST).json({
      erros: { default: "Informe um nome de refeição com até 255 caracteres." },
    });
  }

  if (!usuario_id) {
    return res.status(StatusCodes.UNAUTHORIZED).json({
      erros: { default: "Não autenticado" },
    });
  }

  const referencia = randomUUID().slice(0, 8);
  const inicio = Date.now();
  let etapa: "analise" | "leitura_totais" | "persistencia" = "analise";
  const controle = new AbortController();
  const cancelar = () => controle.abort();
  const aoFechar = () => {
    if (!res.writableEnded) cancelar();
  };
  req.once("aborted", cancelar);
  res.once("close", aoFechar);
  if (req.aborted || res.destroyed) cancelar();

  try {
    const imagemBase64 = req.file.buffer.toString("base64");
    const mimeType = req.file.mimetype;
    const analise = await analisarImagemRefeicao(imagemBase64, mimeType, {
      signal: controle.signal,
    });
    if (controle.signal.aborted) return;

    etapa = "leitura_totais";
    const totalCaloriasAntes = await RefeicoesProvider.somarCaloriasDoDia(
      Number(usuario_id),
    );
    if (controle.signal.aborted) return;

    const itens: ItemRefeicao[] = analise.alimentos.map((alimento) => ({
      nome: alimento.nome,
      quantidade_estimada: alimento.quantidade_estimada,
      calorias: alimento.calorias,
      proteinas: alimento.proteina_g,
      carboidratos: alimento.carboidrato_g,
      gorduras: alimento.gordura_g,
    }));

    etapa = "persistencia";
    const resultado = await RefeicoesProvider.createRefeicao({
      id_usuario: usuario_id,
      nomeRefeicao: nomeRefeicao.trim(),
      total_calorias: analise.total_calorias,
      total_proteinas: analise.total_proteina_g,
      total_carboidratos: analise.total_carboidrato_g,
      total_gorduras: analise.total_gordura_g,
      itens,
    });

    if (resultado instanceof Error) {
      throw resultado;
    }

    try {
      await enviarNotificacao({
        usuario_id: Number(usuario_id),
        titulo: "Refeição registrada! 🍽️",
        mensagem: `${nomeRefeicao.trim()} adicionada com aproximadamente ${Math.round(analise.total_calorias)} kcal.`,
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
    } catch {
      console.warn("Refeição salva; não foi possível concluir suas notificações.");
    }

    if (controle.signal.aborted) return;
    return res.status(StatusCodes.OK).json({ ...resultado, avisos: analise.avisos });
  } catch (error) {
    if (controle.signal.aborted) return;
    if (error instanceof ErroAnaliseRefeicao) {
      const status = error.codigo === "RESPOSTA_IA_INVALIDA"
        ? StatusCodes.BAD_GATEWAY
        : StatusCodes.UNPROCESSABLE_ENTITY;
      console.warn("Análise de refeição não concluída.", JSON.stringify({
        referencia, etapa: "validacao", codigo: error.codigo, duracaoMs: Date.now() - inicio,
      }));
      return res.status(status).json({
        erros: { default: error.message, codigo: error.codigo, referencia },
      });
    }
    const diagnostico = etapa === "analise"
      ? diagnosticarErroGemini(error)
      : {
        codigo: etapa === "leitura_totais" ? "BANCO_LEITURA_FALHOU" : "BANCO_GRAVACAO_FALHOU",
        statusHttp: StatusCodes.INTERNAL_SERVER_ERROR,
        mensagem: "Não foi possível consultar ou salvar os dados da refeição. Tente novamente mais tarde.",
        statusOrigem: undefined,
        esperaSegundos: undefined,
        motivo: undefined,
      };
    console.error("Falha na análise da refeição.", JSON.stringify({
      referencia,
      etapa: error instanceof FalhaServicoGemini ? error.etapa : etapa,
      codigo: diagnostico.codigo,
      ...(etapa === "analise" ? { modelo: MODELO_GEMINI } : {}),
      statusOrigem: diagnostico.statusOrigem,
      motivo: diagnostico.motivo,
      duracaoMs: Date.now() - inicio,
    }));
    if (diagnostico.esperaSegundos) {
      res.setHeader("Retry-After", String(diagnostico.esperaSegundos));
    }
    return res.status(diagnostico.statusHttp).json({
      erros: { default: diagnostico.mensagem, codigo: diagnostico.codigo, referencia },
    });
  } finally {
    req.off("aborted", cancelar);
    res.off("close", aoFechar);
  }
};
