import { GoogleGenAI } from "@google/genai";

const genAI = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export interface AnaliseNutricional {
  alimentos: {
    nome: string;
    quantidade_estimada: string;
    calorias: number;
    proteina_g: number;
    carboidrato_g: number;
    gordura_g: number;
  }[];
  total_calorias: number;
  total_proteina_g: number;
  total_carboidrato_g: number;
  total_gordura_g: number;
}

async function analisarImagemRefeicao(
  imagemBase64: string,
  mimeType: string,
): Promise<AnaliseNutricional> {
  const prompt = `
Você é um nutricionista especializado em análise de imagens de refeições.
Analise a imagem e identifique todos os alimentos presentes, estimando suas quantidades.
Retorne APENAS um JSON válido (sem markdown, sem texto extra), no seguinte formato:
{
  "alimentos": [
    {
      "nome": "string",
      "quantidade_estimada": "string (ex: '150g', '1 unidade')",
      "calorias": number,
      "proteina_g": number,
      "carboidrato_g": number,
      "gordura_g": number
    }
  ],
  "total_calorias": number,
  "total_proteina_g": number,
  "total_carboidrato_g": number,
  "total_gordura_g": number
}
`;

  const response = await genAI.models.generateContent({
    model: "gemini-3.5-flash",
    contents: [
      {
        role: "user",
        parts: [
          { text: prompt },
          { inlineData: { mimeType, data: imagemBase64 } },
        ],
      },
    ],
  });

  const texto = response.text ?? "";
  const jsonLimpo = texto.replace(/```json\n?|```\n?/g, "").trim();

  try {
    return JSON.parse(jsonLimpo);
  } catch (error) {
    console.error("Erro ao parsear resposta do Gemini:", texto);
    throw new Error("Não foi possível interpretar a resposta da IA");
  }
}

export { analisarImagemRefeicao };
