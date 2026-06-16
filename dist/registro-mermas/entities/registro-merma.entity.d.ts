import { LoteInventario } from '../../lotes-inventario/entities/lotes-inventario.entity';
export declare class RegistroMerma {
    id: number;
    lote_id: number;
    cantidad_mermada: number;
    fecha_reporte: Date;
    lote: LoteInventario;
}
