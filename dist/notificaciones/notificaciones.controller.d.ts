import { NotificacionesService } from './notificaciones.service';
export declare class NotificacionesController {
    private readonly notificacionesService;
    constructor(notificacionesService: NotificacionesService);
    triggerDiarioManual(): Promise<{
        message: string;
        data: {
            procesados: number;
            alertados: number;
        };
    }>;
}
