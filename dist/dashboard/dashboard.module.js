"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DashboardModule = void 0;
const common_1 = require("@nestjs/common");
const dashboard_controller_1 = require("./dashboard.controller");
const dashboard_service_1 = require("./dashboard.service");
const typeorm_1 = require("@nestjs/typeorm");
const lotes_inventario_entity_1 = require("../lotes-inventario/entities/lotes-inventario.entity");
const registro_merma_entity_1 = require("../registro-mermas/entities/registro-merma.entity");
const producto_entity_1 = require("../productos/entities/producto.entity");
const ia_service_1 = require("./ia.service");
let DashboardModule = class DashboardModule {
};
exports.DashboardModule = DashboardModule;
exports.DashboardModule = DashboardModule = __decorate([
    (0, common_1.Module)({
        imports: [
            typeorm_1.TypeOrmModule.forFeature([lotes_inventario_entity_1.LoteInventario, registro_merma_entity_1.RegistroMerma, producto_entity_1.Producto]),
        ],
        controllers: [dashboard_controller_1.DashboardController],
        providers: [dashboard_service_1.DashboardService, ia_service_1.IaService],
    })
], DashboardModule);
//# sourceMappingURL=dashboard.module.js.map