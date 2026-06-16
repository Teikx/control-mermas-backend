import { IsInt, IsNotEmpty, Min } from 'class-validator';

export class RegistrarMermaDto {
  @IsInt()
  @IsNotEmpty()
  @Min(1)
  cantidad_mermada: number;
}
