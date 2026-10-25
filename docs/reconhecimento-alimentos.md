# Reconhecimento de alimentos por fotografia

## Fluxo

O modelo padrão é `gemini-3.5-flash-lite`, pelo SDK `@google/genai`. A variável
`GEMINI_MODEL` permite configurar outro modelo no servidor; as duas etapas usam
sempre o mesmo modelo, sem fallback automático. A análise usa duas chamadas
sequenciais, sem repetição automática:

1. **Detecção visual:** recebe a imagem e retorna alimentos identificáveis,
   descrições curtas de evidência visual e regiões não identificadas. Não pede
   porções ou nutrientes, não completa pratos típicos e permite uma lista vazia.
2. **Validação local:** valida a estrutura e atribui IDs aos alimentos aceitos.
3. **Estimativa nutricional:** recebe a mesma imagem e a lista fechada. Retorna
   apenas estimativas por ID, sem nomes novos. O servidor exige os mesmos IDs,
   sem extras, ausências ou duplicatas.
4. **Montagem:** o servidor usa os nomes da detecção, valida os valores e soma
   os nutrientes dos itens. Só então o controller inicia a gravação existente.

As respostas usam saída JSON estruturada e também passam por validação em
execução. A interface TypeScript e o schema enviado ao modelo não substituem a
validação local.

## Incerteza e erros

- Nenhum alimento identificado: resposta 422, sem segunda chamada nem gravação.
- Parte da foto não identificada: estima apenas os alimentos identificados e
  mostra um aviso de que os demais não foram contabilizados. Os valores não
  representam uma estimativa completa das regiões inconclusivas.
- Porção ou nutrientes indisponíveis para qualquer alimento aceito: resposta
  422, sem gravar uma refeição com zeros fabricados ou valores incompletos.
- JSON, estrutura, IDs ou números inválidos: resposta 502, sem gravação.
- Limite temporário ou indisponibilidade do serviço de IA: mensagem amigável
  e resposta 503, sem repetição automática.
- Cancelamento observado antes da primeira escrita: interrompe o fluxo e não
  inicia o salvamento. Cancelar no cliente não recupera a cota de uma chamada
  já recebida pelo Gemini e não desfaz uma transação que já começou.
- Uma falha de notificação depois da gravação não transforma a refeição salva
  em um erro que incentive um novo envio da mesma foto.

O sucesso mantém o contrato anterior (`itensNewRefeicao` e totais), com `avisos`
adicionais. Não há migração SQL ou troca de credenciais.

## Configuração no Render

Em **Environment**, configure `GEMINI_MODEL=gemini-3.5-flash-lite` e mantenha a
chave existente em `GEMINI_API_KEY`. Publique a versão atualizada da API e confira
o deploy como **Live** antes de testar. A configuração do modelo fica no backend
e não exige outro APK nem alteração no endereço público da API.

Um teste real com uma fotografia pública de café concluiu as duas etapas com
HTTP 200 usando o modelo padrão. Isso verifica a integração naquele ambiente e
naquele momento; não comprova precisão em pratos variados nem disponibilidade
contínua. O projeto do Google usado no Render também precisa ter acesso e cota
para o modelo escolhido. Trocar de modelo não aumenta a cota do modelo anterior
e não torna o serviço ilimitado.

## Diagnóstico de falhas

No SDK 2.13.0, configurar `retryOptions` globalmente faz erros HTTP perderem o
status original, inclusive com uma única tentativa. O serviço omite essa opção;
testes com o SDK real e transporte simulado verificam uma requisição por etapa
e a preservação do status. A falha também informa sua etapa: detecção ou nutrição.

Os erros devolvem `erros.default`, `erros.codigo` e `erros.referencia`. Os logs
registram referência, etapa, código, modelo, status de origem quando disponível e duração.
Não registram a resposta bruta do provedor, fotografias, prompts ou credenciais.
Falhas na leitura ou gravação no banco têm códigos próprios.

Uma cota diária só é identificada quando os detalhes estruturados de um erro 429
indicam um limite por dia. Quando o provedor informa tempo de espera, a API
retorna o cabeçalho `Retry-After`; esse cabeçalho não bloqueia novas tentativas
automaticamente no aplicativo. O diagnóstico não comprova a causa de falhas em
outro ambiente: é necessário observar o código e a etapa nos logs desse serviço.

## Imagem e apresentação

A seleção evita a compressão de qualidade 0,5 seguida de outra compressão 0,6.
O aplicativo prepara JPEG com qualidade 0,8 e limita o maior lado a 1280 pixels,
preservando a proporção e sem ampliar fotos menores. Isso preserva mais detalhes
que o fluxo anterior, mas pode aumentar o upload e o consumo de tokens de imagem.

A tela orienta o usuário a fotografar o prato inteiro, com boa luz e foco. Mostra
valores e porções como estimativas, apresenta avisos de itens não identificados e
preserva a remoção da foto, o cancelamento e o espaço da barra de navegação.

## Limitações e avaliação de precisão

Separar etapas impede acréscimos estruturais na resposta nutricional. **Não
comprova que a detecção inicial corresponde à fotografia.** A descrição de
evidência também é produzida pelo modelo. Não existem percentuais de confiança
calibrados, bounding boxes obrigatórias ou máscaras de segmentação neste fluxo.

As duas chamadas aumentam o consumo de requisições e a latência. Não há taxa de
acerto, tempo ou custo prometidos sem medição. Limites do Free Tier variam por
modelo e projeto; testes com mocks não consomem essa cota.

Para comparar a precisão visual com o fluxo anterior, use as mesmas fotografias
e registre previamente quais alimentos são visíveis, sem inferir ingredientes:

| Caso | Verificação prioritária |
| --- | --- |
| Arroz, feijão e frango sem farofa | Não acrescentar farofa ou salada por associação. |
| Alimentos parcialmente cobertos ou misturados | Omitir identificação incerta e avisar. |
| Molho ou ingredientes não distinguíveis | Não inventar composição escondida. |
| Porção de carne sem detalhes suficientes | Evitar espécie ou corte injustificáveis. |
| Foto desfocada, escura ou distante | Aceitar resultado inconclusivo. |
| Prato vazio ou imagem sem comida | Não produzir uma refeição. |
| Prato com vários itens pequenos | Verificar tanto falsos positivos quanto omissões. |

Compare falsos positivos, omissões, latência e tokens. Testes automatizados
validam contratos e proteção da persistência; a melhora na identificação visual
depende dessa avaliação com imagens reais.

## Verificação automatizada

```sh
npm run build
node --test tests/gemini-analise.test.cjs tests/gemini-erros.test.cjs tests/refeicao-analise.test.cjs
```

Os testes simulam Gemini, banco e notificações. Nenhuma fotografia, chamada de IA
ou escrita em banco de produção é necessária para executá-los.

## Referências

- [Exemplo oficial de JSON estruturado com generateContent](https://github.com/google-gemini/cookbook/blob/archive/generate-content-api/quickstarts/JSON_mode.ipynb)
- [Exemplo oficial de detecção espacial](https://github.com/google-gemini/cookbook/blob/archive/generate-content-api/quickstarts/Spatial_understanding.ipynb)
- [Tipos do SDK JavaScript 2.13.0](https://github.com/googleapis/js-genai/blob/v2.13.0/src/types.ts)

Os notebooks estão na branch arquivada de `generateContent`. A presença de
`gemini-3.5-flash` nos exemplos não substitui testes de qualidade com o modelo e
as fotografias do projeto. A documentação espacial mistura orientações de
gerações distintas, por isso máscaras e parâmetros específicos de outros
modelos não foram copiados automaticamente.
