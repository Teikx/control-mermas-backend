import { IsInt, IsNotEmpty, IsDateString, Min } from 'class-validator';

export class CreateLoteInventarioDto {
  @IsInt()
  @IsNotEmpty()
  producto_id: number;

  @IsInt()
  @IsNotEmpty()
  @Min(1)
  cantidad_inicial: number;

  @IsDateString()
  @IsNotEmpty()
  fecha_vencimiento: string;
}
