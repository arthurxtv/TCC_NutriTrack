const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');
const yup = require('yup');

const arquivoServico = path.join(__dirname, '../src/server/shared/services/geminiServices.ts');
const codigoServico = ts.transpileModule(fs.readFileSync(arquivoServico, 'utf8'), {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2020 },
}).outputText;

function carregarServico(respostas, { ClasseSDK, env = {} } = {}) {
  const chamadas = [];
  const construtores = [];
  class GoogleGenAIFalso {
    constructor(opcoes) {
      construtores.push(opcoes);
      this.models = {
        generateContent: async (requisicao) => {
          const indice = chamadas.push(requisicao) - 1;
          assert.ok(indice < respostas.length, 'A análise não deve repetir chamadas nem usar fallback.');
          let resposta = respostas[indice];
          if (typeof resposta === 'function') resposta = await resposta(requisicao);
          if (resposta instanceof Error) throw resposta;
          return { text: typeof resposta === 'string' ? resposta : JSON.stringify(resposta) };
        },
      };
    }
  }
  const exports = {};
  vm.runInNewContext(codigoServico, {
    exports,
    process: { env: { GEMINI_API_KEY: 'chave-exclusiva-do-teste-sem-acesso-externo', ...env } },
    require(nome) {
      if (nome === '@google/genai') return { GoogleGenAI: ClasseSDK || GoogleGenAIFalso };
      if (nome === 'yup') return yup;
      throw new Error(`Módulo externo inesperado: ${nome}`);
    },
  }, { filename: arquivoServico });
  return { ...exports, chamadas, construtores };
}

const simples = (valor) => JSON.parse(JSON.stringify(valor));
const foto = ['imagem-base64-de-teste', 'image/jpeg'];

function deteccaoPadrao() {
  return {
    alimentos: [
      { nome: 'Arroz branco cozido', evidencia_visual: 'Grãos brancos separados no lado esquerdo.' },
      { nome: 'Feijão carioca cozido', evidencia_visual: 'Grãos marrons com caldo ao lado do arroz.' },
    ],
    nao_identificados: [],
  };
}

function estimativa(id, alteracoes = {}) {
  return {
    id,
    estado: 'estimado',
    quantidade_g: 100,
    nutrientes: { calorias: 130, proteina_g: 2.5, carboidrato_g: 28, gordura_g: 0.2 },
    ...alteracoes,
  };
}

function estimativasPadrao() {
  return { estimativas: [estimativa(1), estimativa(2)] };
}

function erroComCodigo(codigo) {
  return (erro) => {
    assert.equal(erro.name, 'ErroAnaliseRefeicao');
    assert.equal(erro.codigo, codigo);
    assert.equal(typeof erro.message, 'string');
    return true;
  };
}

test('análise usa duas etapas com a mesma imagem, JSON Schema e nenhuma repetição automática', async () => {
  const controller = new AbortController();
  const servico = carregarServico([deteccaoPadrao(), estimativasPadrao()]);
  await servico.analisarImagemRefeicao(...foto, { signal: controller.signal });
  assert.equal(servico.construtores.length, 1);
  assert.deepEqual(simples(servico.construtores[0]), {
    apiKey: 'chave-exclusiva-do-teste-sem-acesso-externo',
  });
  assert.equal(servico.chamadas.length, 2);
  for (const chamada of servico.chamadas) {
    assert.equal(chamada.model, 'gemini-3.5-flash-lite');
    assert.equal(chamada.config.responseMimeType, 'application/json');
    assert.equal(chamada.config.httpOptions?.retryOptions, undefined);
    assert.equal(chamada.config.abortSignal, controller.signal);
    assert.equal(chamada.config.responseJsonSchema.additionalProperties, false);
    assert.deepEqual(simples(chamada.contents[0].parts[1]), {
      inlineData: { mimeType: foto[1], data: foto[0] },
    });
  }
  assert.equal(servico.chamadas[0].contents[0].parts[1], servico.chamadas[1].contents[0].parts[1]);
  assert.deepEqual(simples(servico.chamadas[0].config.responseJsonSchema.required), ['alimentos', 'nao_identificados']);
  const schemaFinal = servico.chamadas[1].config.responseJsonSchema.properties.estimativas;
  assert.equal(schemaFinal.minItems, 2);
  assert.equal(schemaFinal.maxItems, 2);
  assert.deepEqual(simples(schemaFinal.items.properties.id.enum), [1, 2]);
  assert.equal(schemaFinal.items.additionalProperties, false);
});

test('modelo configurado é o mesmo nas duas etapas, com padrão estável e sem fallback', async (t) => {
  for (const [configurado, esperado] of [
    [undefined, 'gemini-3.5-flash-lite'],
    ['', 'gemini-3.5-flash-lite'],
    ['   ', 'gemini-3.5-flash-lite'],
    [' gemini-2.5-pro ', 'gemini-2.5-pro'],
    ['gemini-3.5-flash', 'gemini-3.5-flash'],
  ]) {
    await t.test(configurado === undefined ? 'variável ausente' : `configuração ${JSON.stringify(configurado)}`, async () => {
      const servico = carregarServico([deteccaoPadrao(), estimativasPadrao()], {
        env: { GEMINI_MODEL: configurado },
      });
      assert.equal(servico.MODELO_GEMINI, esperado);
      await servico.analisarImagemRefeicao(...foto);
      assert.deepEqual(servico.chamadas.map((chamada) => chamada.model), [esperado, esperado]);
    });
  }
});

test('IDs são atribuídos pelo servidor; reordenar estimativas não troca nomes, porções ou nutrientes', async () => {
  const deteccao = deteccaoPadrao();
  const servico = carregarServico([
    deteccao,
    { estimativas: [
      estimativa(2, {
        quantidade_g: 80.344,
        nutrientes: { calorias: 76.005, proteina_g: 5.215, carboidrato_g: 13.605, gordura_g: 0.555 },
      }),
      estimativa(1, {
        quantidade_g: 100.005,
        nutrientes: { calorias: 130.005, proteina_g: 2.345, carboidrato_g: 27.005, gordura_g: 0.125 },
      }),
    ] },
  ]);
  const resultado = simples(await servico.analisarImagemRefeicao(...foto));
  const textoEtapa2 = servico.chamadas[1].contents[0].parts[0].text;
  const listaServidor = JSON.parse(textoEtapa2.match(/\[\{[\s\S]*\}\]/)[0]);
  assert.deepEqual(listaServidor, deteccao.alimentos.map((item, indice) => ({ id: indice + 1, ...item })));
  assert.deepEqual(resultado.alimentos, [
    { nome: deteccao.alimentos[0].nome, quantidade_estimada: '100,01 g', calorias: 130.01, proteina_g: 2.35, carboidrato_g: 27.01, gordura_g: 0.13 },
    { nome: deteccao.alimentos[1].nome, quantidade_estimada: '80,34 g', calorias: 76.01, proteina_g: 5.22, carboidrato_g: 13.61, gordura_g: 0.56 },
  ]);
  assert.equal(resultado.total_calorias, 206.02);
  assert.equal(resultado.total_proteina_g, 7.57);
  assert.equal(resultado.total_carboidrato_g, 40.62);
  assert.equal(resultado.total_gordura_g, 0.69);
  assert.deepEqual(resultado.avisos, ['Os valores nutricionais são estimativas dos alimentos identificados na foto.']);
});

test('validação nutricional rejeita números inválidos e campos adicionais em qualquer nível', async (t) => {
  const casos = [
    ['nutriente negativo', (r) => { r.estimativas[0].nutrientes.calorias = -1; }],
    ['nutriente numérico em string', (r) => { r.estimativas[0].nutrientes.proteina_g = '2.5'; }],
    ['nutriente ausente', (r) => { delete r.estimativas[0].nutrientes.carboidrato_g; }],
    ['nutriente acima do limite', (r) => { r.estimativas[0].nutrientes.gordura_g = 1000000; }],
    ['campo adicional na raiz', (r) => { r.total_calorias = 1; }],
    ['nome adicional no item', (r) => { r.estimativas[0].nome = 'Outro alimento'; }],
    ['campo adicional nos nutrientes', (r) => { r.estimativas[0].nutrientes.fibras_g = 1; }],
    ['quantidade zero', (r) => { r.estimativas[0].quantidade_g = 0; }],
    ['quantidade negativa', (r) => { r.estimativas[0].quantidade_g = -1; }],
    ['quantidade acima do limite', (r) => { r.estimativas[0].quantidade_g = 50001; }],
    ['quantidade em string', (r) => { r.estimativas[0].quantidade_g = '100'; }],
    ['quantidade ausente', (r) => { delete r.estimativas[0].quantidade_g; }],
    ['quantidade nula no estado estimado', (r) => { r.estimativas[0].quantidade_g = null; }],
    ['nutrientes nulos no estado estimado', (r) => { r.estimativas[0].nutrientes = null; }],
    ['nutrientes ausentes', (r) => { delete r.estimativas[0].nutrientes; }],
    ['totais acima do limite após somar itens válidos', (r) => { r.estimativas.forEach((item) => { item.nutrientes.calorias = 999999.99; }); }],
  ];
  for (const [nome, alterar] of casos) {
    await t.test(nome, async () => {
      const resposta = estimativasPadrao();
      alterar(resposta);
      const servico = carregarServico([deteccaoPadrao(), resposta]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
      assert.equal(servico.chamadas.length, 2);
    });
  }
  await t.test('número JSON que transborda para Infinity', async () => {
    const resposta = JSON.stringify(estimativasPadrao()).replace('"calorias":130', '"calorias":1e400');
    const servico = carregarServico([deteccaoPadrao(), resposta]);
    await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
  });
  await t.test('NaN não é convertido em um nutriente válido', async () => {
    const resposta = JSON.stringify(estimativasPadrao()).replace('"calorias":130', '"calorias":NaN');
    const servico = carregarServico([deteccaoPadrao(), resposta]);
    await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
  });
});

test('a segunda etapa exige todos os IDs fixados, uma vez cada, sem acréscimos', async (t) => {
  const casos = [
    ['ID repetido', [estimativa(1), estimativa(1)]],
    ['ID ausente', [estimativa(1)]],
    ['ID desconhecido substitui alimento', [estimativa(1), estimativa(3)]],
    ['ID adicional', [estimativa(1), estimativa(2), estimativa(3)]],
    ['lista vazia', []],
    ['ID em string', [estimativa('1'), estimativa(2)]],
    ['ID fracionário', [estimativa(1.5), estimativa(2)]],
    ['ID zero', [estimativa(0), estimativa(2)]],
  ];
  for (const [nome, estimativas] of casos) {
    await t.test(nome, async () => {
      const servico = carregarServico([deteccaoPadrao(), { estimativas }]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
      assert.equal(servico.chamadas.length, 2);
    });
  }
});

test('um alimento sem estimativa impede concluir a refeição, sem preencher desconhecidos com zero', async () => {
  const servico = carregarServico([
    deteccaoPadrao(),
    { estimativas: [estimativa(1), estimativa(2, { estado: 'indisponivel', quantidade_g: null, nutrientes: null })] },
  ]);
  await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('ESTIMATIVA_INDISPONIVEL'));
  assert.equal(servico.chamadas.length, 2);
});

test('estado indisponível não aceita porção ou nutrientes preenchidos', async () => {
  const servico = carregarServico([
    deteccaoPadrao(),
    { estimativas: [estimativa(1), estimativa(2, { estado: 'indisponivel' })] },
  ]);
  await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
});

test('zero explícito é preservado como valor numérico sem substituir campos desconhecidos', async () => {
  const resposta = estimativasPadrao();
  resposta.estimativas[0].nutrientes = { calorias: 0, proteina_g: 0, carboidrato_g: 0, gordura_g: 0 };
  const servico = carregarServico([deteccaoPadrao(), resposta]);
  const resultado = await servico.analisarImagemRefeicao(...foto);
  assert.equal(resultado.alimentos[0].calorias, 0);
  assert.equal(resultado.total_calorias, 130);
});

test('imagem sem alimento identificável encerra antes da etapa nutricional', async (t) => {
  for (const nao_identificados of [[], [{ regiao: 'Centro do prato', motivo: 'Imagem sem foco.' }]]) {
    await t.test(nao_identificados.length ? 'somente região desconhecida' : 'nenhum alimento', async () => {
      const servico = carregarServico([{ alimentos: [], nao_identificados }]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('IMAGEM_INCONCLUSIVA'));
      assert.equal(servico.chamadas.length, 1);
    });
  }
});

test('alimentos conhecidos podem ser analisados com aviso explícito sobre as regiões não identificadas', async () => {
  const deteccao = deteccaoPadrao();
  deteccao.nao_identificados = [{ regiao: 'Canto superior', motivo: 'Parte do prato está encoberta.' }];
  const servico = carregarServico([deteccao, estimativasPadrao()]);
  const resultado = simples(await servico.analisarImagemRefeicao(...foto));
  assert.equal(resultado.alimentos.length, 2);
  assert.equal(resultado.total_calorias, 260);
  assert.deepEqual(resultado.avisos, [
    'Os valores nutricionais são estimativas dos alimentos identificados na foto.',
    'Há alimentos não identificados na foto. Eles não foram incluídos nos valores desta refeição.',
    'Não identificado em Canto superior: Parte do prato está encoberta.',
  ]);
});

test('primeira etapa malformada ou com campos adicionais nunca dispara a segunda', async (t) => {
  const casos = [
    ['JSON incompleto', '{"alimentos":'],
    ['bloco Markdown', '```json\n' + JSON.stringify(deteccaoPadrao()) + '\n```'],
    ['texto antes do JSON', 'Aqui está a análise: ' + JSON.stringify(deteccaoPadrao())],
    ['resposta vazia', ''],
    ['resposta longa demais', ' '.repeat(64001)],
    ['campo adicional na raiz', { ...deteccaoPadrao(), confianca: 1 }],
    ['ID fornecido pelo modelo', { alimentos: [{ ...deteccaoPadrao().alimentos[0], id: 99 }], nao_identificados: [] }],
    ['nome sem evidência', { alimentos: [{ nome: 'Arroz' }], nao_identificados: [] }],
    ['região sem motivo', { alimentos: deteccaoPadrao().alimentos, nao_identificados: [{ regiao: 'Centro' }] }],
    ['lista de regiões ausente', { alimentos: deteccaoPadrao().alimentos }],
    ['itens acima do limite', { alimentos: Array.from({ length: 26 }, (_, i) => ({ nome: `Alimento ${i}`, evidencia_visual: 'Item visível.' })), nao_identificados: [] }],
  ];
  for (const [nome, resposta] of casos) {
    await t.test(nome, async () => {
      const servico = carregarServico([resposta]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
      assert.equal(servico.chamadas.length, 1);
    });
  }
});

test('nomes duplicados ou rótulos de hipótese não se tornam alimentos finais', async (t) => {
  const pares = [
    ['Arroz', 'ARROZ'],
    ['Arroz branco', 'Arroz  branco'],
    ['Arroz', 'Ａｒｒｏｚ'],
  ];
  for (const nomes of pares) {
    await t.test(`duplicação normalizada: ${nomes.join(' / ')}`, async () => {
      const servico = carregarServico([{ alimentos: nomes.map((nome) => ({ nome, evidencia_visual: 'Grãos visíveis.' })), nao_identificados: [] }]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
      assert.equal(servico.chamadas.length, 1);
    });
  }
  for (const nome of ['Possível arroz', 'Talvez peixe', 'Frango ou peixe', 'Alimento não identificado', 'Arroz desconhecido', 'Provavelmente feijão']) {
    await t.test(`hipótese: ${nome}`, async () => {
      const servico = carregarServico([{ alimentos: [{ nome, evidencia_visual: 'Forma insuficiente para determinar o alimento.' }], nao_identificados: [] }]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), erroComCodigo('RESPOSTA_IA_INVALIDA'));
      assert.equal(servico.chamadas.length, 1);
    });
  }
});

test('cancelamento anterior à análise não chama o SDK', async () => {
  const controller = new AbortController();
  controller.abort();
  const servico = carregarServico([]);
  await assert.rejects(servico.analisarImagemRefeicao(...foto, { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(servico.chamadas.length, 0);
});

test('cancelamento entre as etapas impede solicitar nutrientes', async () => {
  const controller = new AbortController();
  const servico = carregarServico([(requisicao) => {
    assert.equal(requisicao.config.abortSignal, controller.signal);
    controller.abort();
    return deteccaoPadrao();
  }]);
  await assert.rejects(servico.analisarImagemRefeicao(...foto, { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(servico.chamadas.length, 1);
});

test('cancelamento durante a segunda etapa não retorna uma análise concluída', async () => {
  const controller = new AbortController();
  const servico = carregarServico([deteccaoPadrao(), (requisicao) => {
    assert.equal(requisicao.config.abortSignal, controller.signal);
    controller.abort();
    return estimativasPadrao();
  }]);
  await assert.rejects(servico.analisarImagemRefeicao(...foto, { signal: controller.signal }), { name: 'AbortError' });
  assert.equal(servico.chamadas.length, 2);
});

test('erro 429 do SDK preserva status, etapa e causa sem repetição ou fallback', async (t) => {
  for (const etapa of [1, 2]) {
    await t.test(`limite atingido na etapa ${etapa}`, async () => {
      const erroSDK = Object.assign(new Error('Limite de requisições no teste'), { status: 429, name: 'ApiError' });
      const servico = carregarServico(etapa === 1 ? [erroSDK] : [deteccaoPadrao(), erroSDK]);
      await assert.rejects(servico.analisarImagemRefeicao(...foto), (erro) => {
        assert.equal(erro.name, 'FalhaServicoGemini');
        assert.equal(erro.status, 429);
        assert.equal(erro.etapa, etapa === 1 ? 'deteccao' : 'nutricao');
        assert.equal(erro.cause, erroSDK);
        assert.doesNotMatch(erro.message, /Limite de requisições no teste/);
        return true;
      });
      assert.equal(servico.chamadas.length, etapa);
    });
  }
});

test('SDK real preserva erros HTTP sem retry e sem acessar um serviço externo', async (t) => {
  const { GoogleGenAI } = require('@google/genai');
  const fetchOriginal = global.fetch;
  class SDKLocal extends GoogleGenAI {
    constructor(opcoes) {
      super({ ...opcoes, vertexai: false, httpOptions: { ...opcoes.httpOptions, baseUrl: 'http://127.0.0.1:9' } });
    }
  }
  try {
    for (const status of [400, 401, 403, 404, 429, 500, 503, 504]) {
      await t.test(`HTTP ${status} faz uma única requisição e mantém o status de origem`, async () => {
        let chamadas = 0;
        global.fetch = async (url) => {
          chamadas++;
          assert.equal(new URL(String(url)).hostname, '127.0.0.1');
          return new Response(JSON.stringify({ error: { code: status, message: 'Erro simulado do serviço', status: 'SIMULATED' } }), {
            status, statusText: status === 429 ? 'Too Many Requests' : 'Simulated upstream error',
            headers: { 'Content-Type': 'application/json' },
          });
        };
        const servico = carregarServico([], { ClasseSDK: SDKLocal });
        await assert.rejects(servico.analisarImagemRefeicao(...foto), (erro) => {
          assert.equal(erro.name, 'FalhaServicoGemini');
          assert.equal(erro.etapa, 'deteccao');
          assert.equal(erro.status, status);
          assert.equal(erro.cause.name, 'ApiError');
          assert.equal(erro.cause.status, status);
          assert.doesNotMatch(erro.message, /Erro simulado do serviço/);
          return true;
        });
        assert.equal(chamadas, 1);
      });
    }
  } finally {
    global.fetch = fetchOriginal;
  }
});

test('SDK real usa o modelo configurado na URL e serializa JSON Schema nas duas etapas', async (t) => {
  const { GoogleGenAI } = require('@google/genai');
  const fetchOriginal = global.fetch;
  class SDKLocal extends GoogleGenAI {
    constructor(opcoes) {
      super({ ...opcoes, vertexai: false, httpOptions: { ...opcoes.httpOptions, baseUrl: 'http://127.0.0.1:9' } });
    }
  }
  try {
    for (const [configurado, esperado] of [[undefined, 'gemini-3.5-flash-lite'], [' gemini-2.5-pro ', 'gemini-2.5-pro']]) {
      await t.test(esperado, async () => {
        const corpos = [];
        const respostas = [deteccaoPadrao(), estimativasPadrao()];
        global.fetch = async (url, opcoes) => {
          assert.equal(new URL(String(url)).hostname, '127.0.0.1');
          assert.equal(new URL(String(url)).pathname, `/v1beta/models/${esperado}:generateContent`);
          const corpo = JSON.parse(opcoes.body);
          corpos.push(corpo);
          assert.equal(opcoes.method, 'POST');
          assert.equal(corpo.generationConfig.responseMimeType, 'application/json');
          assert.equal(corpo.generationConfig.responseJsonSchema.additionalProperties, false);
          assert.equal(corpo.generationConfig.httpOptions, undefined);
          assert.equal(corpo.generationConfig.abortSignal, undefined);
          assert.equal(corpo.httpOptions, undefined);
          assert.equal(corpo.retryOptions, undefined);
          assert.deepEqual(corpo.contents[0].parts[1], { inlineData: { mimeType: foto[1], data: foto[0] } });
          const resultado = respostas[corpos.length - 1];
          assert.ok(resultado, 'Não deve existir uma terceira requisição.');
          return new Response(JSON.stringify({ candidates: [{ content: { role: 'model', parts: [{ text: JSON.stringify(resultado) }] }, finishReason: 'STOP' }] }), {
            status: 200, headers: { 'Content-Type': 'application/json' },
          });
        };
        const servico = carregarServico([], { ClasseSDK: SDKLocal, env: { GEMINI_MODEL: configurado } });
        const resultado = await servico.analisarImagemRefeicao(...foto, { signal: new AbortController().signal });
        assert.equal(corpos.length, 2);
        assert.equal(resultado.total_calorias, 260);
        assert.deepEqual(corpos[1].generationConfig.responseJsonSchema.properties.estimativas.items.properties.id, { type: 'integer', enum: [1, 2] });
      });
    }
  } finally {
    global.fetch = fetchOriginal;
  }
});
