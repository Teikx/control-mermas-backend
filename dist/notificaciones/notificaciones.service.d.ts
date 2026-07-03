import { Repository } from 'typeorm';
import { ConfigService } from '@nestjs/config';
import { LoteInventario } from '../lotes-inventario/entities/lotes-inventario.entity';
import { User } from '../usuarios/entities/user.entity';
export declare class NotificacionesService {
    private loteRepository;
    private userRepository;
    private configService;
    private readonly logger;
    private transporter;
    constructor(loteRepository: Repository<LoteInventario>, userRepository: Repository<User>, configService: ConfigService);
    handleCron(): Promise<void>;
    procesarNotificacionesDiarias(): Promise<{
        procesados: number;
        alertados: number;
    }>;
    private enviarCorreoResumen;
}
