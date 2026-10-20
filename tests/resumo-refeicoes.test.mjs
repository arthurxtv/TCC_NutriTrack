import { test } from 'node:test';
import assert from 'node:assert/strict';
import { resumoDoDia, percentual } from '../utils/resumoRefeicoes.js';

process.env.TZ = 'America/Sao_Paulo';
const refeicao = (id, criada_em, calorias = '130.4') => ({
  id,
  criada_em,
  total_calorias: calorias,
  total_proteinas: '2.5',
  total_carboidratos: '28',
  total_gorduras: '0.2',
});

test('Home inclui apenas o dia local, inclusive instantes em UTC após meia-noite', () => {
  const resultado = resumoDoDia(
    [
      refeicao(1, '2026-10-19T03:00:00Z'), // midnight local, included
      refeicao(2, '2026-10-20T02:59:59Z'), // 23:59 local, included
      refeicao(3, '2026-10-19T02:59:59Z'), // yesterday
      refeicao(4, '2026-10-20T03:00:00Z'), // tomorrow
      refeicao(5, 'invalid'),
    ],
    new Date('2026-10-19T20:00:00-03:00'),
  );
  assert.deepEqual(
    resultado.refeicoesDeHoje.map((r) => r.id),
    [1, 2],
  );
  assert.equal(resultado.caloriasAtuais, 261); // round after summing
  assert.equal(resultado.proteinasAtuais, 5);
});

test('refeições antigas ficam no histórico sem inflar o resumo de hoje', () => {
  assert.equal(
    resumoDoDia(
      [refeicao(1, '2026-10-16T12:00:00-03:00')],
      new Date('2026-10-19T20:00:00-03:00'),
    ).caloriasAtuais,
    0,
  );
});

test('barras permanecem entre 0 e 100, inclusive meta zero', () => {
  assert.equal(percentual(120, 100), 100);
  assert.equal(percentual(50, 200), 25);
  assert.equal(percentual(5, 0), 0);
});
