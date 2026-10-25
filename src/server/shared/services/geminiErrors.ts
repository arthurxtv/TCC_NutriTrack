export interface DiagnosticoErroGemini {
  codigo: string;
  statusHttp: number;
  statusOrigem?: number;
  esperaSegundos?: number;
  mensagem: string;
  cotaDiaria: boolean;
  motivo?: string;
}

type Objeto = Record<string, unknown>;

function objeto(valor: unknown): Objeto | undefined {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor)
    ? valor as Objeto : undefined;
}

function statusHttp(valor: unknown): number | undefined {
  const numero = typeof valor === 'string' && /^\d{3}$/.test(valor) ? Number(valor) : valor;
  return typeof numero === 'number' && Number.isInteger(numero) && numero >= 100 && numero <= 599
    ? numero : undefined;
}

function lerMensagem(valor: unknown): Objeto | undefined {
  if (typeof valor !== 'string' || valor.length > 64000) return undefined;
  try {
    const json = objeto(JSON.parse(valor));
    return objeto(json?.error) || json;
  } catch {
    return undefined;
  }
}

function enumSeguro(valor: unknown): string | undefined {
  return typeof valor === 'string' && /^[A-Z][A-Z0-9_]{1,63}$/.test(valor) ? valor : undefined;
}

function lerEspera(valor: unknown): number | undefined {
  let segundos: number;
  if (typeof valor === 'string' && /^\d+(?:\.\d{1,9})?s$/.test(valor)) {
    segundos = Number(valor.slice(0, -1));
  } else {
    const duracao = objeto(valor);
    if (!duracao || !/^(?:\d+)$/.test(String(duracao.seconds ?? ''))) return undefined;
    const nanos = duracao.nanos ?? 0;
    if (typeof nanos !== 'number' || !Number.isInteger(nanos) || nanos < 0 || nanos >= 1000000000) return undefined;
    segundos = Number(duracao.seconds) + nanos / 1000000000;
  }
  return Number.isFinite(segundos) && segundos >= 0
    ? Math.min(86400, Math.max(1, Math.ceil(segundos))) : undefined;
}

export function diagnosticarErroGemini(error: unknown): DiagnosticoErroGemini {
  const visitados = new Set<unknown>();
  let atual = objeto(error);
  let statusOrigem: number | undefined;
  let motivo: string | undefined;
  let esperaSegundos: number | undefined;
  let cotaDiaria = false;
  let tempoEsgotado = false;
  let conexao = false;
  for (let nivel = 0; atual && nivel < 8 && !visitados.has(atual); nivel += 1) {
    visitados.add(atual);
    statusOrigem = statusHttp(atual.status) ?? statusOrigem;
    const mensagem = typeof atual.message === 'string' ? atual.message : '';
    if (!statusOrigem && ['too many requests', 'retryable http error: too many requests'].includes(mensagem.trim().toLowerCase())) statusOrigem = 429;
    tempoEsgotado ||= atual.name === 'TimeoutError'
      || ['ETIMEDOUT', 'ESOCKETTIMEDOUT', 'UND_ERR_CONNECT_TIMEOUT', 'UND_ERR_HEADERS_TIMEOUT', 'UND_ERR_BODY_TIMEOUT'].includes(String(atual.code));
    conexao ||= ['ENOTFOUND', 'EAI_AGAIN', 'ECONNRESET', 'ECONNREFUSED'].includes(String(atual.code))
      || /^fetch failed$/i.test(mensagem.trim());
    const resposta = lerMensagem(atual.message);
    if (resposta) {
      statusOrigem = statusHttp(resposta.code) ?? statusOrigem;
      motivo = enumSeguro(resposta.status) ?? motivo;
      const detalhes = Array.isArray(resposta.details) ? resposta.details : [];
      for (const detalhe of detalhes) {
        const item = objeto(detalhe);
        if (!item) continue;
        if (item['@type'] === 'type.googleapis.com/google.rpc.ErrorInfo') {
          motivo = enumSeguro(item.reason) ?? motivo;
        }
        if (item['@type'] === 'type.googleapis.com/google.rpc.QuotaFailure' && Array.isArray(item.violations)) {
          cotaDiaria ||= item.violations.some((violacao) => {
            const id = objeto(violacao)?.quotaId;
            return typeof id === 'string' && /PerDay/i.test(id);
          });
        }
        if (item['@type'] === 'type.googleapis.com/google.rpc.RetryInfo') {
          const espera = lerEspera(item.retryDelay);
          if (espera !== undefined) esperaSegundos = Math.max(esperaSegundos ?? 0, espera);
        }
      }
    }
    atual = objeto(atual.cause);
  }
  const resultado = (codigo: string, status: number, mensagem: string): DiagnosticoErroGemini => ({
    codigo, statusHttp: status, mensagem, cotaDiaria: false,
    ...(statusOrigem === undefined ? {} : { statusOrigem }),
    ...(motivo === undefined ? {} : { motivo }),
  });
  if (statusOrigem === 429) {
    if (cotaDiaria) {
      return {
        ...resultado('IA_COTA_DIARIA', 503, 'O limite diário de análise de fotos foi atingido. Aguarde a renovação da cota ou registre a refeição manualmente.'),
        cotaDiaria: true,
        ...(esperaSegundos === undefined ? {} : { esperaSegundos }),
      };
    }
    return {
      ...resultado('IA_LIMITE_TEMPORARIO', 503, 'A análise de fotos atingiu um limite temporário. Aguarde um pouco antes de tentar novamente ou registre a refeição manualmente.'),
      esperaSegundos: esperaSegundos ?? 60,
    };
  }
  if (statusOrigem === 401 || statusOrigem === 403) {
    return resultado('IA_CONFIGURACAO', 503, 'O serviço de análise de fotos está sem acesso ao provedor. Tente novamente mais tarde ou registre a refeição manualmente.');
  }
  if (statusOrigem === 404) {
    return resultado('IA_MODELO_INDISPONIVEL', 503, 'O serviço de análise de fotos não está disponível para esta solicitação. Tente novamente mais tarde ou registre a refeição manualmente.');
  }
  if (statusOrigem === 400) {
    return resultado('IA_REQUISICAO_INVALIDA', 502, 'O serviço de análise não conseguiu processar a solicitação. Tente novamente mais tarde ou registre a refeição manualmente.');
  }
  if (statusOrigem === 504 || tempoEsgotado) {
    return resultado('IA_TEMPO_ESGOTADO', 503, 'A análise de fotos demorou mais que o esperado. Tente novamente em alguns instantes ou registre a refeição manualmente.');
  }
  if (statusOrigem === 500 || statusOrigem === 502 || statusOrigem === 503) {
    return resultado('IA_INDISPONIVEL', 503, 'A análise de fotos está temporariamente indisponível. Aguarde um pouco e tente novamente.');
  }
  if (conexao) {
    return resultado('IA_CONEXAO', 503, 'Não foi possível conectar ao serviço de análise de fotos. Tente novamente em alguns instantes ou registre a refeição manualmente.');
  }
  return resultado('IA_FALHA', 502, 'Não foi possível concluir a análise da foto. Tente outra foto ou registre os alimentos manualmente.');
}
