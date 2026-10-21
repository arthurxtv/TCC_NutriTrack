const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  calcularHidratacao,
  normalizarDataNascimento,
} = require('../build/shared/hidratacao');

process.env.TZ = 'America/Sao_Paulo';
const hoje = new Date('2026-10-21T12:00:00-03:00');

test('hidratação aplica as faixas nas idades-limite, sem sobreposição aos 55 anos', () => {
  for (const [idade, mlPorKg] of [[0, 40], [17, 40], [18, 35], [55, 35], [56, 30], [65, 30], [66, 25], [90, 25]]) {
    assert.deepEqual(calcularHidratacao(70, `${2026 - idade}-10-21`, hoje), {
      idade,
      mlPorKg,
      minimoMl: 70 * mlPorKg,
    });
  }
});

test('hidratação troca de faixa no aniversário, e não apenas ao virar o ano', () => {
  assert.equal(calcularHidratacao(70, '2008-10-22', hoje).mlPorKg, 40);
  assert.equal(calcularHidratacao(70, '2008-10-21', hoje).mlPorKg, 35);
  assert.equal(calcularHidratacao(70, '1970-10-22', hoje).mlPorKg, 35);
  assert.equal(calcularHidratacao(70, '1970-10-21', hoje).mlPorKg, 30);
  assert.equal(calcularHidratacao(70, '1960-10-22', hoje).mlPorKg, 30);
  assert.equal(calcularHidratacao(70, '1960-10-21', hoje).mlPorKg, 25);
});

test('hidratação aceita peso decimal brasileiro e arredonda o mínimo para cima em ml', () => {
  assert.equal(calcularHidratacao('70,25', '2000-01-01', hoje).minimoMl, 2459);
  assert.equal(calcularHidratacao('70.25', '2000-01-01', hoje).minimoMl, 2459);
  assert.equal(calcularHidratacao(' 68,2 ', '2000-01-01', hoje).minimoMl, 2387);
  assert.equal(calcularHidratacao(68.2, '2000-01-01', hoje).minimoMl, 2387);
});

test('hidratação rejeita pesos inválidos e datas futuras ou inexistentes', () => {
  for (const peso of ['', ' ', '70kg', '70,2.5', '7e1', '-70', NaN, Infinity, 0, -1, 501, null, true]) {
    assert.equal(calcularHidratacao(peso, '2000-01-01', hoje), null);
  }
  for (const data of ['', '21/13/2000', '2026-10-22', '2001-02-29', '2000-04-31', '2000-01-01Tinvalid', '0000-01-01', new Date(NaN), null]) {
    assert.equal(calcularHidratacao(70, data, hoje), null);
  }
  assert.equal(calcularHidratacao(70, '2000-01-01', new Date(NaN)), null);
});

test('data de nascimento conserva o dia do calendário, incluindo Date UTC e ano bissexto', () => {
  assert.equal(normalizarDataNascimento('29/02/2000'), '2000-02-29');
  assert.equal(normalizarDataNascimento('2000-10-22T00:00:00.000Z'), '2000-10-22');
  assert.equal(normalizarDataNascimento(new Date('2000-10-22T00:00:00.000Z')), '2000-10-22');
  assert.equal(normalizarDataNascimento('29/02/1900'), null);
  assert.equal(calcularHidratacao(70, new Date('2000-10-22T00:00:00.000Z'), hoje).idade, 25);
  assert.equal(calcularHidratacao(70, '22/10/2000', hoje).idade, 25);
  assert.equal(calcularHidratacao(70, '2000-02-29', new Date('2026-02-28T12:00:00-03:00')).idade, 25);
  assert.equal(calcularHidratacao(70, '2000-02-29', new Date('2026-03-01T12:00:00-03:00')).idade, 26);
});
