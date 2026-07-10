import { Test, TestingModule } from '@nestjs/testing';
import { NotificacionesService } from './notificaciones.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { LoteInventario, LoteEstado } from '../lotes-inventario/entities/lotes-inventario.entity';
import { User } from '../usuarios/entities/user.entity';
import { ConfigService } from '@nestjs/config';
import { Repository } from 'typeorm';
import { AlertaFrecuencia } from '../productos/entities/producto.entity';

describe('NotificacionesService', () => {
  let service: NotificacionesService;
  let loteRepository: Repository<LoteInventario>;
  let userRepository: Repository<User>;
  let configService: ConfigService;

  const mockLoteRepository = {
    find: jest.fn(),
  };

  const mockUserRepository = {
    find: jest.fn(),
  };

  const mockConfigService = {
    get: jest.fn(),
  };

  // Helper para generar fechas dinámicas relativas a hoy
  // offset -1 significa ayer (se convertirá en hoy debido a la compensación de +1 de la base de datos)
  function getFormattedDate(daysOffset: number): Date {
    const date = new Date();
    date.setDate(date.getDate() + daysOffset);
    // Retornamos el Date para el lote (el servicio hará new Date(lote.fecha_vencimiento))
    return date;
  }

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        NotificacionesService,
        {
          provide: getRepositoryToken(LoteInventario),
          useValue: mockLoteRepository,
        },
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
        {
          provide: ConfigService,
          useValue: mockConfigService,
        },
      ],
    }).compile();

    service = module.get<NotificacionesService>(NotificacionesService);
    loteRepository = module.get<Repository<LoteInventario>>(getRepositoryToken(LoteInventario));
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));
    configService = module.get<ConfigService>(ConfigService);

    // Mockear nodemailer transporter para evitar envíos reales
    service['transporter'] = {
      sendMail: jest.fn().mockResolvedValue({ messageId: 'test-id' }),
    } as any;

    jest.clearAllMocks();
  });

  describe('procesarNotificacionesDiarias (RF-13 & RF-14)', () => {
    it('debería alertar si el lote vence hoy y alertaAlVencer está activa', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 1,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(-1), // compensación +1 = hoy (diffDays = 0)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3,
          alertaFrecuencia: AlertaFrecuencia.DIARIA,
          alertaAlVencer: true,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);
      mockConfigService.get.mockReturnValue('encargado@tienda.com');

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(1);
      expect(service['transporter'].sendMail).toHaveBeenCalled();
    });

    it('NO debería alertar si el lote vence hoy y alertaAlVencer está desactivada', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 2,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(-1), // compensación +1 = hoy (diffDays = 0)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3,
          alertaFrecuencia: AlertaFrecuencia.DIARIA,
          alertaAlVencer: false,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(0);
      expect(service['transporter'].sendMail).not.toHaveBeenCalled();
    });

    it('debería alertar todos los días si la frecuencia es DIARIA y está en la ventana', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 3,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(1), // compensación +1 = vence en 2 días (diffDays = 2)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3, // ventana de 3 días (2 está dentro)
          alertaFrecuencia: AlertaFrecuencia.DIARIA,
          alertaAlVencer: false,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(1);
      expect(service['transporter'].sendMail).toHaveBeenCalled();
    });

    it('debería alertar SOLO el primer día si la frecuencia es UNICA y es el primer día de ventana', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 4,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(2), // compensación +1 = vence en 3 días (diffDays = 3)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3, // ventana de 3 días (3 es el primer día)
          alertaFrecuencia: AlertaFrecuencia.UNICA,
          alertaAlVencer: false,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(1);
    });

    it('NO debería alertar en días subsecuentes si la frecuencia es UNICA', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 5,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(1), // compensación +1 = vence en 2 días (diffDays = 2)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3, // ventana de 3 días
          alertaFrecuencia: AlertaFrecuencia.UNICA,
          alertaAlVencer: false,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(0);
    });

    it('debería alertar si el lote está vencido y sigue ACTIVO (caso crítico)', async () => {
      const loteMock: Partial<LoteInventario> = {
        id: 6,
        estado: LoteEstado.ACTIVO,
        fecha_vencimiento: getFormattedDate(-2), // compensación +1 = venció hace 1 día (diffDays = -1)
        cantidad_actual: 10,
        producto: {
          id: 100,
          nombre: 'Leche 1L',
          alertaDiasPrevios: 3,
          alertaFrecuencia: AlertaFrecuencia.DIARIA,
          alertaAlVencer: false,
          imagenUrl: null,
          lotes: [],
        },
      };

      mockLoteRepository.find.mockResolvedValue([loteMock]);
      mockUserRepository.find.mockResolvedValue([{ email: 'bodega@tienda.com' }]);

      const result = await service.procesarNotificacionesDiarias();

      expect(result.alertados).toBe(1);
    });
  });
});
