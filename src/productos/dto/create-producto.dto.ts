import {
  IsString,
  IsNotEmpty,
  IsOptional,
  IsInt,
  IsEnum,
  IsBoolean,
  IsUrl,
  Min,
} from 'class-validator';
import { AlertaFrecuencia } from '../entities/producto.entity';

export class CreateProductoDto {
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @IsOptional()
  @IsUrl()
  imagen_url?: string;

  @IsOptional()
  @IsInt()
  @Min(0)
  alerta_dias_previos?: number;

  @IsOptional()
  @IsEnum(AlertaFrecuencia)
  alerta_frecuencia?: AlertaFrecuencia;

  @IsOptional()
  @IsBoolean()
  alerta_al_vencer?: boolean;
}
