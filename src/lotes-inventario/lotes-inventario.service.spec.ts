import { Test, TestingModule } from '@nestjs/testing';
import { LotesInventarioService } from './lotes-inventario.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LoteInventario, LoteEstado } from './entities/lotes-inventario.entity';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
import { DataSource, Repository } from 'typeorm';
import { NotFoundException, BadRequestException } from '@nestjs/common';

describe('LotesInventarioService', () => {
  let service: LotesInventarioService;
  let loteRepository: Repository<LoteInventario>;
  let mermaRepository: Repository<RegistroMerma>;
  let dataSource: DataSource;

  const mockLoteRepository = {
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOne: jest.fn(),
    preload: jest.fn(),
    delete: jest.fn(),
  };

  const mockMermaRepository = {
    create: jest.fn(),
    save: jest.fn(),
  };

  const mockEntityManager = {
    findOneBy: jest.fn(),
    save: jest.fn(),
  };

  const mockDataSource = {
    transaction: jest.fn().mockImplementation((cb) => cb(mockEntityManager)),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        LotesInventarioService,
        {
          provide: getRepositoryToken(LoteInventario),
          useValue: mockLoteRepository,
        },
        {
          provide: getRepositoryToken(RegistroMerma),
          useValue: mockMermaRepository,
        },
        {
          provide: DataSource,
          useValue: mockDataSource,
        },
      ],
    }).compile();

    service = module.get<LotesInventarioService>(LotesInventarioService);
    loteRepository = module.get<Repository<LoteInventario>>(getRepositoryToken(LoteInventario));
    mermaRepository = module.get<Repository<RegistroMerma>>(getRepositoryToken(RegistroMerma));
    dataSource = module.get<DataSource>(DataSource);

    // Reset mocks before each test
    jest.clearAllMocks();
  });

  describe('registrarMerma (RF-11)', () => {
    it('debería registrar merma y actualizar el lote a REVISADO con stock reducido', async () => {
      const loteMock: LoteInventario = {
        id: 1,
        producto_id: 10,
        cantidad_inicial: 50,
        cantidad_actual: 50,
        fecha_vencimiento: new Date(),
        estado: LoteEstado.ACTIVO,
        producto: null,
      };

      const registrarMermaDto = { cantidad_mermada: 20 };
      const mermaCreadaMock = { lote_id: 1, cantidad_mermada: 20 };

      mockEntityManager.findOneBy.mockResolvedValue(loteMock);
      mockMermaRepository.create.mockReturnValue(mermaCreadaMock);

      await service.registrarMerma(1, registrarMermaDto);

      expect(mockDataSource.transaction).toHaveBeenCalled();
      expect(mockEntityManager.findOneBy).toHaveBeenCalledWith(LoteInventario, { id: 1 });
      expect(mockMermaRepository.create).toHaveBeenCalledWith({
        lote_id: 1,
        cantidad_mermada: 20,
      });
      expect(mockEntityManager.save).toHaveBeenCalledWith(mermaCreadaMock);
      expect(loteMock.cantidad_actual).toBe(30); // 50 - 20
      expect(loteMock.estado).toBe(LoteEstado.REVISADO);
      expect(mockEntityManager.save).toHaveBeenCalledWith(loteMock);
    });

    it('debería lanzar NotFoundException si el lote no existe', async () => {
      mockEntityManager.findOneBy.mockResolvedValue(null);

      await expect(
        service.registrarMerma(999, { cantidad_mermada: 10 }),
      ).rejects.toThrow(NotFoundException);
    });

    it('debería lanzar BadRequestException si el lote ya está REVISADO', async () => {
      const loteMock: LoteInventario = {
        id: 1,
        producto_id: 10,
        cantidad_inicial: 50,
        cantidad_actual: 50,
        fecha_vencimiento: new Date(),
        estado: LoteEstado.REVISADO,
        producto: null,
      };

      mockEntityManager.findOneBy.mockResolvedValue(loteMock);

      await expect(
        service.registrarMerma(1, { cantidad_mermada: 10 }),
      ).rejects.toThrow(BadRequestException);
    });

    it('debería lanzar BadRequestException si la cantidad mermada supera la cantidad actual', async () => {
      const loteMock: LoteInventario = {
        id: 1,
        producto_id: 10,
        cantidad_inicial: 50,
        cantidad_actual: 15,
        fecha_vencimiento: new Date(),
        estado: LoteEstado.ACTIVO,
        producto: null,
      };

      mockEntityManager.findOneBy.mockResolvedValue(loteMock);

      await expect(
        service.registrarMerma(1, { cantidad_mermada: 20 }),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe('marcarComoRevisado (RF-12)', () => {
    it('debería actualizar el estado del lote a REVISADO sin registrar mermas', async () => {
      const loteMock: LoteInventario = {
        id: 1,
        producto_id: 10,
        cantidad_inicial: 50,
        cantidad_actual: 50,
        fecha_vencimiento: new Date(),
        estado: LoteEstado.ACTIVO,
        producto: null,
      };

      mockLoteRepository.findOne.mockResolvedValue(loteMock);
      mockLoteRepository.save.mockImplementation((l) => Promise.resolve(l));

      const result = await service.marcarComoRevisado(1);

      expect(mockLoteRepository.findOne).toHaveBeenCalledWith({
        where: { id: 1 },
        relations: { producto: true },
      });
      expect(loteMock.estado).toBe(LoteEstado.REVISADO);
      expect(mockLoteRepository.save).toHaveBeenCalledWith(loteMock);
      expect(result.estado).toBe(LoteEstado.REVISADO);
    });

    it('debería lanzar BadRequestException si el lote ya está REVISADO', async () => {
      const loteMock: LoteInventario = {
        id: 1,
        producto_id: 10,
        cantidad_inicial: 50,
        cantidad_actual: 50,
        fecha_vencimiento: new Date(),
        estado: LoteEstado.REVISADO,
        producto: null,
      };

      mockLoteRepository.findOne.mockResolvedValue(loteMock);

      await expect(service.marcarComoRevisado(1)).rejects.toThrow(BadRequestException);
    });
  });
});
