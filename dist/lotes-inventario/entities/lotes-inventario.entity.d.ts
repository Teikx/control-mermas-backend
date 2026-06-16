import { Producto } from '../../productos/entities/producto.entity';
export declare enum LoteEstado {
    ACTIVO = "ACTIVO",
    REVISADO = "REVISADO"
}
export declare class LoteInventario {
    id: number;
    producto_id: number;
    cantidad_inicial: number;
    cantidad_actual: number;
    fecha_vencimiento: Date;
    estado: LoteEstado;
    producto: Producto;
}
