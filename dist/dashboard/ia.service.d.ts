import { ConfigService } from '@nestjs/config';
export declare class IaService {
    private readonly configService;
    private readonly logger;
    private genAI;
    constructor(configService: ConfigService);
    generarAnalisis(datosMermas: any[]): Promise<string>;
}
