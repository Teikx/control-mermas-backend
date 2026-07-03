"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var IaService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.IaService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const generative_ai_1 = require("@google/generative-ai");
let IaService = IaService_1 = class IaService {
    configService;
    logger = new common_1.Logger(IaService_1.name);
    genAI = null;
    constructor(configService) {
        this.configService = configService;
        const apiKey = this.configService.get('GEMINI_API_KEY');
        if (apiKey) {
            this.genAI = new generative_ai_1.GoogleGenerativeAI(apiKey);
            this.logger.log('Servicio de IA (Gemini) inicializado exitosamente.');
        }
        else {
            this.logger.warn('GEMINI_API_KEY no configurada en las variables de entorno. Las recomendaciones de IA no funcionarán.');
        }
    }
    async generarAnalisis(datosMermas) {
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
        }
        catch (error) {
            this.logger.error('Error al generar análisis con Gemini', error);
            return 'Error al generar la recomendación por parte de la IA. Por favor, verifique su API Key o intente de nuevo más tarde.';
        }
    }
};
exports.IaService = IaService;
exports.IaService = IaService = IaService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], IaService);
//# sourceMappingURL=ia.service.js.map