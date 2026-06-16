"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.LotesInventarioModule = void 0;
const common_1 = require("@nestjs/common");
const lotes_inventario_service_1 = require("./lotes-inventario.service");
const lotes_inventario_controller_1 = require("./lotes-inventario.controller");
const typeorm_1 = require("@nestjs/typeorm");
const lotes_inventario_entity_1 = require("./entities/lotes-inventario.entity");
const registro_merma_entity_1 = require("../registro-mermas/entities/registro-merma.entity");
let LotesInventarioModule = class LotesInventarioModule {
};
exports.LotesInventarioModule = LotesInventarioModule;
exports.LotesInventarioModule = LotesInventarioModule = __decorate([
    (0, common_1.Module)({
        imports: [typeorm_1.TypeOrmModule.forFeature([lotes_inventario_entity_1.LoteInventario, registro_merma_entity_1.RegistroMerma])],
        controllers: [lotes_inventario_controller_1.LotesInventarioController],
        providers: [lotes_inventario_service_1.LotesInventarioService],
    })
], LotesInventarioModule);
//# sourceMappingURL=lotes-inventario.module.js.map