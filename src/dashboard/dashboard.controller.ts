import { Controller, Get, Query } from '@nestjs/common';
import { DashboardService } from './dashboard.service';

@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('lotes-en-riesgo')
  getLotesEnRiesgo() {
    return this.dashboardService.getLotesEnRiesgo();
  }

  @Get('mermas-del-mes')
  getMermasDelMes() {
    return this.dashboardService.getMermasDelMes();
  }

  @Get('top-productos-merma')
  getTopProductosConMerma() {
    return this.dashboardService.getTop5ProductosConMerma();
  }

  @Get('evolucion-mermas')
  getEvolucionMermas(@Query('rango') rango: string) {
    return this.dashboardService.getEvolucionMermas(rango);
  }

  @Get('analisis-ia')
  getAnalisisIa() {
    return this.dashboardService.getAnalisisIa();
  }
}
