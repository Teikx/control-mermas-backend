import { LotesInventarioService } from './lotes-inventario.service';
import { CreateLoteInventarioDto } from './dto/create-lotes-inventario.dto';
import { UpdateLoteInventarioDto } from './dto/update-lotes-inventario.dto';
import { RegistrarMermaDto } from './dto/registrar-merma.dto';
export declare class LotesInventarioController {
    private readonly lotesInventarioService;
    constructor(lotesInventarioService: LotesInventarioService);
    registrarMerma(id: string, registrarMermaDto: RegistrarMermaDto): Promise<void>;
    marcarComoRevisado(id: string): Promise<import("./entities/lotes-inventario.entity").LoteInventario>;
    create(createLoteInventarioDto: CreateLoteInventarioDto): Promise<import("./entities/lotes-inventario.entity").LoteInventario>;
    findAll(): Promise<import("./entities/lotes-inventario.entity").LoteInventario[]>;
    findOne(id: string): Promise<import("./entities/lotes-inventario.entity").LoteInventario>;
    update(id: string, updateLotesInventarioDto: UpdateLoteInventarioDto): Promise<import("./entities/lotes-inventario.entity").LoteInventario>;
    remove(id: string): Promise<void>;
}
