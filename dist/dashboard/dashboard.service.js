"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const typeorm_2 = require("typeorm");
const lotes_inventario_entity_1 = require("../lotes-inventario/entities/lotes-inventario.entity");
const registro_merma_entity_1 = require("../registro-mermas/entities/registro-merma.entity");
const ia_service_1 = require("./ia.service");
let DashboardService = class DashboardService {
    loteRepository;
    mermaRepository;
    iaService;
    constructor(loteRepository, mermaRepository, iaService) {
        this.loteRepository = loteRepository;
        this.mermaRepository = mermaRepository;
        this.iaService = iaService;
    }
    async getLotesEnRiesgo() {
        const today = new Date();
        const nextWeek = new Date();
        nextWeek.setDate(today.getDate() + 7);
        return this.loteRepository.find({
            where: {
                estado: lotes_inventario_entity_1.LoteEstado.ACTIVO,
                fecha_vencimiento: (0, typeorm_2.Between)(today, nextWeek),
            },
            relations: { producto: true },
            order: {
                fecha_vencimiento: 'ASC',
            },
        });
    }
    async getMermasDelMes() {
        const today = new Date();
        const firstDayOfMonth = new Date(today.getFullYear(), today.getMonth(), 1);
        const result = (await this.mermaRepository
            .createQueryBuilder('merma')
            .select('SUM(merma.cantidad_mermada)', 'total')
            .where('merma.fecha_reporte >= :firstDayOfMonth', { firstDayOfMonth })
            .getRawOne()) || { total: '0' };
        return { total_mermas_mes_actual: parseInt(result.total || '0', 10) };
    }
    async getTop5ProductosConMerma() {
        return this.mermaRepository
            .createQueryBuilder('merma')
            .select('producto.nombre', 'nombre')
            .addSelect('SUM(merma.cantidad_mermada)', 'total_mermado')
            .innerJoin('merma.lote', 'lote')
            .innerJoin('lote.producto', 'producto')
            .groupBy('producto.id, producto.nombre')
            .orderBy('total_mermado', 'DESC')
            .limit(5)
            .getRawMany();
    }
    async getEvolucionMermas(rango = '6m') {
        const query = this.mermaRepository
            .createQueryBuilder('merma')
            .select("DATE_FORMAT(merma.fecha_reporte, '%Y-%m')", 'mes_raw')
            .addSelect('SUM(merma.cantidad_mermada)', 'cantidad')
            .groupBy('mes_raw')
            .orderBy('mes_raw', 'ASC');
        const today = new Date();
        let numMonths = 0;
        if (rango !== 'all') {
            if (rango === '3m')
                numMonths = 3;
            else if (rango === '1y')
                numMonths = 12;
            else
                numMonths = 6;
            const startDate = new Date(today.getFullYear(), today.getMonth() - (numMonths - 1), 1);
            query.where('merma.fecha_reporte >= :startDate', { startDate });
        }
        const results = await query.getRawMany();
        const monthNames = [
            'Enero',
            'Febrero',
            'Marzo',
            'Abril',
            'Mayo',
            'Junio',
            'Julio',
            'Agosto',
            'Septiembre',
            'Octubre',
            'Noviembre',
            'Diciembre',
        ];
        if (rango !== 'all' && numMonths > 0) {
            const evolution = [];
            for (let i = numMonths - 1; i >= 0; i--) {
                const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
                const mesKey = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
                const found = results.find((r) => r.mes_raw === mesKey);
                evolution.push({
                    mes: monthNames[d.getMonth()],
                    year: d.getFullYear(),
                    cantidad: found ? parseInt(found.cantidad, 10) : 0,
                });
            }
            return evolution;
        }
        return results.map((row) => {
            const parts = row.mes_raw.split('-');
            const year = parts[0];
            const month = parts[1];
            return {
                mes: monthNames[parseInt(month, 10) - 1],
                year: parseInt(year, 10),
                cantidad: parseInt(row.cantidad, 10),
            };
        });
    }
    async getAnalisisIa() {
        const lotesStats = await this.loteRepository
            .createQueryBuilder('lote')
            .innerJoin('lote.producto', 'producto')
            .select('producto.id', 'id')
            .addSelect('producto.nombre', 'nombre')
            .addSelect('SUM(lote.cantidad_inicial)', 'total_inicial')
            .addSelect('SUM(lote.cantidad_actual)', 'total_actual')
            .groupBy('producto.id, producto.nombre')
            .getRawMany();
        const mermasStats = await this.mermaRepository
            .createQueryBuilder('merma')
            .innerJoin('merma.lote', 'lote')
            .innerJoin('lote.producto', 'producto')
            .select('producto.id', 'id')
            .addSelect('SUM(merma.cantidad_mermada)', 'total_mermado')
            .groupBy('producto.id')
            .getRawMany();
        const datosConsolidados = lotesStats.map((lote) => {
            const merma = mermasStats.find((m) => Number(m.id) === Number(lote.id));
            const comprado = Number(lote.total_inicial || 0);
            const mermado = Number(merma?.total_mermado || 0);
            const tasaPerdida = comprado > 0 ? ((mermado / comprado) * 100).toFixed(1) + '%' : '0%';
            return {
                producto: lote.nombre,
                comprado,
                actual_en_stock: Number(lote.total_actual || 0),
                mermado,
                tasa_perdida: tasaPerdida,
            };
        });
        const analisis = await this.iaService.generarAnalisis(datosConsolidados);
        return { analisis };
    }
};
exports.DashboardService = DashboardService;
exports.DashboardService = DashboardService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lotes_inventario_entity_1.LoteInventario)),
    __param(1, (0, typeorm_1.InjectRepository)(registro_merma_entity_1.RegistroMerma)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        ia_service_1.IaService])
], DashboardService);
//# sourceMappingURL=dashboard.service.js.map