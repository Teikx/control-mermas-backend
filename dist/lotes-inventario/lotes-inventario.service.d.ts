import { CreateLoteInventarioDto } from './dto/create-lotes-inventario.dto';
import { UpdateLoteInventarioDto } from './dto/update-lotes-inventario.dto';
import { LoteInventario } from './entities/lotes-inventario.entity';
import { Repository, DataSource } from 'typeorm';
import { RegistrarMermaDto } from './dto/registrar-merma.dto';
import { RegistroMerma } from '../registro-mermas/entities/registro-merma.entity';
export declare class LotesInventarioService {
    private readonly loteRepository;
    private readonly mermaRepository;
    private readonly dataSource;
    constructor(loteRepository: Repository<LoteInventario>, mermaRepository: Repository<RegistroMerma>, dataSource: DataSource);
    registrarMerma(id: number, registrarMermaDto: RegistrarMermaDto): Promise<void>;
    marcarComoRevisado(id: number): Promise<LoteInventario>;
    create(createLoteDto: CreateLoteInventarioDto): Promise<LoteInventario>;
    findAll(): Promise<LoteInventario[]>;
    findOne(id: number): Promise<LoteInventario>;
    update(id: number, updateLoteDto: UpdateLoteInventarioDto): Promise<LoteInventario>;
    remove(id: number): Promise<void>;
}
