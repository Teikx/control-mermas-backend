import { IsInt, IsEnum, IsOptional, Min } from 'class-validator';
import { LoteEstado } from '../entities/lotes-inventario.entity';

export class UpdateLoteInventarioDto {
  @IsOptional()
  @IsInt()
  @Min(0)
  cantidad_actual?: number;

  @IsOptional()
  @IsEnum(LoteEstado)
  estado?: LoteEstado;
}
