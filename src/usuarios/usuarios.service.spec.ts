import { Test, TestingModule } from '@nestjs/testing';
import { UsuariosService } from './usuarios.service';
import { getRepositoryToken } from '@nestjs/typeorm';
import { User } from './entities/user.entity';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { ConflictException, NotFoundException } from '@nestjs/common';

describe('UsuariosService', () => {
  let service: UsuariosService;
  let userRepository: Repository<User>;

  const mockUserRepository = {
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    find: jest.fn(),
    findOneBy: jest.fn(),
    preload: jest.fn(),
    delete: jest.fn(),
  };

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        UsuariosService,
        {
          provide: getRepositoryToken(User),
          useValue: mockUserRepository,
        },
      ],
    }).compile();

    service = module.get<UsuariosService>(UsuariosService);
    userRepository = module.get<Repository<User>>(getRepositoryToken(User));

    jest.clearAllMocks();
  });

  describe('create (RNF-08 - Cifrado Bcrypt)', () => {
    it('debería cifrar la contraseña usando bcrypt y guardar el hash en la base de datos', async () => {
      const createDto = {
        nombre: 'Camilo Test',
        email: 'camilo@tienda.com',
        password: 'Password123*',
      };

      const mockSavedUser: User = {
        id: 1,
        nombre: createDto.nombre,
        email: createDto.email,
        passwordHash: 'will_be_overridden_by_mock',
        lotes: [],
      };

      // Mockear que el email no está duplicado
      mockUserRepository.findOne.mockResolvedValue(null);

      // Interceptar la creación y guardar el hash generado
      let generatedHash = '';
      mockUserRepository.create.mockImplementation((dto) => {
        generatedHash = dto.passwordHash;
        return { ...mockSavedUser, passwordHash: generatedHash };
      });
      mockUserRepository.save.mockImplementation((user) => Promise.resolve(user));

      const result = await service.create(createDto);

      // Verificar que se llamó a create y save
      expect(mockUserRepository.create).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalled();

      // 1. Verificar que la contraseña original NO se guardó en texto plano
      expect(generatedHash).not.toBe(createDto.password);

      // 2. Verificar estructura del hash de Bcrypt ($2a$ o $2b$ seguido de 56 caracteres)
      expect(generatedHash.startsWith('$2b$') || generatedHash.startsWith('$2a$')).toBe(true);
      expect(generatedHash.length).toBe(60);

      // 3. Verificar que al comparar usando bcrypt, sea correcto
      const isMatch = await bcrypt.compare(createDto.password, generatedHash);
      expect(isMatch).toBe(true);

      // Verificar el resultado final
      expect(result.passwordHash).toBe(generatedHash);
    });

    it('debería lanzar ConflictException si el email ya existe', async () => {
      mockUserRepository.findOne.mockResolvedValue({ id: 1, email: 'duplicate@tienda.com' });

      await expect(
        service.create({ nombre: 'X', email: 'duplicate@tienda.com', password: 'password1' }),
      ).rejects.toThrow(ConflictException);
    });
  });

  describe('update (Cifrado de contraseña al actualizar)', () => {
    it('debería cifrar la nueva contraseña si se envía en el DTO de actualización', async () => {
      const plainPassword = 'NewPassword99*';
      const updateDto = { password: plainPassword };
      const existingUser: User = {
        id: 2,
        nombre: 'Old Name',
        email: 'old@tienda.com',
        passwordHash: 'old_hash',
        lotes: [],
      };

      mockUserRepository.preload.mockImplementation((payload) => {
        return Promise.resolve({ ...existingUser, passwordHash: payload.passwordHash });
      });
      mockUserRepository.save.mockImplementation((user) => Promise.resolve(user));

      const result = await service.update(2, updateDto);

      expect(mockUserRepository.preload).toHaveBeenCalled();
      expect(mockUserRepository.save).toHaveBeenCalled();

      // Verificar que la nueva contraseña está cifrada
      expect(result.passwordHash).not.toBe(plainPassword);
      expect(result.passwordHash.startsWith('$2b$')).toBe(true);

      const isMatch = await bcrypt.compare(plainPassword, result.passwordHash);
      expect(isMatch).toBe(true);
    });
  });
});
