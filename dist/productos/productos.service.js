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
exports.ProductosService = void 0;
const common_1 = require("@nestjs/common");
const typeorm_1 = require("@nestjs/typeorm");
const producto_entity_1 = require("./entities/producto.entity");
const typeorm_2 = require("typeorm");
let ProductosService = class ProductosService {
    productoRepository;
    constructor(productoRepository) {
        this.productoRepository = productoRepository;
    }
    create(createProductoDto) {
        const newProducto = this.productoRepository.create(createProductoDto);
        return this.productoRepository.save(newProducto);
    }
    findAll() {
        return this.productoRepository.find();
    }
    async findOne(id) {
        const producto = await this.productoRepository.findOneBy({ id });
        if (!producto) {
            throw new common_1.NotFoundException(`Producto with ID #${id} not found`);
        }
        return producto;
    }
    async update(id, updateProductoDto) {
        const producto = await this.productoRepository.preload({
            id,
            ...updateProductoDto,
        });
        if (!producto) {
            throw new common_1.NotFoundException(`Producto with ID #${id} not found`);
        }
        return this.productoRepository.save(producto);
    }
    async remove(id) {
        const result = await this.productoRepository.delete(id);
        if (result.affected === 0) {
            throw new common_1.NotFoundException(`Producto with ID #${id} not found`);
        }
    }
};
exports.ProductosService = ProductosService;
exports.ProductosService = ProductosService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, typeorm_1.InjectRepository)(producto_entity_1.Producto)),
    __metadata("design:paramtypes", [typeorm_2.Repository])
], ProductosService);
//# sourceMappingURL=productos.service.js.map