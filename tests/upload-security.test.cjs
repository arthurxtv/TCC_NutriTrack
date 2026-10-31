const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { uploadImagem, MAX_IMAGEM_BYTES } = require('../build/server/shared/middlewares/uploadImagem');

const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
const webp = Buffer.from('UklGRiIAAABXRUJQVlA4IBYAAAAwAQCdASoBAAEADsD+JaQAA3AAAAAA', 'base64');
const jpeg = Buffer.from('/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAgGBgcGBQgHBwcJCQgKDBQNDAsLDBkSEw8UHRofHh0aHBwgJC4nICIsIxwcKDcpLDAxNDQ0Hyc5PTgyPC4zNDL/2wBDAQkJCQwLDBgNDRgyIRwhMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjIyMjL/wAARCAABAAEDASIAAhEBAxEB/8QAHwAAAQUBAQEBAQEAAAAAAAAAAAECAwQFBgcICQoL/8QAtRAAAgEDAwIEAwUFBAQAAAF9AQIDAAQRBRIhMUEGE1FhByJxFDKBkaEII0KxwRVS0fAkM2JyggkKFhcYGRolJicoKSo0NTY3ODk6Q0RFRkdISUpTVFVWV1hZWmNkZWZnaGlqc3R1dnd4eXqDhIWGh4iJipKTlJWWl5iZmqKjpKWmp6ipqrKztLW2t7i5usLDxMXGx8jJytLT1NXW19jZ2uHi4+Tl5ufo6erx8vP09fb3+Pn6/8QAHwEAAwEBAQEBAQEBAQAAAAAAAAECAwQFBgcICQoL/8QAtREAAgECBAQDBAcFBAQAAQJ3AAECAxEEBSExBhJBUQdhcRMiMoEIFEKRobHBCSMzUvAVYnLRChYkNOEl8RcYGRomJygpKjU2Nzg5OkNERUZHSElKU1RVVldYWVpjZGVmZ2hpanN0dXZ3eHl6goOEhYaHiImKkpOUlZaXmJmaoqOkpaanqKmqsrO0tba3uLm6wsPExcbHyMnK0tPU1dbX2Nna4uPk5ebn6Onq8vP09fb3+Pn6/9oADAMBAAIRAxEAPwD3+iiigD//2Q==', 'base64');

test('upload de fotos limita recursos e valida o formato antes do controller', { timeout: 15000 }, async (t) => {
  const app = express();
  let chamadas = 0;
  app.post('/foto', uploadImagem, (req, res) => {
    chamadas += 1;
    res.json({ tipo: req.file.mimetype, tamanho: req.file.size, nomeRefeicao: req.body.nomeRefeicao });
  });
  const server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  const url = `http://127.0.0.1:${server.address().port}/foto`;
  const form = (dados = png, tipo = 'image/png', campo = 'imagem') => {
    const body = new FormData();
    body.append(campo, new Blob([dados], { type: tipo }), 'foto');
    body.append('nomeRefeicao', 'Almoço');
    return body;
  };
  const rejeitar = async (body, status) => {
    const antes = chamadas;
    const resposta = await fetch(url, { method: 'POST', body });
    assert.equal(resposta.status, status);
    assert.match(resposta.headers.get('content-type'), /application\/json/);
    const dados = await resposta.json();
    assert.equal(typeof dados.erros.default, 'string');
    assert.doesNotMatch(JSON.stringify(dados), /MulterError|LIMIT_|stack|Unexpected|node_modules/);
    assert.equal(chamadas, antes, 'Uma foto rejeitada não pode chegar à análise ou ao banco.');
  };
  try {
    await t.test('aceita JPEG, PNG e WebP cujas assinaturas correspondem ao MIME declarado', async () => {
      for (const [dados, tipo] of [[jpeg, 'image/jpeg'], [png, 'image/png'], [webp, 'image/webp']]) {
        const resposta = await fetch(url, { method: 'POST', body: form(dados, tipo) });
        assert.equal(resposta.status, 200);
        assert.deepEqual(await resposta.json(), { tipo, tamanho: dados.length, nomeRefeicao: 'Almoço' });
      }
    });

    await t.test('não confia no MIME: rejeita texto, assinatura truncada e formato diferente', async () => {
      await rejeitar(form(Buffer.from('<script>alert(1)</script>'), 'image/jpeg'), 415);
      await rejeitar(form(Buffer.alloc(0), 'image/png'), 415);
      await rejeitar(form(png.subarray(0, 8), 'image/png'), 415);
      await rejeitar(form(png, 'image/jpeg'), 415);
      await rejeitar(form(webp, 'image/png'), 415);
      await rejeitar(form(png, 'application/octet-stream'), 415);
      await rejeitar(form(Buffer.from('GIF89a'), 'image/gif'), 415);
    });

    await t.test('limita a foto a 8 MiB e devolve 413 sem expor o parser', async () => {
      const fotoGrande = Buffer.alloc(MAX_IMAGEM_BYTES + 1);
      png.copy(fotoGrande);
      await rejeitar(form(fotoGrande), 413);
    });

    await t.test('rejeita arquivos adicionais, campo de arquivo incorreto e campos extras', async () => {
      const duasFotos = form();
      duasFotos.append('imagem', new Blob([png], { type: 'image/png' }), 'outra.png');
      await rejeitar(duasFotos, 400);
      await rejeitar(form(png, 'image/png', 'anexo'), 400);
      const camposExtras = form();
      camposExtras.append('outro', 'não permitido');
      await rejeitar(camposExtras, 400);
      const campoGrande = new FormData();
      campoGrande.append('imagem', new Blob([png], { type: 'image/png' }), 'foto.png');
      campoGrande.append('nomeRefeicao', 'a'.repeat(1025));
      await rejeitar(campoGrande, 400);
    });

    await t.test('devolve erro JSON seguro para multipart malformado e arquivo ausente', async () => {
      const antes = chamadas;
      const resposta = await fetch(url, {
        method: 'POST', headers: { 'Content-Type': 'multipart/form-data; boundary=teste' },
        body: '--teste\r\nContent-Disposition: form-data; name="imagem"; filename="a.png"\r\nContent-Type: image/png\r\n\r\ncorpo sem fechamento',
      });
      assert.equal(resposta.status, 400);
      const dados = await resposta.json();
      assert.doesNotMatch(JSON.stringify(dados), /Unexpected|stack|node_modules/);
      assert.equal(chamadas, antes);
      const semFoto = new FormData();
      semFoto.append('nomeRefeicao', 'Almoço');
      await rejeitar(semFoto, 400);
    });
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
