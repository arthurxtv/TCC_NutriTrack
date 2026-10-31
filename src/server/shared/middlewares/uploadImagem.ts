import type { RequestHandler } from 'express';
import multer from 'multer';

export const MAX_IMAGEM_BYTES = 8 * 1024 * 1024;
const tiposPermitidos = new Set(['image/jpeg', 'image/png', 'image/webp']);

class FormatoImagemInvalido extends Error {}

const receberImagem = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: MAX_IMAGEM_BYTES,
    files: 1,
    fields: 1,
    parts: 3,
    fieldNameSize: 100,
    fieldSize: 1024,
  },
  fileFilter: (_req, arquivo, concluir) => {
    if (!tiposPermitidos.has(arquivo.mimetype)) return concluir(new FormatoImagemInvalido());
    concluir(null, true);
  },
}).single('imagem');

function tipoPelaAssinatura(buffer: Buffer): string | undefined {
  if (buffer.length >= 4 && buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) {
    return 'image/jpeg';
  }
  if (buffer.length >= 24
      && buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
      && buffer.readUInt32BE(8) === 13 && buffer.toString('ascii', 12, 16) === 'IHDR'
      && buffer.readUInt32BE(16) > 0 && buffer.readUInt32BE(20) > 0) {
    return 'image/png';
  }
  if (buffer.length >= 20 && buffer.toString('ascii', 0, 4) === 'RIFF'
      && buffer.readUInt32LE(4) === buffer.length - 8
      && buffer.toString('ascii', 8, 12) === 'WEBP'
      && ['VP8 ', 'VP8L', 'VP8X'].includes(buffer.toString('ascii', 12, 16))) {
    return 'image/webp';
  }
  return undefined;
}

export const uploadImagem: RequestHandler = (req, res, next) => {
  receberImagem(req, res, (erro: unknown) => {
    if (erro) {
      if (erro instanceof multer.MulterError && erro.code === 'LIMIT_FILE_SIZE') {
        return res.status(413).json({ erros: { default: 'A foto deve ter no máximo 8 MB.' } });
      }
      if (erro instanceof FormatoImagemInvalido) {
        return res.status(415).json({ erros: { default: 'Envie uma foto em JPEG, PNG ou WebP.' } });
      }
      return res.status(400).json({
        erros: { default: 'Não foi possível receber a foto. Envie uma imagem e o nome da refeição.' },
      });
    }
    if (!req.file) {
      return res.status(400).json({ erros: { default: 'Nenhuma imagem enviada.' } });
    }
    if (tipoPelaAssinatura(req.file.buffer) !== req.file.mimetype) {
      delete req.file;
      return res.status(415).json({ erros: { default: 'O conteúdo da foto deve corresponder a JPEG, PNG ou WebP.' } });
    }
    return next();
  });
};
