import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { CreateLoteInventarioDto } from './dto/create-lotes-inventario.dto';
import { UpdateLoteInventarioDto } from './dto/update-lotes-inventario.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { LoteInventario, LoteEstado } from './entities/lotes-inventario.entity';
import { Repository, DataSource } from 'typeorm';
import { RegistrarMermaDto } from './dto/registrar-merma.dto';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';

@Injectable()
export class LotesInventarioService {
  constructor(
    @InjectRepository(LoteInventario)
    private readonly loteRepository: Repository<LoteInventario>,
    @InjectRepository(RegistroMerma)
    private readonly mermaRepository: Repository<RegistroMerma>,
    private readonly dataSource: DataSource,
  ) {}

  // ... (existing CRUD methods are below)

  async registrarMerma(
    id: number,
    registrarMermaDto: RegistrarMermaDto,
  ): Promise<void> {
    const { cantidad_mermada } = registrarMermaDto;

    await this.dataSource.transaction(async (manager) => {
      const lote = await manager.findOneBy(LoteInventario, { id });

      if (!lote) {
        throw new NotFoundException(`Lote with ID #${id} not found`);
      }
      if (lote.estado === LoteEstado.REVISADO) {
        throw new BadRequestException(
          `Lote with ID #${id} is already reviewed.`,
        );
      }
      if (cantidad_mermada > lote.cantidad_actual) {
        throw new BadRequestException(
          `Merma quantity (${cantidad_mermada}) cannot be greater than current quantity (${lote.cantidad_actual}).`,
        );
      }

      const nuevaMerma = this.mermaRepository.create({
        lote_id: id,
        cantidad_mermada,
      });
      await manager.save(nuevaMerma);

      lote.estado = LoteEstado.REVISADO;
      // Optional: Adjust current quantity if needed, though the primary goal is closing the lot.
      // lote.cantidad_actual -= cantidad_mermada;
      await manager.save(lote);
    });
  }

  async marcarComoRevisado(id: number): Promise<LoteInventario> {
    const lote = await this.findOne(id); // findOne already handles not found
    if (lote.estado === LoteEstado.REVISADO) {
      throw new BadRequestException(`Lote with ID #${id} is already reviewed.`);
    }

    lote.estado = LoteEstado.REVISADO;
    return this.loteRepository.save(lote);
  }

  // --- EXISTING CRUD METHODS ---
  async create(
    createLoteDto: CreateLoteInventarioDto,
  ): Promise<LoteInventario> {
    const newLote = this.loteRepository.create({
      ...createLoteDto,
      cantidad_actual: createLoteDto.cantidad_inicial,
    });
    // We might want to add a check here to ensure the producto_id exists
    return this.loteRepository.save(newLote);
  }

  findAll(): Promise<LoteInventario[]> {
    return this.loteRepository.find({ relations: { producto: true } });
  }

  async findOne(id: number): Promise<LoteInventario> {
    const lote = await this.loteRepository.findOne({
      where: { id },
      relations: { producto: true },
    });
    if (!lote) {
      throw new NotFoundException(`Lote with ID #${id} not found`);
    }
    return lote;
  }

  async update(
    id: number,
    updateLoteDto: UpdateLoteInventarioDto,
  ): Promise<LoteInventario> {
    const lote = await this.loteRepository.preload({
      id,
      ...updateLoteDto,
    });
    if (!lote) {
      throw new NotFoundException(`Lote with ID #${id} not found`);
    }
    return this.loteRepository.save(lote);
  }

  async remove(id: number): Promise<void> {
    const result = await this.loteRepository.delete(id);
    if (result.affected === 0) {
      throw new NotFoundException(`Lote with ID #${id} not found`);
    }
  }
}
