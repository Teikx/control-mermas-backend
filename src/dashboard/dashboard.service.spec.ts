import { Test, TestingModule } from '@nestjs/testing';
import { DashboardService } from './dashboard.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LoteInventario, LoteEstado } from '../lotes-inventario/entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
import { IaService } from './ia.service';
import { Repository } from 'typeorm';

describe('DashboardService', () => {
  let service: DashboardService;
  let loteRepository: Repository<LoteInventario>;
  let mermaRepository: Repository<RegistroMerma>;
  let iaService: IaService;

  const mockLoteRepository = {
    find: jest.fn(),
    createQueryBuilder: jest.fn(),
  };

  const mockQueryBuilder = {
    select: jest.fn().mockReturnThis(),
    addSelect: jest.fn().mockReturnThis(),
    where: jest.fn().mockReturnThis(),
    innerJoin: jest.fn().mockReturnThis(),
    groupBy: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    limit: jest.fn().mockReturnThis(),
    getRawOne: jest.fn(),
    getRawMany: jest.fn(),
  };

  const mockMermaRepository = {
    createQueryBuilder: jest.fn().mockReturnValue(mockQueryBuilder),
  };

  const mockIaService = {
    generarAnalisis: jest.fn().mockResolvedValue('Recomendaciones de prueba IA'),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DashboardService,
        {
          provide: getRepositoryToken(LoteInventario),
          useValue: mockLoteRepository,
        },
        {
          provide: getRepositoryToken(RegistroMerma),
          useValue: mockMermaRepository,
        },
        {
          provide: IaService,
          useValue: mockIaService,
        },
      ],
    }).compile();

    service = module.get<DashboardService>(DashboardService);
    loteRepository = module.get<Repository<LoteInventario>>(getRepositoryToken(LoteInventario));
    mermaRepository = module.get<Repository<RegistroMerma>>(getRepositoryToken(RegistroMerma));
    iaService = module.get<IaService>(IaService);

    // Reset inner mocks
    jest.clearAllMocks();
    mockQueryBuilder.select.mockReturnThis();
    mockQueryBuilder.addSelect.mockReturnThis();
    mockQueryBuilder.where.mockReturnThis();
    mockQueryBuilder.innerJoin.mockReturnThis();
    mockQueryBuilder.groupBy.mockReturnThis();
    mockQueryBuilder.orderBy.mockReturnThis();
    mockQueryBuilder.limit.mockReturnThis();
  });

  describe('getLotesEnRiesgo (RF-17)', () => {
    it('debería retornar lotes activos con fecha de vencimiento dentro de los próximos 7 días', async () => {
      const lotesMock = [
        { id: 1, cantidad_actual: 5, estado: LoteEstado.ACTIVO, fecha_vencimiento: new Date() },
      ];
      mockLoteRepository.find.mockResolvedValue(lotesMock);

      const result = await service.getLotesEnRiesgo();

      expect(mockLoteRepository.find).toHaveBeenCalled();
      expect(result).toEqual(lotesMock);
    });
  });

  describe('getMermasDelMes (RF-17)', () => {
    it('debería retornar la suma de la cantidad mermada en el mes actual', async () => {
      mockQueryBuilder.getRawOne.mockResolvedValue({ total: '150' });

      const result = await service.getMermasDelMes();

      expect(mockMermaRepository.createQueryBuilder).toHaveBeenCalledWith('merma');
      expect(mockQueryBuilder.select).toHaveBeenCalledWith('SUM(merma.cantidad_mermada)', 'total');
      expect(mockQueryBuilder.where).toHaveBeenCalledWith('merma.fecha_reporte >= :firstDayOfMonth', expect.any(Object));
      expect(result).toEqual({ total_mermas_mes_actual: 150 });
    });

    it('debería retornar 0 si no hay mermas en el mes actual', async () => {
      mockQueryBuilder.getRawOne.mockResolvedValue({ total: null });

      const result = await service.getMermasDelMes();

      expect(result).toEqual({ total_mermas_mes_actual: 0 });
    });
  });

  describe('getTop5ProductosConMerma (RF-18)', () => {
    it('debería retornar el top 5 de productos con más mermas', async () => {
      const topMock = [
        { nombre: 'Producto A', total_mermado: '80' },
        { nombre: 'Producto B', total_mermado: '50' },
      ];
      mockQueryBuilder.getRawMany.mockResolvedValue(topMock);

      const result = await service.getTop5ProductosConMerma();

      expect(mockQueryBuilder.limit).toHaveBeenCalledWith(5);
      expect(result).toEqual(topMock);
    });
  });

  describe('getAnalisisIa (RF-21)', () => {
    it('debería recopilar estadísticas agregadas y enviarlas a la IA para obtener recomendaciones', async () => {
      const mockLotesStats = [
        { id: 1, nombre: 'Producto A', total_inicial: '100', total_actual: '90' },
      ];
      const mockMermasStats = [
        { id: 1, total_mermado: '10' },
      ];

      const mockLoteQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockLotesStats),
      };

      const mockMermaQueryBuilder = {
        innerJoin: jest.fn().mockReturnThis(),
        select: jest.fn().mockReturnThis(),
        addSelect: jest.fn().mockReturnThis(),
        groupBy: jest.fn().mockReturnThis(),
        getRawMany: jest.fn().mockResolvedValue(mockMermasStats),
      };

      mockLoteRepository.createQueryBuilder.mockReturnValue(mockLoteQueryBuilder);
      mockMermaRepository.createQueryBuilder.mockReturnValue(mockMermaQueryBuilder);

      const result = await service.getAnalisisIa();

      expect(mockLoteRepository.createQueryBuilder).toHaveBeenCalledWith('lote');
      expect(mockMermaRepository.createQueryBuilder).toHaveBeenCalledWith('merma');
      expect(iaService.generarAnalisis).toHaveBeenCalledWith([
        {
          producto: 'Producto A',
          comprado: 100,
          actual_en_stock: 90,
          mermado: 10,
          tasa_perdida: '10.0%',
        },
      ]);
      expect(result).toEqual({ analisis: 'Recomendaciones de prueba IA' });
    });
  });
});
