import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getLotesEnRiesgo(): Promise<import("../lotes-inventario/entities/lotes-inventario.entity").LoteInventario[]>;
    getMermasDelMes(): Promise<{
        total_mermas_mes_actual: number;
    }>;
    getTopProductosConMerma(): Promise<{
        nombre: string;
        total_mermado: string;
    }[]>;
    getEvolucionMermas(rango: string): Promise<import("./dashboard.service").EvolucionMes[]>;
    getAnalisisIa(): Promise<{
        analisis: string;
    }>;
}
