import { AlertaFrecuencia } from '../entities/producto.entity';
export declare class CreateProductoDto {
    nombre: string;
    imagen_url?: string;
    alerta_dias_previos?: number;
    alerta_frecuencia?: AlertaFrecuencia;
    alerta_al_vencer?: boolean;
}
