import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { GoogleGenerativeAI } from '@google/generative-ai';

@Injectable()
export class IaService {
  private readonly logger = new Logger(IaService.name);
  private genAI: GoogleGenerativeAI | null = null;

  constructor(private readonly configService: ConfigService) {
    const apiKey = this.configService.get<string>('GEMINI_API_KEY');
    if (apiKey) {
      this.genAI = new GoogleGenerativeAI(apiKey);
      this.logger.log('Servicio de IA (Gemini) inicializado exitosamente.');
    } else {
      this.logger.warn(
        'GEMINI_API_KEY no configurada en las variables de entorno. Las recomendaciones de IA no funcionarán.',
      );
    }
  }

  async generarAnalisis(datosMermas: any[]): Promise<string> {
    if (!this.genAI) {
      return 'Error: No se ha configurado la API Key de Gemini. Por favor, añada GEMINI_API_KEY en su archivo .env.';
    }

    if (datosMermas.length === 0) {
      return 'Aún no hay suficientes datos registrados de lotes o mermas para realizar un análisis de inventario.';
    }

    try {
      const model = this.genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });

      const prompt = `
Eres un analista experto en optimización de inventarios y reducción de pérdidas para tiendas de retail.
Tu objetivo es analizar los datos de compras y mermas (pérdidas por vencimiento) del negocio y proporcionar recomendaciones accionables, muy directas y concisas.

Aquí tienes los datos actuales agregados de los productos y sus mermas en formato JSON:
${JSON.stringify(datosMermas, null, 2)}

Por favor, genera un análisis breve estructurado de la siguiente manera:
1. **Productos Críticos**: Identifica los productos que registran la tasa de merma más alta (mermado vs comprado) y recomienda acciones inmediatas (ej. comprar menos unidades, cambiar la frecuencia de compra).
2. **Productos Estables**: Identifica los productos con buen rendimiento (bajas mermas o rotación saludable) y confirma que el volumen de compra actual es óptimo.
3. **Recomendaciones Generales**: Danos 1 o 2 consejos prácticos adicionales basados en las reglas de negocio (ej. mejorar rotación usando sistema PEPS/FIFO, ajustar tiempos de alertas de vencimiento).

Escribe tu respuesta en español, usando formato Markdown limpio y profesional (para renderizarlo directo en el Frontend), con un tono directo y sin introducciones innecesarias.
`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();
    } catch (error) {
      this.logger.error('Error al generar análisis con Gemini', error);
      return 'Error al generar la recomendación por parte de la IA. Por favor, verifique su API Key o intente de nuevo más tarde.';
    }
  }
}
