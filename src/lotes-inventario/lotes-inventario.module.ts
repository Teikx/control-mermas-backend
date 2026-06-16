import { Module } from '@nestjs/common';
import { LotesInventarioService } from './lotes-inventario.service';
import { LotesInventarioController } from './lotes-inventario.controller';
import { TypeOrmModule } from '@nestjs/typeorm';
import { LoteInventario } from './entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';

@Module({
  imports: [TypeOrmModule.forFeature([LoteInventario, RegistroMerma])],
  controllers: [LotesInventarioController],
  providers: [LotesInventarioService],
})
export class LotesInventarioModule {}
