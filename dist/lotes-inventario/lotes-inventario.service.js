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
exports.LotesInventarioService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const lotes_inventario_entity_1 = require("./entities/lotes-inventario.entity");
const typeorm_2 = require("typeorm");
const registro_merma_entity_1 = require("../registro-mermas/entities/registro-merma.entity");
let LotesInventarioService = class LotesInventarioService {
    loteRepository;
    mermaRepository;
    dataSource;
    constructor(loteRepository, mermaRepository, dataSource) {
        this.loteRepository = loteRepository;
        this.mermaRepository = mermaRepository;
        this.dataSource = dataSource;
    }
    async registrarMerma(id, registrarMermaDto) {
        const { cantidad_mermada } = registrarMermaDto;
        await this.dataSource.transaction(async (manager) => {
            const lote = await manager.findOneBy(lotes_inventario_entity_1.LoteInventario, { id });
            if (!lote) {
                throw new common_1.NotFoundException(`Lote with ID #${id} not found`);
            }
            if (lote.estado === lotes_inventario_entity_1.LoteEstado.REVISADO) {
                throw new common_1.BadRequestException(`Lote with ID #${id} is already reviewed.`);
            }
            if (cantidad_mermada > lote.cantidad_actual) {
                throw new common_1.BadRequestException(`Merma quantity (${cantidad_mermada}) cannot be greater than current quantity (${lote.cantidad_actual}).`);
            }
            const nuevaMerma = this.mermaRepository.create({
                lote_id: id,
                cantidad_mermada,
            });
            await manager.save(nuevaMerma);
            lote.estado = lotes_inventario_entity_1.LoteEstado.REVISADO;
            lote.cantidad_actual -= cantidad_mermada;
            await manager.save(lote);
        });
    }
    async marcarComoRevisado(id) {
        const lote = await this.findOne(id);
        if (lote.estado === lotes_inventario_entity_1.LoteEstado.REVISADO) {
            throw new common_1.BadRequestException(`Lote with ID #${id} is already reviewed.`);
        }
        lote.estado = lotes_inventario_entity_1.LoteEstado.REVISADO;
        return this.loteRepository.save(lote);
    }
    async create(createLoteDto) {
        const newLote = this.loteRepository.create({
            ...createLoteDto,
            cantidad_actual: createLoteDto.cantidad_inicial,
        });
        return this.loteRepository.save(newLote);
    }
    findAll() {
        return this.loteRepository.find({ relations: { producto: true } });
    }
    async findOne(id) {
        const lote = await this.loteRepository.findOne({
            where: { id },
            relations: { producto: true },
        });
        if (!lote) {
            throw new common_1.NotFoundException(`Lote with ID #${id} not found`);
        }
        return lote;
    }
    async update(id, updateLoteDto) {
        const lote = await this.loteRepository.preload({
            id,
            ...updateLoteDto,
        });
        if (!lote) {
            throw new common_1.NotFoundException(`Lote with ID #${id} not found`);
        }
        return this.loteRepository.save(lote);
    }
    async remove(id) {
        const result = await this.loteRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Lote with ID #${id} not found`);
        }
    }
};
exports.LotesInventarioService = LotesInventarioService;
exports.LotesInventarioService = LotesInventarioService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(lotes_inventario_entity_1.LoteInventario)),
    __param(1, (0, typeorm_1.InjectRepository)(registro_merma_entity_1.RegistroMerma)),
    __metadata("design:paramtypes", [typeorm_2.Repository,
        typeorm_2.Repository,
        typeorm_2.DataSource])
], LotesInventarioService);
//# sourceMappingURL=lotes-inventario.service.js.map