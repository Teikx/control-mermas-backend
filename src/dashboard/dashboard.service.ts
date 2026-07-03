import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Between, Repository } from 'typeorm';
import {
  LoteInventario,
  LoteEstado,
} from '../lotes-inventario/entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
import { IaService } from './ia.service';

interface RawEvolucion {
  mes_raw: string;
  cantidad: string;
}

export interface EvolucionMes {
  mes: string;
  year: number;
  cantidad: number;
}

@Injectable()
export class DashboardService {
  constructor(
    @InjectRepository(LoteInventario)
    private readonly loteRepository: Repository<LoteInventario>,
    @InjectRepository(RegistroMerma)
    private readonly mermaRepository: Repository<RegistroMerma>,
    private readonly iaService: IaService,
  ) {}

  async getLotesEnRiesgo() {
    const today = new Date();
    const nextWeek = new Date();
    nextWeek.setDate(today.getDate() + 7);

    return this.loteRepository.find({
      where: {
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: Between(today, nextWeek),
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
      .getRawOne<{ total: string | null }>()) || { total: '0' };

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
      .getRawMany<{ nombre: string; total_mermado: string }>();
  }

  async getEvolucionMermas(rango: string = '6m') {
    const query = this.mermaRepository
      .createQueryBuilder('merma')
      .select("DATE_FORMAT(merma.fecha_reporte, '%Y-%m')", 'mes_raw')
      .addSelect('SUM(merma.cantidad_mermada)', 'cantidad')
      .groupBy('mes_raw')
      .orderBy('mes_raw', 'ASC');

    const today = new Date();
    let numMonths = 0;

    if (rango !== 'all') {
      if (rango === '3m') numMonths = 3;
      else if (rango === '1y') numMonths = 12;
      else numMonths = 6; // default 6m

      const startDate = new Date(
        today.getFullYear(),
        today.getMonth() - (numMonths - 1),
        1,
      );
      query.where('merma.fecha_reporte >= :startDate', { startDate });
    }

    const results = await query.getRawMany<RawEvolucion>();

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

    // Si es un rango específico, aseguramos que todos los meses aparezcan (incluso con 0)
    if (rango !== 'all' && numMonths > 0) {
      const evolution: EvolucionMes[] = [];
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

    // Para 'all', devolvemos lo que haya en la DB
    return results.map((row: RawEvolucion) => {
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

  async getAnalisisIa(): Promise<{ analisis: string }> {
    // 1. Obtener total inicial y actual por producto
    const lotesStats = await this.loteRepository
      .createQueryBuilder('lote')
      .innerJoin('lote.producto', 'producto')
      .select('producto.id', 'id')
      .addSelect('producto.nombre', 'nombre')
      .addSelect('SUM(lote.cantidad_inicial)', 'total_inicial')
      .addSelect('SUM(lote.cantidad_actual)', 'total_actual')
      .groupBy('producto.id, producto.nombre')
      .getRawMany<{ id: number; nombre: string; total_inicial: string; total_actual: string }>();

    // 2. Obtener total mermado por producto
    const mermasStats = await this.mermaRepository
      .createQueryBuilder('merma')
      .innerJoin('merma.lote', 'lote')
      .innerJoin('lote.producto', 'producto')
      .select('producto.id', 'id')
      .addSelect('SUM(merma.cantidad_mermada)', 'total_mermado')
      .groupBy('producto.id')
      .getRawMany<{ id: number; total_mermado: string }>();

    // 3. Consolidar datos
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

    // 4. Generar el análisis por medio del servicio de IA
    const analisis = await this.iaService.generarAnalisis(datosConsolidados);
    return { analisis };
  }
}
