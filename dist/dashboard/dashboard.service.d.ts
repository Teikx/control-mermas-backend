import { Repository } from 'typeorm';
import { LoteInventario } from '../lotes-inventario/entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
export interface EvolucionMes {
    mes: string;
    year: number;
    cantidad: number;
}
export declare class DashboardService {
    private readonly loteRepository;
    private readonly mermaRepository;
    constructor(loteRepository: Repository<LoteInventario>, mermaRepository: Repository<RegistroMerma>);
    getLotesEnRiesgo(): Promise<LoteInventario[]>;
    getMermasDelMes(): Promise<{
        total_mermas_mes_actual: number;
    }>;
    getTop5ProductosConMerma(): Promise<{
        nombre: string;
        total_mermado: string;
    }[]>;
    getEvolucionMermas(rango?: string): Promise<EvolucionMes[]>;
}
