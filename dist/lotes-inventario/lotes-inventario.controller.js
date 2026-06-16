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
exports.LotesInventarioController = void 0;
const common_1 = require("@nestjs/common");
const lotes_inventario_service_1 = require("./lotes-inventario.service");
const create_lotes_inventario_dto_1 = require("./dto/create-lotes-inventario.dto");
const update_lotes_inventario_dto_1 = require("./dto/update-lotes-inventario.dto");
const registrar_merma_dto_1 = require("./dto/registrar-merma.dto");
let LotesInventarioController = class LotesInventarioController {
    lotesInventarioService;
    constructor(lotesInventarioService) {
        this.lotesInventarioService = lotesInventarioService;
    }
    registrarMerma(id, registrarMermaDto) {
        return this.lotesInventarioService.registrarMerma(+id, registrarMermaDto);
    }
    marcarComoRevisado(id) {
        return this.lotesInventarioService.marcarComoRevisado(+id);
    }
    create(createLoteInventarioDto) {
        return this.lotesInventarioService.create(createLoteInventarioDto);
    }
    findAll() {
        return this.lotesInventarioService.findAll();
    }
    findOne(id) {
        return this.lotesInventarioService.findOne(+id);
    }
    update(id, updateLotesInventarioDto) {
        return this.lotesInventarioService.update(+id, updateLotesInventarioDto);
    }
    remove(id) {
        return this.lotesInventarioService.remove(+id);
    }
};
exports.LotesInventarioController = LotesInventarioController;
__decorate([
    (0, common_1.Post)(':id/registrar-merma'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, registrar_merma_dto_1.RegistrarMermaDto]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "registrarMerma", null);
__decorate([
    (0, common_1.Patch)(':id/marcar-revisado'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "marcarComoRevisado", null);
__decorate([
    (0, common_1.Post)(),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_lotes_inventario_dto_1.CreateLoteInventarioDto]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, update_lotes_inventario_dto_1.UpdateLoteInventarioDto]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, common_1.HttpCode)(common_1.HttpStatus.NO_CONTENT),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], LotesInventarioController.prototype, "remove", null);
exports.LotesInventarioController = LotesInventarioController = __decorate([
    (0, common_1.Controller)('lotes-inventario'),
    __metadata("design:paramtypes", [lotes_inventario_service_1.LotesInventarioService])
], LotesInventarioController);
//# sourceMappingURL=lotes-inventario.controller.js.map