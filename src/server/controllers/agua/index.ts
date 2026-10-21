import type { Request, Response } from 'express';
import * as yup from 'yup';
import { calcularHidratacao, normalizarDataNascimento } from '../../../shared/hidratacao';
import { AguaProvider } from '../../database/providers/agua';
import { UsuariosProvider } from '../../database/providers/usuarios';
import { erroHidratacaoIndisponivel } from '../../shared/services/hidratacaoSchema';

function dataValida(valor: unknown): valor is string {
  return typeof valor === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(valor)
    && normalizarDataNascimento(valor) === valor;
}

function dataPadrao(): string {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit',
  }).format(new Date());
}

export const registroAguaSchema = yup.object({
  quantidade_ml: yup.number().integer().min(1).max(10000).required(),
  data: yup.string().required().test('data-consumo', 'Informe uma data válida.', dataValida),
  origem: yup.mixed<'manual' | 'garrafa'>().oneOf(['manual', 'garrafa']).required(),
}).noUnknown(true);

async function listar(req: Request, res: Response) {
  if (Object.keys(req.query).some((chave) => chave !== 'data')) {
    return res.status(400).json({ erros: { default: 'Informe somente a data do consumo.' } });
  }
  const data = req.query.data === undefined ? dataPadrao() : req.query.data;
  if (!dataValida(data)) return res.status(400).json({ erros: { default: 'Informe uma data válida (AAAA-MM-DD).' } });
  const perfil = await UsuariosProvider.buscarPerfil(Number(req.usuarioId));
  if (perfil instanceof Error) return res.status(500).json({ erros: { default: perfil.message } });
  const registros = await AguaProvider.listar(Number(req.usuarioId), data);
  if (registros instanceof Error) return res.status(erroHidratacaoIndisponivel(registros) ? 503 : 500).json({ erros: { default: registros.message } });
  const calculo = perfil.peso && perfil.data_de_nascimento
    ? calcularHidratacao(perfil.peso, perfil.data_de_nascimento) : null;
  return res.json({
    data,
    total_ml: registros.reduce((total, registro) => total + Number(registro.quantidade_ml), 0),
    meta_agua_ml: calculo
      ? Math.max(Number(perfil.meta_agua_ml) || 0, calculo.minimoMl)
      : (Number(perfil.meta_agua_ml) || null),
    minimo_ml: calculo?.minimoMl ?? null,
    registros,
  });
}

async function registrar(req: Request, res: Response) {
  try {
    const dados = await registroAguaSchema.validate(req.body, { abortEarly: false, strict: true });
    const resultado = await AguaProvider.criar({
      id_usuario: Number(req.usuarioId),
      quantidade_ml: dados.quantidade_ml,
      data_consumo: dados.data,
      origem: dados.origem,
    });
    if (resultado instanceof Error) return res.status(erroHidratacaoIndisponivel(resultado) ? 503 : 500).json({ erros: { default: resultado.message } });
    return res.status(201).json(resultado);
  } catch (erro) {
    if (erro instanceof yup.ValidationError) {
      return res.status(400).json({ erros: { default: 'Informe um volume inteiro entre 1 e 10.000 ml, uma data válida e a origem do registro.' } });
    }
    return res.status(500).json({ erros: { default: 'Não foi possível registrar o consumo de água.' } });
  }
}

async function remover(req: Request, res: Response) {
  const id = Number(req.params.id);
  if (!Number.isSafeInteger(id) || id <= 0 || !/^\d+$/.test(String(req.params.id))) {
    return res.status(400).json({ erros: { default: 'Registro de água inválido.' } });
  }
  const resultado = await AguaProvider.remover(Number(req.usuarioId), id);
  if (resultado instanceof Error) return res.status(erroHidratacaoIndisponivel(resultado) ? 503 : 500).json({ erros: { default: resultado.message } });
  if (!resultado) return res.status(404).json({ erros: { default: 'Registro de água não encontrado.' } });
  return res.status(204).send();
}

export const AguaController = { listar, registrar, remover };
