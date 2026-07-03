import { Module } from '@nestjs/common';
import { DashboardController } from './dashboard.controller';
import { DashboardService } from './dashboard.service';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoteInventario } from '../lotes-inventario/entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
import { Producto } from '../productos/entities/producto.entity';
import { IaService } from './ia.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([LoteInventario, RegistroMerma, Producto]),
  ],
  controllers: [DashboardController],
  providers: [DashboardService, IaService],
})
export class DashboardModule {}
