import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { NotificacionesService } from './notificaciones.service';
import { NotificacionesController } from './notificaciones.controller';
import { LoteInventario } from '../lotes-inventario/entities/lotes-inventario.entity';
import { User } from '../usuarios/entities/user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LoteInventario, User])],
  controllers: [NotificacionesController],
  providers: [NotificacionesService],
})
export class NotificacionesModule {}
