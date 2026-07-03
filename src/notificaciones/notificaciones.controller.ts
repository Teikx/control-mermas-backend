import { Controller, Post, HttpCode, HttpStatus } from '@nestjs/common';
import { NotificacionesService } from './notificaciones.service';

@Controller('notificaciones')
export class NotificacionesController {
  constructor(private readonly notificacionesService: NotificacionesService) {}

  @Post('trigger-diario')
  @HttpCode(HttpStatus.OK)
  async triggerDiarioManual() {
    // Permite ejecutar manualmente la verificación que normalmente hace el cron
    const resultado = await this.notificacionesService.procesarNotificacionesDiarias();
    return {
      message: 'Proceso de notificaciones ejecutado exitosamente',
      data: resultado,
    };
  }
}
